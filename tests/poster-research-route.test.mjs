import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../research.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

test('worksheet bridge keeps approved lessons, language and existing code without forwarding arbitrary parameters', () => {
  for (const lesson of ['5', '6', '7', '8', '4', '9', '05', '5x', '']) {
    let dest;
    const location = {
      search: '?lang=ar&code=123456&session=fixture&lesson=' + lesson,
      replace(url) { dest = new URL(url); },
    };
    runInNewContext(script, { location, URL, URLSearchParams });
    assert.equal(dest.origin + dest.pathname, 'https://taasiyeda2026.github.io/poster-prompt-pitch/app/spacetech/');
    const expected = { view:'research', mode:'cloud', lang:'ar', code:'123456' };
    if (['5','6','7','8'].includes(lesson)) expected.lesson = lesson;
    assert.deepEqual(Object.fromEntries(dest.searchParams), expected);
  }
});

test('only worksheet stations reach the research editor',()=>{
  for(const station of ['1','2','3','4','5','6','7','0','01','2x']){
    let url;
    const location={search:'?station='+station+'&session=private',replace(value){url=new URL(value);}};
    runInNewContext(script,{location,URL,URLSearchParams});
    assert.equal(url.searchParams.get('station'),/^[1-6]$/.test(station)?station:null);
    assert.equal(url.searchParams.has('session'),false);
  }
});
