// StampKit QA — jsdom functional tests. Run: node qa-test.js
// Hand-verified sample math:
//  India 1947 MNH 1x1200=1200; Gandhi MH 1x2500x70%=1750; Penny Black replica Used 1x800x25%=200;
//  USA Used Fine 2x600x45%=540; Japan MNH 3x400=1200; France MH 2x900x70%=1260;
//  Australia Used Fine 1x1800x45%=810; Germany Used 4x300x25%=300. Total qty 15, value Rs 7,260.
// Planner: A4 medium margin15 -> usable 180x267, gap5 -> 4 across x 6 down = 24/page.
const fs = require('fs');
const { JSDOM } = require('../sundown/node_modules/jsdom');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const errors = [];
const dom = new JSDOM(html, {
  runScripts: 'dangerously', url: 'https://abhiramunni.github.io/stampkit/', pretendToBeVisual: true,
  beforeParse(w) {
    w.addEventListener('error', e => errors.push(e.message));
    w.HTMLElement.prototype.scrollIntoView = function () {};
  }
});
const d = dom.window.document, $ = id => d.getElementById(id);
const fire = el => { el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
const cards = () => d.querySelectorAll('#stampGrid .stamp');
const cardByName = n => [...cards()].find(c => c.textContent.includes(n));
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await sleep(60); // DOMContentLoaded init
  // --- seeded album + stats (hand-verified above) ---
  ok($('stTotal').textContent === '15', 'total qty 15, got ' + $('stTotal').textContent);
  ok($('stCountries').textContent === '7', '7 countries');
  ok($('stThemes').textContent === '7', '7 themes');
  ok($('stValue').textContent.includes('7,260'), 'value 7260, got ' + $('stValue').textContent);
  ok(cards().length === 8, '8 sample stamps');
  ok(cards()[0].textContent.includes('Penny Black'), 'oldest first: 1840 Penny Black');
  ok(cardByName('Gandhi').textContent.includes('1,750'), 'Gandhi MH 2500x70%=1750');
  ok(cardByName('Penny Black').textContent.includes('200'), 'Penny Black Used 800x25%=200');
  ok(cardByName('Famous Americans').textContent.includes('540'), 'USA UF 2x600x45%=540');
  ok(cardByName('Tokyo Olympics').textContent.includes('1,200'), 'Japan MNH 3x400=1200');
  ok(cardByName('Art Series').textContent.includes('1,260'), 'France MH 2x900x70%=1260');
  ok(cardByName('Harbour Bridge').textContent.includes('810'), 'Australia UF 1800x45%=810');
  ok(cardByName('Nature Issue').textContent.includes('300'), 'Germany Used 4x300x25%=300');
  ok(cardByName('Gandhi').textContent.includes('Sample'), 'samples labelled');

  // --- country index tabs ---
  ok(d.querySelectorAll('#countryTabs .tab').length === 8, 'All + 7 country tabs');
  [...d.querySelectorAll('#countryTabs .tab')].find(t => t.dataset.country === 'India').click();
  ok(cards().length === 2, 'India tab shows 2 stamps');
  ok($('stValue').textContent.includes('7,260'), 'stats unchanged by tab filter');
  [...d.querySelectorAll('#countryTabs .tab')].find(t => t.dataset.country === '').click();
  ok(cards().length === 8, 'All tab restores 8');

  // --- search / filter / sort ---
  $('search').value = 'Gandhi'; fire($('search'));
  ok(cards().length === 1, 'search Gandhi = 1');
  $('search').value = ''; fire($('search'));
  $('fCond').value = 'Used'; fire($('fCond'));
  ok(cards().length === 2, 'Used filter = Penny Black + Germany');
  $('fCond').value = ''; fire($('fCond'));
  $('fTheme').value = 'People'; fire($('fTheme'));
  ok(cards().length === 2, 'People theme = Gandhi + USA');
  $('fTheme').value = ''; fire($('fTheme'));
  $('sortBy').value = 'value-desc'; fire($('sortBy'));
  ok(cards()[0].textContent.includes('Gandhi'), 'value sort: Gandhi 1750 first');
  $('sortBy').value = 'year-desc'; fire($('sortBy'));
  ok(cards()[0].textContent.includes('Tokyo Olympics'), 'year-desc: 1964 Japan first');
  $('sortBy').value = 'year-asc'; fire($('sortBy'));

  // --- magnifier drawer ---
  cardByName('Gandhi').click();
  ok($('drawer').classList.contains('open'), 'drawer opens');
  ok($('drawerBody').textContent.includes('70%'), 'drawer shows 70% factor');
  ok($('drawerBody').textContent.includes('1,750'), 'drawer shows estimate 1750');
  $('drawerClose').click();
  ok(!$('drawer').classList.contains('open'), 'drawer closes');

  // --- add / invalid / edit / delete ---
  $('sName').value = 'Test Birds'; $('sCountry').value = 'India'; $('sYear').value = '2000';
  $('sTheme').value = 'Birds'; $('sCond').value = 'Mint Never Hinged'; $('sQty').value = '2'; $('sCat').value = '500';
  $('addStamp').click();
  ok(cards().length === 9, 'stamp added');
  ok($('stTotal').textContent === '17', 'qty 15+2=17');
  ok($('stValue').textContent.includes('8,260'), 'value 7260+1000=8260');
  ok($('stThemes').textContent === '8', 'Birds is 8th theme');
  $('addStamp').click(); // empty form after add
  ok(cards().length === 9, 'invalid empty stamp not added');
  cardByName('Test Birds').querySelector('[data-edit]').click();
  ok($('formTitle').textContent.includes('Edit stamp'), 'edit mode title');
  ok($('sName').value === 'Test Birds', 'edit form populated');
  $('sCond').value = 'Used Fine'; $('sCat').value = '1000'; // 2 x 1000 x 45% = 900
  $('addStamp').click();
  ok(cardByName('Test Birds').textContent.includes('900'), 'edited estimate 900');
  ok($('stValue').textContent.includes('8,160'), 'value 7260+900=8160');
  ok($('formTitle').textContent === 'Add a stamp', 'form resets after save');
  cardByName('Test Birds').querySelector('[data-del]').click();
  ok(cards().length === 8, 'stamp deleted');
  ok($('stValue').textContent.includes('7,260'), 'value back to 7260');

  // --- want list ---
  ok($('wantVerdict').textContent.includes('2,300'), 'seeded want budget 1500+800=2300');
  ok(d.querySelectorAll('#wantList .want').length === 2, '2 seeded wants');
  $('wCountry').value = 'India'; $('wTheme').value = 'Birds set'; $('wBudget').value = '700';
  $('addWant').click();
  ok(d.querySelectorAll('#wantList .want').length === 3, 'want added');
  ok($('wantVerdict').textContent.includes('3,000'), 'want budget 2300+700=3000');
  d.querySelector('#wantList [data-found]').click(); // Gandhi want found
  ok($('wantVerdict').textContent.includes('1,500'), 'found excluded: 800+700=1500');
  ok($('wantList').textContent.includes('Found'), 'found note shown');
  d.querySelector('#wantList [data-found]').click(); // back to hunting
  ok($('wantVerdict').textContent.includes('3,000'), 'reopened want counts again');
  const delWants = d.querySelectorAll('#wantList [data-delwant]');
  delWants[delWants.length - 1].click();
  ok($('wantVerdict').textContent.includes('2,300'), 'want deleted, budget 2300');

  // --- planner (hand-verified) ---
  ok($('planVerdict').textContent.includes('4 across × 6 down = 24'), 'A4 medium m15 = 4x6=24: ' + $('planVerdict').textContent);
  ok($('planVerdict').textContent.includes('1 page'), '15 stamps = 1 page');
  $('pCount').value = '45'; fire($('pCount'));
  ok($('planVerdict').textContent.includes('2 pages'), '45 stamps at 24/page = 2 pages');
  $('pCount').value = '49'; fire($('pCount'));
  ok($('planVerdict').textContent.includes('3 pages'), '49 stamps = 3 pages');
  $('pSize').value = 'small'; fire($('pSize'));
  ok($('planVerdict').textContent.includes('6 across × 7 down = 42'), 'A4 small = 6x7=42');
  $('pSize').value = 'large'; fire($('pSize'));
  ok($('planVerdict').textContent.includes('3 across × 4 down = 12'), 'A4 large = 3x4=12');
  $('pSize').value = 'medium'; $('pPage').value = 'letter'; fire($('pPage'));
  ok($('planVerdict').textContent.includes('4 across × 5 down = 20'), 'Letter medium = 4x5=20');
  $('pPage').value = 'a4'; $('pMargin').value = '100'; fire($('pMargin'));
  ok($('planVerdict').textContent.includes('Nothing fits'), 'huge margin guarded');
  $('pMargin').value = '15'; $('pCount').value = '15'; fire($('pMargin'));

  // --- grader ---
  ok($('gradeVerdict').textContent.includes('0 of 6'), 'grader starts 0/6');
  ok($('gradeVerdict').textContent.includes('25%'), '0/6 suggests 25%');
  d.querySelectorAll('.grade-check').forEach(c => c.click());
  ok($('gradeVerdict').textContent.includes('6 of 6'), 'all ticked 6/6');
  ok($('gradeVerdict').textContent.includes('Mint Never Hinged'), '6/6 = MNH');
  ok($('gradeVerdict').textContent.includes('100%'), '6/6 = 100%');
  $('g-hinge').click();
  ok($('gradeVerdict').textContent.includes('70%'), '5/6 = MH 70%');
  $('g-gum').click(); $('g-perfs').click();
  ok($('gradeVerdict').textContent.includes('Used Fine'), '3/6 = Used Fine');
  ok($('gradeVerdict').textContent.includes('45%'), '3/6 = 45%');

  // --- care checklist + persistence ---
  ok(d.querySelectorAll('.care-check').length === 8, '8 care items');
  ok($('careProgress').textContent.includes('0 of 8'), 'care starts 0/8');
  d.querySelector('[data-care="tweezers"]').click();
  d.querySelector('[data-care="silica"]').click();
  ok($('careProgress').textContent.includes('2 of 8'), 'care 2/8');
  ok($('careProgress').textContent.includes('25%'), 'care 25%');
  const saved = JSON.parse(dom.window.localStorage.getItem('stampkit_v1'));
  ok(saved && saved.care.tweezers === true && saved.care.silica === true, 'care persisted to stampkit_v1');
  ok(saved.stamps.length === 8, 'stamps persisted');

  // --- guides + summary ---
  ok(d.querySelectorAll('#guideGrid details').length === 6, '6 guides');
  $('copySummary').click();
  ok($('summaryBox').value.includes('7,260'), 'summary has value');
  ok($('summaryBox').value.includes('Penny Black'), 'summary lists stamps');
  ok($('summaryBox').value.includes('2,300'), 'summary has want budget');

  // --- intro + coach ---
  $('intro').click();
  await sleep(500);
  ok($('coach').classList.contains('show'), 'coach shows after intro');
  $('coachNext').click(); $('coachNext').click();
  ok($('coachTitle').textContent.length > 0, 'coach step 3 title');
  $('coachNext').click();
  ok(!$('coach').classList.contains('show'), 'coach ends after step 3');
  ok(JSON.parse(dom.window.localStorage.getItem('stampkit_v1')).seen === true, 'seen flag saved (quick intro next visit)');

  // --- remove samples keeps user data ---
  $('sName').value = 'Keep Me'; $('sCountry').value = 'India'; $('sYear').value = '2020';
  $('sTheme').value = 'Birds'; $('sCond').value = 'Mint Never Hinged'; $('sQty').value = '1'; $('sCat').value = '100';
  $('addStamp').click();
  $('wCountry').value = 'India'; $('wTheme').value = 'Keep want'; $('wBudget').value = '500';
  $('addWant').click();
  $('removeSamples').click();
  ok(cards().length === 1, 'only user stamp remains');
  ok(cardByName('Keep Me') !== undefined, 'user stamp kept');
  ok($('stValue').textContent.includes('100'), 'value now just user stamp 100');
  ok(d.querySelectorAll('#wantList .want').length === 1, 'sample wants removed, user want kept');
  ok($('wantVerdict').textContent.includes('500'), 'want budget 500');

  // --- two-tap erase ---
  $('eraseAll').click();
  ok(cards().length === 1, 'first erase tap only arms');
  $('eraseAll').click();
  ok(cards().length === 0, 'second tap erases album');
  ok($('stTotal').textContent === '0', 'stats zero after erase');
  ok(d.querySelectorAll('#wantList .want').length === 0, 'wants erased');
  ok($('careProgress').textContent.includes('0 of 8'), 'care reset after erase');
  ok($('stampGrid').textContent.includes('No stamps here yet'), 'empty state shown');

  const real = errors.filter(e => !/canvas|getContext|Not implemented/i.test(e));
  ok(real.length === 0, 'no js errors: ' + real.join(';'));
  console.log(pass + '/' + (pass + fail) + ' assertions passed');
  process.exit(fail ? 1 : 0);
})();
