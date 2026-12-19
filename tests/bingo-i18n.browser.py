"""Bingo bilingual acceptance: python tests/bingo-i18n.browser.py [base URL]."""
import json,re,subprocess,sys,threading,http.server,functools,os
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
if len(sys.argv)>1:
    base=sys.argv[1].rstrip('/')
else:
    handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT))
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}'
url=base+'/bingo/bingo.html'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, executable_path=os.environ.get("BINGO_CHROMIUM"))
    context=browser.new_context(viewport={'width':1440,'height':1000})
    page=context.new_page();errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url);page.wait_for_function('typeof BingoI18n !== "undefined"')
    assert page.locator('html').get_attribute('lang')=='he'
    # Preserve the Hebrew content byte-for-byte in meaning and order.
    original=subprocess.check_output(['git','show','30cdc82f056b90dc2e7a8a207c0949c01b632c0f:bingo/bingo.html'],cwd=ROOT,text=True)
    if 'const items=[' in original:
        literal=original.split('const items=',1)[1].split('\nconst ITEM_COUNT',1)[0].rstrip().rstrip(';')
        assert page.evaluate('BingoI18n.items.map(item=>item.he)')==page.evaluate('('+literal+')')
    data=page.evaluate('BingoI18n.items')
    assert [i['id'] for i in data]==list(range(1,17))
    for item in data:
        assert len(item['he']['hints'])==len(item['ar']['hints'])==2
        assert not re.search('[\u0590-\u05ff]',json.dumps(item['ar'],ensure_ascii=False))
        assert all(item['ar'][k] for k in ['name','hints','explanation'])
    def language(lang): page.select_option('#bingoLanguage',lang)
    def state(): return page.evaluate('({remaining:[...remaining],spinning,currentRotation,drawCount,currentPick,popupPhase,roundNumber,answerCommitted})')
    def switch_preserves(lang):
        before=state();language(lang);assert state()==before
    def no_hebrew():
        texts=page.locator('body').inner_text()
        texts=texts.replace('עברית','') # The language selector must always name both languages.
        assert not re.search('[\u0590-\u05ff]',texts),texts
        assert page.locator('html').get_attribute('dir')=='rtl'
    language('ar');no_hebrew();page.reload();assert page.locator('html').get_attribute('lang')=='ar'
    language('he')
    # Use the real spin and countdown handlers; advance the browser clock, not game state.
    page.clock.install(time=datetime(2026,1,1,tzinfo=timezone.utc))
    page.clock.pause_at(datetime(2026,1,1,0,0,1,tzinfo=timezone.utc))
    for n in range(1,17):
        page.click('#spinButton');assert state()['spinning']
        rotation=page.locator('#wheel').get_attribute('style')
        switch_preserves('ar');no_hebrew()
        assert page.locator('#wheel').get_attribute('style')==rotation
        page.clock.run_for(9000)
        assert state()['popupPhase']=='hint1'
        pick=state()['currentPick'];entry=data[pick-1]
        assert page.locator('#hintText').inner_text()==entry['ar']['hints'][0]
        switch_preserves('he');assert page.locator('#hintText').inner_text()==entry['he']['hints'][0]
        switch_preserves('ar');no_hebrew()
        page.click('#popupAction');assert state()['popupPhase']=='hint2'
        assert page.locator('#hintText').inner_text()==entry['ar']['hints'][1]
        switch_preserves('he');assert page.locator('#hintText').inner_text()==entry['he']['hints'][1]
        switch_preserves('ar');no_hebrew()
        page.click('#popupAction');page.clock.run_for(3000)
        assert page.locator('#countdownNumber').inner_text()=='7'
        switch_preserves('he');switch_preserves('ar')
        assert page.locator('#countdownNumber').inner_text()=='7'
        page.clock.run_for(7000);page.clock.run_for(300)
        assert page.locator('#countdownNumber').inner_text()=='انتهى الوقت!'
        switch_preserves('he');assert page.locator('#countdownNumber').inner_text()=='הזמן נגמר!'
        switch_preserves('ar');page.clock.run_for(500)
        assert state()['popupPhase']=='answer' and state()['drawCount']==n
        assert page.locator('#popupTitle').inner_text()==entry['ar']['name']
        assert page.locator('#answerExplanation').inner_text()==entry['ar']['explanation']
        assert page.locator('#popupImage').get_attribute('src')==f'images/{pick}.png'
        switch_preserves('he');assert page.locator('#popupTitle').inner_text()==entry['he']['name']
        assert page.locator('#answerExplanation').inner_text()==entry['he']['explanation']
        switch_preserves('ar');no_hebrew()
        page.click('#popupAction');page.clock.run_for(400)
        assert page.locator('.drawRow').count()==n
    assert state()['remaining']==[]
    assert page.locator('#spinButton').inner_text()=='كُشفت المنتجات الـ16 كلها'
    page.once('dialog',lambda d:d.dismiss())
    page.click('#spinButton')
    # Celebration, including a language switch while it is displayed.
    page.click('.centerCore');assert page.locator('.spaceBingoTitle').inner_text()=='بينغو في الفضاء!'
    switch_preserves('he');assert page.locator('.spaceBingoTitle').inner_text()=='בינגו בחלל!'
    switch_preserves('ar');page.clock.run_for(4000)
    # Test translated reset dialog and persistence on actual reset.
    dialogs=[]
    def reset(d): dialogs.append(d.message);d.accept()
    page.once('dialog',reset);page.click('#newGame');page.wait_for_load_state()
    assert dialogs==['هل تريد بدء لعبة جديدة؟ ستُعاد جميع السحوبات إلى البداية.']
    assert page.locator('html').get_attribute('lang')=='ar'
    assert state()['drawCount']==0
    # Every answer and hint is rendered in both languages above. Layout checks cover long translations.
    page.clock.resume()
    for width,height in [(1440,1000),(768,1024),(390,844),(320,640)]:
        page.set_viewport_size({'width':width,'height':height})
        for lang in ['he','ar']:
            language(lang)
            page.screenshot(path=f'/tmp/bingo-{width}-{lang}-wheel.png',full_page=True)
            # Test the longest product title and explanation without changing production handlers.
            page.evaluate('beginHints(15)');page.evaluate('revealAnswer()')
            page.wait_for_function("getComputedStyle(document.getElementById('popup')).opacity === '1'")
            for sel in ['.languageBar','#popup','#popupTitle','.hintText','.answerExplanation','.imageWrap']:
                bounds=page.locator(sel).bounding_box()
                if bounds and page.locator(sel).is_visible():
                    assert bounds['x']>=-1 and bounds['x']+bounds['width']<=width+1,(width,lang,sel,bounds)
            assert page.locator('#popup').evaluate('(el)=>el.scrollWidth<=el.clientWidth+1')
            page.screenshot(path=f'/tmp/bingo-{width}-{lang}.png',full_page=True)
            page.evaluate('hidePopup(true)');page.clock.run_for(400)
    # Worker activation and cache are isolated to bingo.
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    worker=page.evaluate('navigator.serviceWorker.controller.scriptURL')
    assert '/bingo/sw.js?v=20261129-1' in worker
    registrations=page.evaluate('navigator.serviceWorker.getRegistrations().then(rs=>rs.map(r=>r.scope))')
    assert registrations==[base+'/bingo/'],registrations
    context.set_offline(True);page.reload();assert page.locator('html').get_attribute('lang')=='ar'
    language('he');assert page.locator('html').get_attribute('lang')=='he'
    context.set_offline(False)
    assert not errors,errors
    browser.close()
print('PASS: 16 products, 32 hints, 16 explanations; all game phases; countdown continuity; 4 viewport sizes; Hebrew fidelity; storage, reset, celebration and scoped offline cache.')
