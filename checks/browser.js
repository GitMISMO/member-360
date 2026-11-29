// Member 360 browser checks (Change Notice CN-033, Jonna, Nov 25, 2026; MyMISMO touchpoints, CN-107, Nov 28, 2026). Run from this folder:
//   npm install && npx playwright install chromium && npm test            checks the test copy (test/index.html)
//   node browser.js ../index.html                                         checks another copy of the page
// Opens the page in a headless browser with a pretend sign-in and a pretend save relay holding two made-up
// companies, so nothing real is read or changed and nothing reaches MISMO. The shared Back-button helper
// (resources.mismo.org/assets/back.js) is served as it is live; MISMO_BACK=<file> tries a local copy instead.
// Fails (exit code 1) if any check fails; GitHub then emails whoever saved.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const FILE = path.resolve(process.argv[2] || path.join(ROOT, 'test', 'index.html'));
const RELAY = 'lambda-url.us-east-1.on.aws/member-360/data/';

const SESSION = `window.ResourcesSession={current:()=>({email:'tester@example.org',name:'Test Person'}),
  token:()=>'t',isAdmin:()=>true,canEdit:()=>true,role:()=>'admin',requireAccess:()=>Promise.resolve(),
  signIn:()=>Promise.resolve(),onChange:()=>{},ready:Promise.resolve()};`;

/* two made-up companies: never real member data (this repository is public) */
const iy = () => ({ inv: 0, units: 0, rank: 0, ch: '', st: '', cs: '', paid: 0, pd: '', invSt: '', lvl: '' });
const org = (k, cid, name, life, level) => ({ k, cid, row: 1, name, sector: 'Lender', market: '', cu: false, addr: '',
  joined: '2024-01-01', thru: '2026-12-31', created: '2024-01-01', life, stage: '', type: 'Lender', level, lossReason: '',
  hist: [{ y: '2026', status: life === 'Active' ? 'Member' : '', level }], twoYear: false, viaForm: false,
  people: [{ email: 'pat@' + k + '.example', name: 'Pat Example', title: 'VP', phone: '', roles: [] }],
  advisors: [], hand: [], notes: [], dupId: false, noId: false,
  iif: { y26: iy(), y25: iy(), mers: '', mba: '', bod: false, state: '', row: 1 }, sector5: 'Lender', sectorSrc: '' });
const DATA = JSON.stringify({ meta: { source: 'made-up test data', asOf: '2026-11-01', count: 2, iifYear: '2026', stageYear: '2027' },
  orgs: [org('tst-alpha', '900001', 'Alpha Test Lending', 'Active', 'Corporate'), org('tst-beta', '900002', 'Beta Test Bank', 'Prospect', '')] });
const STORE = { orgsdata: { chunked: { ver: 'vtest', n: 1 } }, 'orgsdata--vtest-0': { s: DATA } };

/* MyMISMO touchpoints (CN-107): one already logged on Alpha with a picture, and one waiting in the tester's tray.
   All made up; the picture is a tiny blank JPEG. */
const JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const MMX = { summit: 'test-summit-2026', id: 'tpA00001', reg: '', name: 'Pat Example', title: 'VP', company: 'Alpha Test Lending', rate: 'Hot',
  note: 'Wants to hear about the workgroups.', email: 'pat@tst-alpha.example', at: Date.parse('2026-11-20T15:00:00Z'), by: 'tester@example.org', byName: 'Test Person', pic: true };
const MMY = Object.assign({}, MMX, { id: 'tpB00002', name: 'Sam Nobody', company: 'Unknown Test Co', email: 'sam@unknown-test.example', pic: false, rate: '' });
STORE.touchpoints = { docs: { 'touchpoints/mm-test-summit-2026-tpA00001': { org: 'tst-alpha', date: '2026-11-20', type: 'Event Conversation', topic: 'Renewal',
  contact: 'pat@tst-alpha.example', sentiment: 'Neutral', summary: 'Met Pat Example, VP, Alpha Test Lending, at Test Summit 2026 (logged in MyMISMO). Rated Hot. Wants to hear about the workgroups.',
  by: 'Test Person <tester@example.org>', byName: 'Test Person', at: '2026-11-20T15:00:00.000Z', via: 'mymismo', src: 'mymismo', mm: MMX } } };
STORE['engage-mymismo'] = { doc: { at: '2026-11-28T12:00:00.000Z', rows: {
  'test-summit-2026:tpA00001': { s: MMX.summit, id: MMX.id, st: 'logged', k: 'tst-alpha', sig: 'x', pic: true, by: MMX.by, at: MMX.at },
  'test-summit-2026:tpB00002': { s: MMY.summit, id: MMY.id, st: 'need', sig: 'y', pic: false, by: MMY.by, at: MMY.at, x: MMY } },
  last: { at: '2026-11-28T12:00:00.000Z', read: 2, need: 1 } } };
const MM_ROUTES = {
  '/mymismo/scan/touchpoints': () => ({ items: [MMX, MMY], summits: [MMX.summit] }),
  '/mymismo/scan/touchpic': () => ({ s: JPEG }) };

let BACK = null;
const HITS = {};
async function backJs() {
  if (BACK !== null) return BACK;
  if (process.env.MISMO_BACK) BACK = fs.readFileSync(process.env.MISMO_BACK, 'utf8');
  else { const r = await fetch('https://resources.mismo.org/assets/back.js'); if (!r.ok) throw new Error('could not fetch the live back.js: ' + r.status); BACK = await r.text(); }
  return BACK;
}

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  const back = await backJs();
  await page.route('**/*', async r => {
    const u = r.request().url();
    if (u.startsWith('http://m360.test/member-360/')) return r.fulfill({ body: fs.readFileSync(FILE), contentType: 'text/html' });
    if (u.includes('/assets/session.js')) return r.fulfill({ contentType: 'application/javascript', body: SESSION });
    if (u.includes('/assets/back.js')) return r.fulfill({ contentType: 'application/javascript', body: back });
    if (u.includes(RELAY) && r.request().method() === 'GET') {
      const name = decodeURIComponent(u.split(RELAY)[1].split('?')[0]);
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify(STORE[name] ? { data: STORE[name], sha: 's0' } : { data: null }) });
    }
    const mm = u.includes('lambda-url') && Object.keys(MM_ROUTES).find(k => u.split('?')[0].endsWith(k));
    if (mm) { HITS[mm] = (HITS[mm] || 0) + 1; return r.fulfill({ contentType: 'application/json', body: JSON.stringify(MM_ROUTES[mm]()) }); }
    if (u.includes('lambda-url')) return r.fulfill({ status: 403, contentType: 'application/json', body: '{"error":"NO_ACCESS"}' });
    if (u.startsWith('http://m360.test')) return r.fulfill({ status: 404, body: '' });
    return r.abort();
  });
  await page.goto('http://m360.test/member-360/');
  await page.waitForFunction(() => document.querySelectorAll('.hq nav button[data-hq][aria-current]').length === 1, null, { timeout: 30000 });
  /* the "Opening Member 360" cover waits for every source; with the pretend relay some never come, so it lifts
     after its own 60 seconds at most */
  await page.waitForFunction(() => !document.getElementById('m3o'), null, { timeout: 80000 });
  await page.waitForTimeout(1500);
  return { page, errs };
}

const results = [];
async function check(name, fn) {
  try { await fn(); results.push(true); console.log('  PASS  ' + name); }
  catch (e) { results.push(false); console.log('  FAIL  ' + name + '\n        ' + String(e.message).split('\n').join('\n        ')); }
}
function expect(c, msg) { if (!c) throw new Error(msg); }

(async () => {
  console.log('Member 360 browser checks on ' + path.relative(ROOT, FILE));
  const browser = await chromium.launch();

  /* 1. The browser's Back button: it closes what is open, then goes to the last page you were on (CN-033) */
  await check('Back button: closes the panel, then returns to the last page', async () => {
    const s = await open(browser), P = s.page;
    const state = () => P.evaluate(() => ({
      tab: ((document.querySelector('.hq nav button[data-hq][aria-current]') || {}).dataset || {}).hq || '',
      pane: document.body.classList.contains('paneon'), dialog: !!document.querySelector('dialog[open]'),
      helper: !!window.MismoBack, url: location.pathname + location.hash }));
    let st = await state();
    expect(st.helper, 'the shared Back helper (/assets/back.js) did not load');
    const start = st.tab, url0 = st.url;
    const go = async tab => { await P.click('.hq nav button[data-hq="' + tab + '"]'); await P.waitForTimeout(1200); };
    const back = async () => { await P.evaluate(() => history.back()); await P.waitForTimeout(1200); };
    const openRow = async () => {
      const row = await P.$('#v-members .rowbtn[data-k]');
      expect(row, 'Members and Prospects has no rows to open');
      await row.click(); await P.waitForTimeout(1200);
      expect((await state()).pane, 'a company did not open in the right-hand panel');
    };
    expect(start === 'home', 'Member 360 should open on Home: ' + JSON.stringify(st));

    await go('renewals'); await go('stats'); await go('help');
    st = await state(); expect(st.tab === 'help', 'Help did not open: ' + JSON.stringify(st));
    expect(st.url === url0, 'the address bar changed: ' + st.url);
    await back(); st = await state(); expect(st.tab === 'stats', 'Back from Help should land on Membership Stats: ' + JSON.stringify(st));
    await back(); st = await state(); expect(st.tab === 'renewals', 'Back again should land on Renewals: ' + JSON.stringify(st));
    await P.evaluate(() => history.forward()); await P.waitForTimeout(1200);
    st = await state(); expect(st.tab === 'stats', 'Forward should go to Membership Stats again: ' + JSON.stringify(st));
    await back(); await back(); st = await state(); expect(st.tab === start, 'Back to where the page opened (' + start + '): ' + JSON.stringify(st));

    /* a record's panel: Back closes it first and stays on the page */
    await go('members'); await openRow();
    await back(); st = await state();
    expect(!st.pane && st.tab === 'members', 'Back should close the panel and stay on Members and Prospects: ' + JSON.stringify(st));
    await back(); st = await state(); expect(st.tab === start, 'Back after the panel should go to the page before: ' + JSON.stringify(st));

    /* closing the panel with its X doesn't leave a step behind */
    await go('members'); await openRow();
    await P.click('#m360-pane-x'); await P.waitForTimeout(800);
    expect(!(await state()).pane, 'the X did not close the panel');
    await back(); st = await state(); expect(st.tab === start, 'after closing the panel with X, Back should go straight to the page before: ' + JSON.stringify(st));

    /* a pop-up over the page closes first too (made up here, since which pop-ups show depends on the data) */
    await go('members');
    await P.evaluate(() => { const d = document.createElement('dialog'); d.id = 'tst-dlg'; d.textContent = 'test';
      d.addEventListener('close', () => d.remove()); document.body.appendChild(d); d.showModal(); });
    await P.waitForTimeout(800);
    expect((await state()).dialog, 'the test pop-up did not open');
    await back(); st = await state();
    expect(!st.dialog && st.tab === 'members', 'Back should close the pop-up and stay on Members and Prospects: ' + JSON.stringify(st));

    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
  });

  /* 2. MyMISMO touchpoints (CN-107): the tray on Home, the picture on the touchpoint, full size in the right rail */
  await check('MyMISMO touchpoints: tray, picture thumbnail and right rail', async () => {
    const s = await open(browser), P = s.page;
    await P.waitForFunction(() => !!document.querySelector('.mmt-tray .m360-ti'), null, { timeout: 15000 }).catch(() => {});
    const tray = await P.evaluate(() => { const t = document.querySelector('.mmt-tray'); return t ? t.textContent : ''; });
    expect(/1 MyMISMO touchpoint needs a company/.test(tray) && /Sam Nobody/.test(tray), 'the tester\'s tray should show the unmatched MyMISMO touchpoint: ' + JSON.stringify(tray));
    expect(!/Pat Example/.test(tray), 'a matched touchpoint should not be in the tray');
    await P.click('.hq nav button[data-hq="members"]'); await P.waitForTimeout(1200);
    await P.click('#v-members .rowbtn[data-k="tst-alpha"]'); await P.waitForTimeout(1500);
    await P.waitForFunction(() => !!document.querySelector('#m360-pane .mmt-hi'), null, { timeout: 15000 }).catch(() => {});
    const hi = await P.evaluate(() => { const x = document.querySelector('#m360-pane .mmt-hi'); return x ? x.textContent : ''; });
    expect(/From MyMISMO at Test Summit 2026, logged by Test Person/.test(hi), 'the touchpoint should say it came from MyMISMO: ' + JSON.stringify(hi));
    await P.waitForFunction(() => !!document.querySelector('#m360-pane .mmt-thumb.on img[src^="data:image/jpeg"]'), null, { timeout: 15000 }).catch(() => {});
    expect(await P.$('#m360-pane .mmt-thumb.on img[src^="data:image/jpeg"]'), 'the picture thumbnail did not load');
    const tab = await P.evaluate(() => { const p = document.querySelector('#m360-pane .mmt-thumb.on').closest('.p360-panel'); return p ? p.dataset.tab : ''; });
    if (tab) { await P.click('#m360-pane .p360-tab[data-tab="' + tab + '"]'); await P.waitForTimeout(800); }
    await P.evaluate(() => document.querySelector('#m360-pane .mmt-thumb.on').scrollIntoView());
    await P.click('#m360-pane .mmt-thumb.on'); await P.waitForTimeout(600);
    expect(await P.$('.mmt-rail img[src^="data:image/jpeg"]'), 'the picture did not open full size in the right rail');
    await P.evaluate(() => history.back()); await P.waitForTimeout(1200);
    const st = await P.evaluate(() => ({ rail: !!document.querySelector('.mmt-rail'), pane: document.body.classList.contains('paneon') }));
    expect(!st.rail && st.pane, 'Back should close the picture first and leave the record open: ' + JSON.stringify(st));
    expect(HITS['/mymismo/scan/touchpoints'] >= 1, 'MyMISMO\'s touchpoints were not read');
    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
  });

  await browser.close();
  const failed = results.filter(r => !r).length;
  console.log('\n' + (results.length - failed) + ' of ' + results.length + ' checks passed.');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
