// Member 360 browser checks (Change Notice CN-033, Jonna, Nov 25, 2026; MyMISMO touchpoints, CN-107, Nov 28, 2026;
// GitHub's hourly limit, CN-117, Nov 29, 2026; library downloads and FRAME regulators from MISMO Media, CN-132, Dec 1, 2026;
// an accessibility scan of every page with axe-core, CN-224, Dec 6, 2026; Member 360's copies in Team HQ, the Sponsorship
// Portal and the Membership Desk through read-only keys, CN-379, Dec 7, 2026). Run from this folder:
//   npm install && npx playwright install chromium && npm test            checks the test copy (test/index.html)
//   node browser.js ../index.html                                         checks another copy of the page
//   ONLY=accessibility npm test                                             runs only the checks whose name has that word
//   CLOCK=2026-12-31T16:00:00Z npm test                                     runs them with the page's clock set to that time
// Date-proof (CN-269, Dec 6, 2026): no check may depend on today's date. Page Checks runs them as they are, then with
// the page's clock at a month-end and at Dec 31 (CLOCK); the made-up records keep their own fixed dates.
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
const fnv0 = x => { let h = 0x811c9dc5; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
/* the touchpoints are in 8 pieces since CN-658: this one is in the piece its id hashes to */
STORE['touchpoints-s' + String(fnv0('mm-test-summit-2026-tpA00001') % 8).padStart(2, '0')] = { docs: { 'touchpoints/mm-test-summit-2026-tpA00001': { org: 'tst-alpha', date: '2026-11-20', type: 'Event Conversation', topic: 'Renewal',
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
/* CLOCK: the page's clock starts at this time and runs on from there (Playwright's clock); OFFSET moves any time this
   script hands the page (the 429's reset time) onto the page's clock */
const CLOCK = process.env.CLOCK ? Date.parse(process.env.CLOCK) : 0;
if (process.env.CLOCK && !CLOCK) { console.error('CLOCK must be a date and time, for example 2026-12-31T16:00:00Z'); process.exit(2); }
let OFFSET = 0;
async function backJs() {
  if (BACK !== null) return BACK;
  if (process.env.MISMO_BACK) BACK = fs.readFileSync(process.env.MISMO_BACK, 'utf8');
  else { const r = await fetch('https://resources.mismo.org/assets/back.js'); if (!r.ok) throw new Error('could not fetch the live back.js: ' + r.status); BACK = await r.text(); }
  return BACK;
}

/* the page as it would be live (saving on), made in memory from the test copy the way tools/test_copy.py does,
   for the save checks; it still talks only to the pretend relay */
function liveCopy(t) {
  if (!/var PREVIEW = true;/.test(t)) return t;
  const head = fs.readFileSync(path.join(ROOT, 'tools', 'test-copy-head.txt'), 'utf8').replace(/\s+$/, '');
  const tail = fs.readFileSync(path.join(ROOT, 'tools', 'test-copy-tail.txt'), 'utf8').replace(/\s+$/, '');
  return t.replace(head, '').replace(tail, '').replace('var PREVIEW = true;', 'var PREVIEW = false;');
}

async function open(browser, opt) {
  opt = opt || {};
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  if (CLOCK) { OFFSET = CLOCK - Date.now(); await page.clock.install({ time: new Date(CLOCK) }); }
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  const back = await backJs();
  await page.route('**/*', async r => {
    const u = r.request().url();
    if (u.startsWith('http://m360.test/member-360/')) return r.fulfill({ body: opt.live ? liveCopy(fs.readFileSync(FILE, 'utf8')) : fs.readFileSync(FILE), contentType: 'text/html' });
    if (opt.relay && u.includes('lambda-url')) { const a = await opt.relay(r.request(), u); if (a) return r.fulfill(a); }
    if (u.includes('/assets/session.js')) return r.fulfill({ contentType: 'application/javascript', body: SESSION });
    if (u.includes('/assets/back.js')) return r.fulfill({ contentType: 'application/javascript', body: back });
    if (opt.extra) { const x = Object.keys(opt.extra).find(k => u.split('?')[0].endsWith(k)); if (x) return r.fulfill({ contentType: 'application/json', body: JSON.stringify(opt.extra[x]) }); }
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

/* the accessibility scan (CN-224): axe-core's WCAG 2.2 A and AA rules, which cover labels and names, colour contrast
   and keyboard use (focusable controls, tab order, roles), on whatever is showing */
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
async function axeScan(P, where, found) {
  if (!(await P.evaluate(() => !!window.axe))) await P.evaluate(AXE);
  const r = await P.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  for (const v of r.violations) for (const n of v.nodes)
    found.push(where + ': ' + v.id + ' (' + v.help + ') at ' + n.target.join(' ') + '  ' + n.html.slice(0, 160));
}

const results = [];
async function check(name, fn) {
  if (process.env.ONLY && !name.toLowerCase().includes(process.env.ONLY.toLowerCase())) return;
  try { await fn(); results.push(true); console.log('  PASS  ' + name); }
  catch (e) { results.push(false); console.log('  FAIL  ' + name + '\n        ' + String(e.message).split('\n').join('\n        ')); }
}
function expect(c, msg) { if (!c) throw new Error(msg); }

(async () => {
  console.log('Member 360 browser checks on ' + path.relative(ROOT, FILE) + (CLOCK ? ', the page\'s clock at ' + new Date(CLOCK).toISOString() : ''));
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

  /* 3. GitHub's hourly limit (CN-117): a save that meets a 429 stays on the page, nothing is sent to the relay
     while it waits, and it saves once the reset time passes; it is never taken back */
  await check('GitHub\'s hourly limit: a forced 429 keeps the change and saves it after', async () => {
    const LOG = [];let limitUntil = 0;
    const relay = async (req, u) => {
      const m = req.method(), name = u.includes(RELAY) ? decodeURIComponent(u.split(RELAY)[1].split('?')[0]) : '';
      if (m !== 'PUT' || name !== 'zcn117') { if (Date.now() < limitUntil) LOG.push({ t: Date.now(), m, name, during: true }); return null; }
      LOG.push({ t: Date.now(), m, name });
      if (!limitUntil) { limitUntil = Date.now() + 4000;
        return { status: 429, contentType: 'application/json', body: JSON.stringify({ error: 'RATE_LIMITED', message: 'API rate limit exceeded', resetAt: new Date(limitUntil + OFFSET).toISOString() }) }; }
      STORE.zcn117 = JSON.parse(req.postData()).content;
      return { contentType: 'application/json', body: JSON.stringify({ ok: true, sha: 's1' }) };
    };
    const s = await open(browser, { live: true, relay }), P = s.page;
    await P.evaluate(() => { window.__cn117 = 'waiting';
      window.claude.use('db').then(db => db.doc('zcn117/main').set({ note: 'kept through the limit' }))
        .then(() => { window.__cn117 = 'saved'; }, e => { window.__cn117 = 'lost: ' + (e && (e.code || e.message)); }); });
    await P.waitForFunction(() => window.__hqRelay.limited(), null, { timeout: 10000 });
    const mid = await P.evaluate(() => ({ st: window.__cn117, pending: (window.__hqRelay.files.zcn117 || { pending: [] }).pending.length,
      toast: (document.getElementById('hq-savestate') || {}).textContent || '' }));
    expect(mid.st === 'waiting' && mid.pending, 'the change should stay on the page while GitHub\'s limit lasts: ' + JSON.stringify(mid));
    expect(/save shortly/.test(mid.toast), 'a quiet line should say it will save shortly: ' + JSON.stringify(mid.toast));
    /* a read while paused never reaches the relay */
    await P.evaluate(() => fetch(window.__hqRelay.config.RELAY_URL + '/member-360/data/orgs', { headers: { Authorization: 'Bearer t' } }).catch(() => {}));
    await P.waitForFunction(() => window.__cn117 !== 'waiting', null, { timeout: 30000 }).catch(() => {});
    const end = await P.evaluate(() => ({ st: window.__cn117, pending: (window.__hqRelay.files.zcn117 || { pending: [] }).pending.length }));
    expect(end.st === 'saved' && !end.pending, 'the change should save once the limit resets: ' + JSON.stringify(end));
    const puts = LOG.filter(x => x.m === 'PUT');
    expect(puts.length === 2 && puts[1].t >= limitUntil, 'one save refused, then one after the reset: ' + JSON.stringify(puts));
    expect(!LOG.some(x => x.during), 'nothing should reach the relay while paused: ' + JSON.stringify(LOG.filter(x => x.during)));
    expect(STORE.zcn117 && STORE.zcn117.docs && STORE.zcn117.docs['zcn117/main'] && STORE.zcn117.docs['zcn117/main'].note === 'kept through the limit',
      'the saved file should hold the change: ' + JSON.stringify(STORE.zcn117));
    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
  });

  /* 4. MISMO Connect library downloads and FRAME regulators from MISMO Media's folder (CN-132): the weekly library report
     replaces the hand upload (Download actions only, matched to the company), and each regulator agency becomes an
     organization of type Regulator with its regulators as flagged contacts, counted on Membership Stats. All made up. */
  await check('Library downloads and FRAME regulators from MISMO Media (CN-132)', async () => {
    const b64 = o => ({ content: Buffer.from(JSON.stringify(o)).toString('base64') });
    const COLS = ['accessedOn', 'library', 'folder', 'title', 'files', 'createdOn', 'name', 'company', 'aptifyId', 'action', 'count'];
    const MEDIA = {
      'library/index.json': { updated: '2026-11-30T12:00:00Z', from: '2025-01-01', to: '2026-11-30', cols: COLS,
        months: [{ month: '2026-11', rows: 3, downloads: 4, from: '2026-11-01', to: '2026-11-30', parts: ['2026-11-1.json', '2026-11-2.json'] }] },
      'library/2026-11.json': { month: '2026-11', updated: '2026-11-30T12:00:00Z', from: '2026-11-01', to: '2026-11-30', cols: COLS, rows: [
        ['2026-11-20', 'Test Library', 'Specs', 'Test Work Product Zeta', 'zeta.zip', '2026-01-01', 'Pat Example', 'Alpha Test Lending', '7700001', 'Download', 3],
        ['2026-11-21', 'Test Library', 'Specs', 'Test Work Product Zeta', 'zeta.zip', '2026-01-01', 'Pat Example', 'Alpha Test Lending', '7700001', 'View', 5],
        ['2026-11-22', 'Test Library', 'Specs', 'Test Work Product Eta', 'eta.zip', '2026-01-01', 'Lee Example', 'Alpha Test Lending', '7700002', 'Download', 1]] },
      /* CN-334: a month too big for one file comes in parts (index months[].parts); Member 360 reads the parts and joins their rows, not the whole month file */
      'library/2026-11-1.json': { month: '2026-11', part: 1, parts: 2, updated: '2026-11-30T12:00:00Z', from: '2026-11-01', to: '2026-11-30', cols: COLS, rows: [
        ['2026-11-20', 'Test Library', 'Specs', 'Test Work Product Zeta', 'zeta.zip', '2026-01-01', 'Pat Example', 'Alpha Test Lending', '7700001', 'Download', 3],
        ['2026-11-21', 'Test Library', 'Specs', 'Test Work Product Zeta', 'zeta.zip', '2026-01-01', 'Pat Example', 'Alpha Test Lending', '7700001', 'View', 5]] },
      'library/2026-11-2.json': { month: '2026-11', part: 2, parts: 2, updated: '2026-11-30T12:00:00Z', from: '2026-11-01', to: '2026-11-30', cols: COLS, rows: [
        ['2026-11-22', 'Test Library', 'Specs', 'Test Work Product Eta', 'eta.zip', '2026-01-01', 'Lee Example', 'Alpha Test Lending', '7700002', 'Download', 1]] },
      'regulators.json': { updated: '2026-12-01T12:00:00Z', regulators: [
        { id: 'MFFR90001', agency: 'Test State Banking Department', firstName: 'Robin', lastName: 'Regulator', title: 'Examiner', email: 'robin@banking.test.example', requestedAt: '2026-11-03', sentAt: '2026-11-04' },
        { id: 'MFFR90002', agency: 'Test State Banking Department', firstName: 'Casey', lastName: 'Reviewer', title: 'Analyst', email: 'casey@banking.test.example', requestedAt: '2026-11-10', sentAt: '' }] } };
    const seen = {};
    const relay = async (req, u) => {
      const m = u.split('?')[0].split('/media-member-360/file/data/member-360/')[1];
      if (!m) return null; seen[m] = (seen[m] || 0) + 1;
      return MEDIA[m] ? { contentType: 'application/json', body: JSON.stringify(b64(MEDIA[m])) } : { status: 404, contentType: 'application/json', body: '{"error":"NOT_FOUND"}' };
    };
    const s = await open(browser, { relay }), P = s.page;
    await P.waitForFunction(() => /Regulator \(1\)/.test((document.getElementById('mem-life') || {}).textContent || ''), null, { timeout: 60000 }).catch(() => {});
    expect(seen['library/index.json'] && seen['library/2026-11-1.json'] && seen['library/2026-11-2.json'] && !seen['library/2026-11.json'] && seen['regulators.json'], 'the library index, both parts of its month (not the whole month file, CN-334) and regulators.json should be read: ' + JSON.stringify(seen));
    await P.click('.hq nav button[data-hq="members"]'); await P.waitForTimeout(1200);
    await P.click('#v-members .rowbtn[data-k="tst-alpha"]'); await P.waitForTimeout(1500);
    const dl = await P.evaluate(() => { const x = document.querySelector('#m360-pane [data-part="dl"]'); return x ? x.textContent : ''; });
    expect(/MISMO Connect Library Downloads/.test(dl) && /4 downloads by 2 people/.test(dl) && /Test Work Product Zeta/.test(dl), 'Alpha should show 4 library downloads (Download actions only) by 2 people: ' + JSON.stringify(dl.slice(0, 400)));
    await P.click('#m360-pane-x'); await P.waitForTimeout(800);
    expect(/Regulator \(1\)/.test(await P.evaluate(() => document.getElementById('mem-life').textContent)), 'Members and Prospects should have a Regulator (1) choice');
    await P.evaluate(() => [...document.querySelectorAll('#mem-life button')].find(b => /^Regulator/.test(b.textContent)).click()); await P.waitForTimeout(1000);
    const row = await P.$('#v-members .rowbtn[data-k^="rg"]');
    expect(row, 'the agency should be listed as a Regulator');
    await row.click(); await P.waitForTimeout(1500);
    const pane = await P.evaluate(() => { const x = document.getElementById('m360-pane'); return { t: x ? x.textContent : '',
      stage: !!(x && [...x.querySelectorAll('select')].some(s => [...s.options].some(o => o.value === '1 - Lead'))) }; });
    expect(/Test State Banking Department/.test(pane.t) && /Robin Regulator/.test(pane.t) && /Casey Reviewer/.test(pane.t), 'the agency record should list both regulators: ' + JSON.stringify(pane.t.slice(0, 300)));
    expect(/MISMO FRAME requested Nov 3, 2026 · sent Nov 4, 2026/.test(pane.t) && /not sent yet/.test(pane.t), 'the FRAME requested and sent dates should show: ' + JSON.stringify(pane.t.slice(0, 600)));
    expect(!pane.stage, 'a Regulator should have no sales stage');
    await P.click('#m360-pane-x'); await P.waitForTimeout(600);
    await P.click('.hq nav button[data-hq="stats"]'); await P.waitForTimeout(1500);
    const st = await P.evaluate(() => (document.getElementById('st-pipe') || {}).textContent || '');
    expect(/Regulators\s*1/.test(st) && /2 regulators asked for MISMO FRAME/.test(st), 'Membership Stats should count 1 regulator agency: ' + JSON.stringify(st));
    await P.click('.hq nav button[data-hq="settings"]'); await P.waitForTimeout(1200);
    const set = await P.evaluate(() => (document.getElementById('dlinfo') || {}).textContent || '');
    expect(/Automatic · data through Nov 30, 2026/.test(set) && /no longer need an upload/.test(set), 'Settings should say library downloads are automatic, with the latest date: ' + JSON.stringify(set.slice(0, 400)));
    await P.click('.hq nav button[data-hq="health"]');
    await P.waitForFunction(() => /MISMO Connect Library Downloads/.test((document.getElementById('v-health') || {}).textContent || ''), null, { timeout: 150000 }).catch(() => {});
    const hl = await P.evaluate(() => (document.getElementById('v-health') || {}).textContent || '');
    expect(/MISMO Connect Library Downloads/.test(hl) && /MISMO Media FRAME Regulators/.test(hl) && /2 regulators at 1 agency/.test(hl), 'System Health should have the library and regulators rows: ' + JSON.stringify(hl.match(/.{0,30}(MISMO Connect Library|FRAME Regulators).{0,300}/g)));
    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
  });

  /* 5. CN-310: Member 360 takes the CMSPs and AMSPs from the CMS's public list instead of the uploaded register
     (cms-amsp-register), and an error on someone's screen is saved to the health log as kind "page" and shows on System
     Health as Page Errors, Last 7 Days, so it reaches the health report (m360-errs). All made up. */
  await check('CMSPs and AMSPs from the CMS, and page errors to the health report (CN-310)', async () => {
    const CERT = { updated: '2026-12-01', programs: { CMSP: { title: 'Current CMSPs', count: 1, people: [{ name: 'Pat Example', company: 'Alpha Test Lending' }] },
      AMSP: { title: 'Current AMSPs', count: 1, people: [{ name: 'Dana Nowhere', company: 'No Such Test Company' }] } } };
    const saved = [];
    const relay = async (req, u) => {
      const name = u.includes(RELAY) ? decodeURIComponent(u.split(RELAY)[1].split('?')[0]) : '';
      if (req.method() !== 'PUT' || name !== 'health') return null;
      const c = JSON.parse(req.postData()).content; STORE.health = c; saved.push(c);
      return { contentType: 'application/json', body: JSON.stringify({ ok: true, sha: 's' + saved.length }) };
    };
    const s = await open(browser, { live: true, relay, extra: { '/certified/individuals.json': CERT } }), P = s.page;
    await P.waitForFunction(() => window.__m360Cert && window.__m360Cert.of('tst-alpha').length, null, { timeout: 30000 }).catch(() => {});
    const cp = await P.evaluate(() => { const c = window.__m360Cert; return Object.assign({ alpha: c.of('tst-alpha'), no: c.unmatched() }, c.cms()); });
    expect(cp.ok && cp.n === 2, 'the CMS list should be read: ' + JSON.stringify(cp));
    expect(cp.alpha.length === 1 && cp.alpha[0].name === 'Pat Example' && cp.alpha[0].cert === 'CMSP', 'Pat Example should be a CMSP on Alpha: ' + JSON.stringify(cp));
    expect(cp.no.includes('Dana Nowhere'), 'someone at a company with no record should wait in the Issues Log: ' + JSON.stringify(cp));
    await P.evaluate(() => { for (const t of ['Made-up check error', 'Script error.']) { const x = document.createElement('script'); x.textContent = 'throw new Error(' + JSON.stringify(t) + ')'; document.body.appendChild(x); x.remove(); } }); /* a script tag, not a timer: works with the page clock moved (CLOCK) */
    await P.waitForFunction(() => window.__m360Health.errs().some(x => x.kind === 'page'), null, { timeout: 20000 }).catch(() => {});
    const pageSaved = () => saved.map(c => Object.entries((c && c.docs) || {})).flat().filter(([k, v]) => /^health\/e/.test(k) && v && v.kind === 'page').map(([, v]) => v);
    for (let i = 0; i < 40 && !pageSaved().length; i++) await P.waitForTimeout(500); /* the relay saves in batches */
    const pe = pageSaved();
    expect(pe.length === 1 && /Made-up check error/.test(pe[0].msg) && pe[0].where && pe[0].by, 'one page error (not the bare "Script error.") should be saved with where and who: ' + JSON.stringify(pe));
    const rows = (await P.evaluate(() => window.__m360Health.check())).filter(r => /page-errors|cms-cmsp-amsp|saves-failed/.test(r[0]));
    const pr = rows.find(r => r[0] === 'page-errors') || [], cr = rows.find(r => r[0] === 'cms-cmsp-amsp') || [], sr = rows.find(r => r[0] === 'saves-failed') || [];
    expect(pr[1] === 'warn' && /1 error/.test(pr[2]) && /Made-up check error/.test(pr[2]), 'System Health should show Page Errors in yellow: ' + JSON.stringify(rows));
    expect(sr[1] === 'ok', 'a page error is not a failed save: ' + JSON.stringify(rows));
    expect(cr[1] === 'ok' && /2 people/.test(cr[2]), 'System Health should have the CMS CMSPs and AMSPs row: ' + JSON.stringify(rows));
    /* health/main itself isn't saved here: the page holds it back while sources are still loading (HL.miss), which the
       pretend relay always leaves; a yellow row is exactly what goes into health/main and the health report */
    const other = s.errs.filter(e => !/Made-up check error|Script error/.test(e));
    expect(!other.length, 'Page errors:\n' + other.join('\n'));
    await P.close();
  });

  /* 6. Member 360's copies in the other systems (CN-379): with a made-up sign-in that has only Member 360, Team HQ
     Industry Events, Sponsorship Portal Sponsorships, Square Specials and Membership Desk To-Dos are quietly not
     available (gray, not a problem, so not in the health report); once the read-only keys team-hq-member-360,
     sponsorship-member-360 and desk-member-360 answer, the four parts are read from data/member-360/ through them */
  await check('Team HQ, Sponsorship and Membership Desk copies through read-only keys (CN-379)', async () => {
    const KEYS = ['team-hq-events', 'sponsorship-feed', 'feed-square', 'feed-desk'];
    const rowsOf = async P => (await P.evaluate(() => window.__m360Health.check())).filter(r => KEYS.includes(r[0]));
    const waitRead = async (P, re) => { for (let i = 0; i < 40; i++) { const r = await rowsOf(P); if (r.length === 4 && r.every(x => re.test(x[2]) || /^feed-/.test(x[0]))) return r; await P.waitForTimeout(1000); } return rowsOf(P); };
    /* only Member 360: every other project answers 403 */
    let s = await open(browser), P = s.page;
    let rows = await waitRead(P, /Not available/);
    expect(rows.length === 4 && rows.every(r => r[1] === 'info' && /Not available with this sign-in/.test(r[2])), 'all four should be gray and not available, not a problem: ' + JSON.stringify(rows));
    await P.click('.hq nav button[data-hq="members"]'); await P.waitForTimeout(1200);
    await P.click('#v-members .rowbtn[data-k="tst-alpha"]'); await P.waitForTimeout(1500);
    const sp = await P.evaluate(() => { const x = document.querySelector('#m360-pane [data-part="spf"]'); return x ? x.textContent : ''; });
    expect(/Not available with your access/.test(sp), 'the Sponsorship section should say quietly that it is not available: ' + JSON.stringify(sp));
    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
    /* the keys are there: the copies are read through them, and the old reads are not needed */
    const b64 = o => ({ content: Buffer.from(JSON.stringify(o)).toString('base64') }), now = new Date(Date.now() + OFFSET).toISOString();
    const COPY = {
      '/team-hq-member-360/file/data/member-360/events.json': { docs: { 'events/ev1': { id: 'ev1', name: 'Test Industry Expo', start: '2026-10-01', end: '2026-10-02', city: 'Testville', status: 'Going',
        contacts: [{ id: 'c1', name: 'Pat Example', company: 'Alpha Test Lending', title: 'VP', email: 'pat@tst-alpha.example', follow: true, note: '' }] } } },
      '/sponsorship-member-360/file/data/member-360/feed-member360.json': { updated: now, checked: now, count: 1, companies: [{ cid: '900001', name: 'Alpha Test Lending',
        sponsorships: [{ event: 'Test Summit', package: 'Gold', amount: 5000, status: 'Paid' }] }] },
      '/desk-member-360/file/data/member-360/square.json': { writtenAt: now, members: {} },
      '/desk-member-360/file/data/member-360/todos.json': { writtenAt: now, todos: [] } };
    const seen = {};
    const relay = async (req, u) => { const p = u.split('.on.aws')[1].split('?')[0]; if (req.method() !== 'GET') return null;
      if (COPY[p]) { seen[p] = (seen[p] || 0) + 1; return { contentType: 'application/json', body: JSON.stringify(b64(COPY[p])) }; }
      /* the desk's own square and todos are still read by the part that writes the to-dos (Staff and Admin with desk access) */
      if (/^\/(team-hq\/data\/events|sponsorship\/data\/feed-member360)$/.test(p)) seen.old = (seen.old || 0) + 1;
      return null; };
    s = await open(browser, { relay }); P = s.page;
    rows = await waitRead(P, /^Read /);
    const by = k => rows.find(r => r[0] === k) || [];
    expect(by('team-hq-events')[1] === 'ok' && /Read 1 contact from 1 event/.test(by('team-hq-events')[2]), 'Team HQ events should be read from the copy: ' + JSON.stringify(rows));
    expect(by('sponsorship-feed')[1] === 'ok' && /Read 1 company/.test(by('sponsorship-feed')[2]), 'the sponsorship feed should be read from the copy: ' + JSON.stringify(rows));
    expect(by('feed-desk')[1] === 'ok' && by('feed-square')[1] === 'info' && !/Not available/.test(by('feed-square')[2]), 'the desk to-dos and Square specials should be read from the copies: ' + JSON.stringify(rows));
    expect(Object.keys(COPY).every(p => seen[p]) && !seen.old, 'every copy, and none of the old reads, should be used: ' + JSON.stringify(seen));
    await P.click('.hq nav button[data-hq="members"]'); await P.waitForTimeout(1200);
    await P.click('#v-members .rowbtn[data-k="tst-alpha"]'); await P.waitForTimeout(1500);
    const sp2 = await P.evaluate(() => { const x = document.querySelector('#m360-pane [data-part="spf"]'); return x ? x.textContent : ''; });
    expect(/Test Summit/.test(sp2), 'Alpha\'s Sponsorship section should show the copy\'s sponsorship: ' + JSON.stringify(sp2.slice(0, 300)));
    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
  });

  /* 7. Accessibility (CN-224): every page in the left menu and every tab of a company's record pass axe-core's
     WCAG 2.2 A and AA rules (labels, contrast, keyboard use), and the left menu works from the keyboard alone */
  await check('Accessibility scan: every page and a company record (labels, contrast, keyboard use)', async () => {
    /* opened as it would be live (editing on, still only the pretend relay), so controls the test copy disables are scanned too */
    const s = await open(browser, { live: true }), P = s.page, found = [];
    const tabs = await P.$$eval('.hq nav button[data-hq]', b => b.map(x => x.dataset.hq));
    expect(tabs.length >= 10, 'the left menu should list the pages: ' + JSON.stringify(tabs));
    for (const t of tabs) { await P.click('.hq nav button[data-hq="' + t + '"]'); await P.waitForTimeout(1200); await axeScan(P, 'page ' + t, found); }
    await P.click('.hq nav button[data-hq="members"]'); await P.waitForTimeout(1200);
    await P.click('#v-members .rowbtn[data-k="tst-alpha"]'); await P.waitForTimeout(1500);
    await axeScan(P, 'record', found);
    for (const t of await P.$$eval('#m360-pane .p360-tab[data-tab]', b => b.map(x => x.dataset.tab))) {
      await P.click('#m360-pane .p360-tab[data-tab="' + t + '"]'); await P.waitForTimeout(700); await axeScan(P, 'record tab ' + t, found); }
    await P.click('#m360-pane-x'); await P.waitForTimeout(600);
    /* keyboard: Tab reaches the left menu, and Enter opens a page */
    await P.click('.hq nav button[data-hq="home"]'); await P.waitForTimeout(1000);
    await P.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
    let onNav = '';
    for (let i = 0; i < 60 && !onNav; i++) { await P.keyboard.press('Tab');
      onNav = await P.evaluate(() => { const a = document.activeElement; return a && a.matches('.hq nav button[data-hq]') ? a.dataset.hq : ''; }); }
    expect(onNav, 'pressing Tab should reach the left menu');
    await P.evaluate(() => document.querySelector('.hq nav button[data-hq="help"]').focus());
    await P.keyboard.press('Enter'); await P.waitForTimeout(1000);
    const cur = await P.evaluate(() => ((document.querySelector('.hq nav button[data-hq][aria-current]') || {}).dataset || {}).hq || '');
    expect(cur === 'help', 'Enter on Help in the left menu should open Help: ' + cur);
    expect(!found.length, found.length + ' accessibility problem' + (found.length === 1 ? '' : 's') + ':\n' + found.slice(0, 40).join('\n'));
    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
  });

  /* 8. Smaller saves (CN-416, CN-417): a company record saves to its piece orgs-s<nn> (FNV-1a hash of the key, 16 pieces)
     and notes the piece's new version in orgs-ix; the company list is read from every piece; forwarded emails moved to
     a day file (mailin-days, mailin-YYYY-MM-DD) are shown with the inbox, and Bring Back puts one back into mailin */
  await check('Smaller saves: company pieces and forwarded emails by day (CN-416, CN-417)', async () => {
    const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
    const piece = k => 'orgs-s' + String(fnv(k) % 16).padStart(2, '0');
    const PUTS = [], MAIL = 'mailin/test-day-1';
    const DAYS = { 'mailin-days': { docs: { 'mailin-days/main': { days: { '2026-12-01': { n: 1, at: '2026-12-03T08:31:00Z' } } } } },
      'mailin-2026-12-01': { docs: { [MAIL]: { subject: 'Fw: renewal', from: 'kbradshaw@mismo.org', received: '2026-12-01T15:00:00+00:00', st: 'skipped', m: { subject: 'renewal', from: 'pat@alphatest.example', to: [], date: '2026-12-01' } } } } };
    DAYS.mailin = { docs: { 'mailin/today-1': { st: 'need', received: '2026-12-08T12:00:00+00:00' } } };
    const OWNP = { [piece('zz-piece')]: { docs: { 'orgs/zz-piece': { note: 'from a piece' } } } };
    const relay = async (req, u) => {
      const m = req.method(), name = u.includes(RELAY) ? decodeURIComponent(u.split(RELAY)[1].split('?')[0]) : '';
      if (m === 'GET' && (DAYS[name] || OWNP[name])) return { contentType: 'application/json', body: JSON.stringify({ data: DAYS[name] || OWNP[name], sha: 's0' }) };
      if (m !== 'PUT') return null;
      PUTS.push({ name, body: JSON.parse(req.postData()).content });
      return { contentType: 'application/json', body: JSON.stringify({ ok: true, sha: 'sha-' + PUTS.length }) };
    };
    const s = await open(browser, { live: true, relay }), P = s.page;
    const got = await P.evaluate(async () => { const db = await window.claude.use('db'); const c = await db.collection('orgs').get(); await db.doc('orgs/tst-alpha').set({ note: 'piece test' }); return c.docs.map(d => d.id); });
    expect(got.includes('zz-piece'), 'the company list should be read from the pieces: ' + JSON.stringify(got));
    await P.waitForTimeout(2500);
    const want = piece('tst-alpha'), sv = PUTS.find(x => x.name === want), ix = PUTS.find(x => x.name === 'orgs-ix');
    expect(sv && sv.body.docs['orgs/tst-alpha'] && sv.body.docs['orgs/tst-alpha'].note === 'piece test', 'the record should save to ' + want + ': ' + JSON.stringify(PUTS.map(x => x.name)));
    expect(!PUTS.some(x => x.name === 'orgs'), 'nothing should save to the old orgs file');
    expect(ix && ix.body.docs['orgs-ix/' + want.slice(5)] && ix.body.docs['orgs-ix/' + want.slice(5)].sha, 'orgs-ix should note the piece\'s new version: ' + JSON.stringify(ix && ix.body));
    /* CN-658: touchpoints are in 8 pieces too */
    const tpiece = k => 'touchpoints-s' + String(fnv(k) % 8).padStart(2, '0');
    await P.evaluate(async () => { const db = await window.claude.use('db'); await db.doc('touchpoints/tst-tp-1').set({ org: 'tst-alpha', date: '2026-12-19', type: 'Note', summary: 'piece test' }); });
    await P.waitForTimeout(2500);
    const tw = tpiece('tst-tp-1'), tsv = PUTS.find(x => x.name === tw), tix = PUTS.filter(x => x.name === 'touchpoints-ix').find(x => x.body.docs['touchpoints-ix/' + tw.slice(12)]);
    expect(tsv && tsv.body.docs['touchpoints/tst-tp-1'], 'a touchpoint should save to ' + tw + ': ' + JSON.stringify(PUTS.map(x => x.name)));
    expect(!PUTS.some(x => x.name === 'touchpoints'), 'nothing should save to the old touchpoints file');
    expect(tix && tix.body.docs['touchpoints-ix/' + tw.slice(12)] && tix.body.docs['touchpoints-ix/' + tw.slice(12)].sha, 'touchpoints-ix should note the piece\'s new version: ' + JSON.stringify(tix && tix.body));
    const mail = await P.evaluate(async id => { const X = window.__m360Mail; await X.days(); return { all: !!X.state.docs[id], live: !!X.state.live[id] }; }, MAIL);
    expect(mail.all && !mail.live, 'an email in a day file should show with the inbox, not be in it: ' + JSON.stringify(mail));
    await P.evaluate(id => window.__m360Mail.mark(id, 'need'), MAIL); await P.waitForTimeout(2500);
    const back = PUTS.filter(x => x.name === 'mailin').pop();
    expect(back && back.body.docs[MAIL] && back.body.docs[MAIL].st === 'need', 'Bring Back should put the email back into mailin: ' + JSON.stringify(back && Object.keys(back.body.docs || {})));
    expect(!s.errs.length, 'Page errors:\n' + s.errs.join('\n'));
    await P.close();
  });

  await browser.close();
  const failed = results.filter(r => !r).length;
  console.log('\n' + (results.length - failed) + ' of ' + results.length + ' checks passed.');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
