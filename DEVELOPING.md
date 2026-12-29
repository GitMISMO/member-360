# Developing Member 360

How Member 360 works, for whoever changes it next, whether that's a new Claude or a person. Read this whole file
before changing anything. It's the developer guide. The guide for the people who *use* Member 360 is **Help**,
inside the page (https://resources.mismo.org/member-360/#help); don't treat Help as this guide.

**When a feature changes, update Help and this file in the same change**, and add a line to CHANGELOG.md.

Every MISMO system follows the rules in the `mismo-connected-systems` skill (stay in your lane, connections are
contracts, never overwrite newer work, the same safety net everywhere). This file is how those rules apply here.

Contents: What It Is · Where Everything Lives · How a Change Goes Live · Scheduled Jobs · Connections · Rules and
Decisions · System Health · Safety Net · Working Safely

---

## What It Is

Member 360 is MISMO's member and prospect CRM. It shows each member's and prospect's whole relationship with
MISMO in one place: membership level and history, Innovation Investment Fee (IIF) payments, contacts, touchpoints,
the sales pipeline, renewals, certifications, webinars, summits, logos and email.

**Who uses it**

| Who | What they do |
|---|---|
| Kelly Bradshaw (Director of Strategic Growth) | Prospects, pipeline, renewals, targeted email lists |
| Amy Moses | Memberships, renewals, playbook emails |
| Brian Vieaux | Memberships; his emails from Member 360 go from his own mailbox (Send As, Nov 20, 2026) |
| Jonna Critchley (admin) | Everything, plus Settings, the Issues Log and System Health |
| Everyone else on staff | View only |

The membership team (membership@mismo.org) does **not** use Member 360. They have the Membership Desk, their own
page, which Member 360 feeds. Never send them into Member 360.

Main parts of the page (left menu): Home, Outreach Planner, Renewals, Members and Prospects, Targeted Lists,
Membership Stats, Monthly Report, Membership Desk (link), IIF Cycle, Logo Review, Issues Log, System Health
(Jonna only), Activity, Playbooks, Settings, Help.

---

## Where Everything Lives

| What | Where |
|---|---|
| Live page | https://resources.mismo.org/member-360/ (GitHub Pages from this repo, `GitMISMO/member-360`, file `index.html`). Sign-in required (the shared resources.mismo.org sign-in, `/assets/session.js`). |
| Test copy | https://resources.mismo.org/member-360/test/ (file `test/index.html`). Reads the real data, saves nothing, sends no email. Every change goes here first. |
| Published versions | `releases/` (every version ever made live, never deleted) and `releases/index.json` (the list, plus the publish and rollback history) |
| Publishing tools | `tools/test_copy.py`, `tools/publish.py`, `tools/page_checks.js`, `tools/test-copy-head.txt`, `tools/test-copy-tail.txt` |
| Browser checks | `checks/browser.js` (run `npm install && npx playwright install chromium && npm test` in `checks/`; `CLOCK=2026-12-31T16:00:00Z npm test` runs them with the page's clock at that time, CN-269: no check may depend on today's date, so run them at a month-end and at Dec 31 after changing anything date-related; the made-up records carry fixed dates): opens the test copy in a headless browser with a pretend sign-in, a pretend relay and two made-up companies. Page Checks and Publish a Version both run it. Its fourth check (CN-132) serves made-up library and regulator files from MISMO Media's folder. Its fifth (CN-224) is the accessibility scan: axe-core's WCAG 2.2 A and AA rules (labels and names, contrast, keyboard use) on every page in the left menu and every tab of a company's record, with the page opened as it is live (editing on, still only the pretend relay) so controls the test copy disables are scanned too, plus Tab reaching the left menu and Enter opening a page; it fails on any problem and lists each one. `ONLY=accessibility npm test` runs just that check. |
| Other pages in this repo | `apply/` (the membership application form; on a screen 720px wide or narrower, the mx-style and mx-script block at the end of the page turns it into the phone version: step header, Back and Continue bar, swipe between steps, levels carousel, contact checks, confetti on submit. That block only reads and clicks the form's own controls, so changes to fields or sending belong in the form itself), `applied/` (Member Setup, after applying), `meet.html` (Schedule a Membership Engagement Meeting), `outlook/` (the Outlook add-in for logging emails from classic Outlook), `badges/` (member and champion badges), `mismo-logo-email.png` |
| Change log | `CHANGELOG.md`: one line per change people would notice, newest first |
| Member data | The **private** repo `GitMISMO/member-360-data`, folder `data/`. Never in this repo. |
| Save relay | `https://rgvdi67cg27o5kcmiytcqbqnrm0hmztx.lambda-url.us-east-1.on.aws/member-360/…`, project key **`member-360`**. The one door to `member-360-data`: it checks who is signed in. `…/member-360/data/<name>` reads and saves a data file, and `…/member-360/file/<path>` reads any file, such as a logo or the weekday Aptify workbook. Jonna runs the relay (`relay-config`) since Dec 2, 2026 (Perry Williams before). |
| Technical guide (Claude Doc) | https://claude.ai/artifact/UJDU19Nwhz2TzQwKqvkjrV: runbook and background |
| Connections Map (Claude Doc) | https://claude.ai/artifact/UcBYh3aakukXcjYvjnWBY7: the contract for every hand-off |

**No token, key, password or member data ever goes in this repo or the page.** The page is public; the data
arrives only after sign-in.

### The data repo (`GitMISMO/member-360-data`)

- `data/<collection>.json`: one file per collection, shaped `{"docs": {"<collection>/<id>": {...}}}`. The page reads
  and writes them through the relay with `db.doc("collection/id")` and `db.collection("…")`. Collections include
  orgs (in 16 pieces since Dec 8, 2026, CN-417: see Smaller Saves, below), touchpoints, plans, aptify, sends, templates, engage, prospects, deals, sync, settings, issues, outbox,
  outbox-sent, regs, speakers, leaders, bootcamp, meetings, activity, lists, listsends, health, healthcheck,
  directory, aptifypull, iifinv (read only), iifinvx, bccode (complimentary Boot Camp code requests, written by the Boot Camp
  Codes job; the page only reads it), bccodeset (the code and "Send As on info@ is set up", Admin and Staff, CN-390), mmpic (MyMISMO touchpoint pictures, one file each, CN-107) and
  peoplelist (for Team HQ, not a collection: an index `peoplelist` plus pieces `peoplelist-0` … `peoplelist-(n-1)`, CN-205). `aptify/libp` (`aptify-libp.json`, CN-132) is the Aptify
  company of each person in the MISMO Connect library report, `{at, n, m: {personId: companyId}}`.
- Large collections are saved in numbered parts (`name-0.json`, `name-1.json`…) with an index, and the Aptify
  data is split into its own files (`aptify-main`, `aptify-terms`, `aptify-ordermap`), because **the relay saves at
  most about 1 MB a file**. System Health › Storage watches this.
- **Storage watch (CN-269, approved by Jonna, Dec 6, 2026).** Every data file Member 360 still saves, numbered parts
  included, must stay under 716,800 bytes (70% of the relay's 1 MB). The Daily Health Check (`scripts/m360_health.py`)
  measures every `.json` under `data/` as it sits in the repository: one over the line is red on System Health (Daily
  Check on GitHub) and fails the run with the file's name and size, so the Failure Watcher picks it up. It leaves out
  MISMO Money's `mismo-money-*` files and files that can't grow any more: named for a month, week or day that is over
  (`-YYYY-MM`, `-YYYY-MM-wN`, `-YYYY-MM-DD`), and anything unchanged for
  14 days (the retired library and license uploads, the first member list's parts, parts no index points to); those
  are only named in the note. The page's own Storage row uses the same line. A log that only grows rolls into one file
  per period (`actlog-YYYY-MM`, `mailarch-YYYY-MM-wN`, `mailfull-YYYY-MM-DD`); if a file nears the line, split it
  into parts or a shorter period, and keep its readers looking in the old files.
- `data/aptify-pull/<date>.xlsx`: every Aptify workbook, one each weekday since Dec 1, 2026 (archive).
- `data/logos/`: company logos. A company can have several (CN-626): the record's overlay keeps `logos` (every one saved: path, name, type, at, by, src) and `logo` (the Main one, newest by default, changed with Make Main). Everything outside the card (MISMO Media, MISMO Matters, Website Champions, the Desk, Logo Review) reads only `logo`, in its old shape; never change that.
- `scripts/`: the Python behind the scheduled jobs. `.github/workflows/`: the jobs themselves (below).
- Files other systems write here, which Member 360 only reads: `mismo-money-paid.json` and
  `mismo-money-square.json` (MISMO Money).

---

## How a Change Goes Live

**Nobody uploads `index.html` by hand.** Page Checks fails if anyone does.

1. **Start from the newest test copy.** Fetch `test/index.html` as it is on GitHub right now. Other Claude sessions
   save to these repos too, so never start from an old copy.
2. **Make the change in `test/index.html` only**, as small exact edits to that fresh copy (a three-way merge), and
   save it to GitHub. Leave the test copy's three test-only parts alone (see below).
3. **Page Checks runs on its own** for every save (`.github/workflows/page-checks.yml`). It checks that:
   - every script parses
   - there are no keys or tokens
   - the test copy can't save and the live page can
   - the page safety list (Content-Security-Policy) is there
   - `index.html` is a published version
   - the test copy can be published
   - the browser checks pass on the test copy (`checks/browser.js`, its own job: the Back button, MyMISMO touchpoints, a forced GitHub rate limit that must keep a save and send it after, and the library downloads and FRAME regulators from MISMO Media, CN-132, the accessibility scan of every page, CN-224, and the smaller saves check, CN-416 and CN-417: a company record saves to its piece and notes it in orgs-ix, and a moved forwarded email shows with the inbox and comes back with Bring Back)

   If it fails, GitHub emails whoever saved. Fix it before going on.
4. **Try it** at https://resources.mismo.org/member-360/test/ (GitHub Pages takes about a minute). Check the browser
   console for errors and click through the part you changed.
5. **Make it live:** Jonna runs **Actions › Publish a Version › Run workflow** and leaves "test copy" as it is. The
   workflow:
   - runs the browser checks on the test copy (`checks/browser.js`), and stops if one fails
   - takes the three test-only parts back out
   - runs the same Page Checks on the result, and stops with the live page unchanged if anything fails
   - saves the result as `releases/<version>.html` (for example `20261108-1530`) and makes it `index.html`
   - asks GitHub Pages to rebuild

   Going live needs Jonna's OK, so ask her to run it, or run it only when she has said to.
6. **Update CHANGELOG.md**, and Help and this file if a feature changed.

The first time Publish a Version runs, it also saves the live page as it stood as a version (named `…-before`), so
there's always something to roll back to. Until that first run there's no `releases/index.json`, so the
"published version" check is skipped.

**Rolling back:** run Publish a Version again and type an earlier version from `releases/index.json` instead of
"test copy". That version becomes live again, and the test copy is reset to match it. The changes that were in the
test copy are still in the repo's history.

**The test copy's three test-only parts** (`tools/test_copy.py` adds and removes them):

1. Right after `<meta charset="utf-8">` comes `tools/test-copy-head.txt`. It keeps search engines out and blocks
   every save, upload and email (any non-GET request to the relay, GitHub or Microsoft Graph).
2. `var PREVIEW = true;` replaces the live page's `var PREVIEW = false;`.
3. Right before the last `</body></html>` comes `tools/test-copy-tail.txt`, the "Test copy" banner and ribbon.

If you ever need to change one of those parts, change the matching `tools/` file in the same commit, or the test copy
can't be published.

The **version stamp**: the page shows its own fingerprint (SHA-256 of the page file) and its last-modified time
under Settings and on System Health. A bar asks open copies to reload when a newer version is out (it checks every
15 minutes).

---

## Scheduled Jobs (`member-360-data/.github/workflows`)

GitHub's clock is UTC and doesn't change for daylight saving, so a job runs an hour earlier, Eastern time, in winter than in summer. Times below are Eastern in winter (Eastern Standard Time), with the UTC schedule in brackets. GitHub often starts timers late, which is why several jobs have more than one try; the scripts make sure each one acts only once.

| Workflow | What it does | When |
|---|---|---|
| **Daily Health Check** (`daily-health.yml`, `scripts/m360_health.py`) | Checks the feeds (Aptify upload, late after 2 weekdays, MISMO Money payments, the Wednesday IIF email; Kelly's retired tracker is no longer checked, CN-169), the email flow, storage and restore points even when nobody has Member 360 open. Saves `data/healthcheck.json` and `data/health-report.json`, the health report the Failure Watcher in mismo-connections reads (CN-180, below), and fails the run if emails are stuck. It never emails Jonna. "Run workflow" by hand runs the same check. | 7:23 AM, second try 9:53 AM (12:23 and 14:53 UTC) |
| **Aptify Weekly Pull** (`aptify-pull.yml`, `scripts/m360_aptify_pull.py`) | Checks the newest emailed workbook in `data/aptify-pull/` (sheets, columns, row counts) and writes `data/aptifypull.json`. A bad workbook fails the run and isn't loaded. | Whenever the flow saves a workbook (weekdays, about 6:05 AM Eastern; Mondays until Dec 1, 2026) |
| **Member 360 Morning Refresh** (`morning-refresh.yml`, `scripts/m360_open.js`) | Opens the live Member 360 page headless (Playwright, a pretend sign-in as "Member 360 (automatic)", the data served from this repository's checkout) so what happens when someone opens Member 360 happens on its own: it loads a waiting Aptify workbook, then rebuilds the website Champions list, MISMO Media's new members list and the Member Directory. It may save only `aptify-main`, `aptify-terms`, `aptify-roles`, `aptify-quotes`, `aptify-ordermap`, `aptify-iifnew`, `aptify-iifq`, `engage-events`, `engage-webreg`, `prospects`, `champions`, `mm-newmembers` and `directory`; every other save the page tries is dropped (no email, no records, no Membership Desk). The New IIF Members list (`aptify-iifnew`, read by the Wednesday email), the IIF invoice index (`aptify-iifq`) and the webinar registrants (`engage-webreg`, with their `wr<id>` prospects) are worked out only during a load, so they must be kept here (Dec 6, 2026: before that they were dropped, and Dec 1 to 4 were caught up with "Catch up from" 9b2a2e1, the commit before the first morning load). So that only the load adds prospects, `mailin` and `applications` are served empty to the page, and it then starts Website Champions and Member Directory Members. A dry run (the default by hand) saves nothing; "load the workbook again" tests the load. If Member 360 changes what it saves on opening, keep `SAVE` in the script in step. | After each Aptify Weekly Pull run, and 6:40 AM Eastern weekdays as a backup (Jonna, Dec 1, 2026) |
| **IIF Invoice Copies** (`iif-invoices.yml`, `scripts/m360_iif_invoices.py`) | Reads the IIF invoice copies index workbook in `data/iif-invoices/` and writes `data/iifinv.json` and its parts for the IIF Cycle page. A workbook without the required columns fails the run. | Whenever the flow saves the workbook (every 30 minutes during the cycle) |
| **New IIF Members Email** (`iif-new-members.yml`, `scripts/m360_iifnew.py`) | Queues the Wednesday New IIF Members email to Kelly (Jonna on Cc), sent even when nobody is new. Once a week, catching up (CN-169, Dec 4, 2026): from Wednesday 3 PM Eastern, the first try that finds this week's email hasn't gone (`iifreport/state` `lastDate` is not this week's Wednesday) sends it, any day until the next Wednesday 3 PM, so a late or skipped GitHub timer can't lose a week. A missed week is never sent twice: the catch-up lists everyone new since the last email. "Run workflow" by hand only checks the email builds and sends nothing, unless "Email a [Test] copy to Jonna" (`send_test`) is ticked; then a [Test] goes to Jonna only (Dec 6, 2026: by-hand checks were landing in her inbox). Never tick it to check your own work; `--at <Eastern time>` checks the rule without waiting. | Wednesday afternoons with retries into the evening (from 19:41 UTC), early Thursday, then every three hours Thursday through Tuesday (37 minutes past 1, 4, 7 … 22 UTC) |
| **Membership Applications Report** (`applications-report.yml`) | Queues the end-of-day applications report to Amy, Kelly and Brian. | Weekdays, once, between 4:30 PM and midnight (several tries from 20:37 UTC) |
| **Deals Quoted to Prospects** (`quotes.yml`) | Builds `data/quotes.json` from the pipeline's forecast amounts, which the membership application flow puts in the membership team's set-up email. | Hourly on weekdays, 6:17 AM to 6:17 PM, and daily at about 5:17 AM; not on each save, to save Actions minutes |
| **Boot Camp Codes** (`bootcamp-codes.yml`, `scripts/m360_bccode.py`, check `test/bccode.py`) | Complimentary Boot Camp code requests (CN-388, CN-390): matches each request in `data/bccode-in/` to a current member company (any level, CN-612), counts the seats, logs it in `data/bccode.json` (`bccode/main`), deletes the request file and queues the emails in `data/outbox.json` from info@mismo.org. Holds every email until `bccodeset/main` has the code and `sendAs` true. Also matches codes to $0 Boot Camp registrations by name. Details: Champion Boot Camp Codes, below. "Run workflow" is a dry run unless unticked. | Each request the flow saves, each change of `bccodeset.json` or `bootcamp-main.json`, and 6:17 AM and 6:17 PM (11:17, 23:17 UTC) |
| **Website Champions** (`website-champions.yml`) | Publishes champion members and logos to resources.mismo.org/champions/champions.json. | Each time Member 360 saves `champions.json` |
| **Member Directory Categories** (`directory-categories.yml`, `scripts/m360_directory.py`) | Publishes Lender or Industry per member company to resources.mismo.org/member-directory/categories.json, built from the same saved member list as members.json (`data/directory.json`), so the website's Lender and Industry always match Membership Stats. Individuals are left out. | Each save of `data/directory.json`, and daily at about 5:41 AM (10:41 UTC) |
| **Member Directory Members** (`directory-members.yml`, `scripts/m360_members.py`) | Publishes every current member (name, level, Lender or Industry, state, city, website; nothing else) to resources.mismo.org/member-directory/members.json. Won't publish fewer than 300 members, or a drop of more than a fifth. | Each save of `data/directory.json`, and daily at about 5:51 AM (10:51 UTC) |
| **Champion Logo Import** (`champion-logo-import.yml`) | Downloads the website's champion logos into `data/logos/` for Member 360 to place. | When its script changes, or by hand |
| **Logo Finder** (`logo-finder.yml`) | Looks for missing logos on each company's site and Wikipedia and saves candidates for review in Logo Review. Nothing goes on a company by itself. | When Member 360 asks (`data/logo-fetch.json`) |
| **Mail-in by Day and Company Pieces** (`mailin-orgs.yml`, `scripts/m360_mailin_days.py`, `scripts/m360_orgs_split.py`, `scripts/m360_orgs.py`, check `test/mailin-orgs.py`) | CN-416 and CN-417 (Smaller Saves, below): moves forwarded 360@ emails that are logged or set aside and over 2 days old out of `data/mailin.json` into `data/mailin-YYYY-MM-DD.json` (listed in `data/mailin-days.json`), and copies into the company pieces `orgs-s<nn>` any record an out-of-date copy of Member 360 still changed in the old `data/orgs.json`. Saves with the built-in key and starts again from the newest copy if a relay save lands at the same moment. "Run workflow" is a dry run unless unticked. | Nightly, about 3:31 AM (08:31 UTC) |
| **Member 360 Reading Copy** - reading-copy.yml, tools/reading-copy.mjs, tools/reading-copy/extract.js, test/reading-copy.mjs | Writes reading-copy/: plain CSV files and a README about members, renewals, engagement and people, for the president's Claude project in MISMO's Team account. Opens the live index.html from this repo in a headless browser with data/, runs this page's own functions, then checks the files against what Home and Membership Stats show. If anything differs, or the folder would pass 500 KB, it writes nothing and fails, and GitHub emails Jonna. Read only. Run it by hand after publishing a change to functions it calls or to Home or Membership Stats. | Daily at about 6:07 AM, 11:07 UTC, after each Aptify Weekly Pull, and by hand |

The public feeds are written to `GitMISMO.github.io` with the repository secret `DIRECTORY_PUBLISH_TOKEN`. Secrets
live only in GitHub's settings, never in a file.
Those three jobs (Website Champions, Member Directory Categories, Member Directory Members) save through the site's one
save queue, `_internal/save-to-main.sh` run from their GitMISMO.github.io checkout (CN-324, Dec 6, 2026): it commits only
the job's own paths and, if main moved on, takes the newest main, puts back only those files and tries again (up to 25
times, about 8 minutes), so no save collides or is dropped. Never go back to `git pull --rebase` and `git push` there,
and don't use a concurrency group to queue saves (each job's group only cancels an older run of itself).
Every job that reads and writes only `member-360-data` uses the repository's built-in key (`GITHUB_TOKEN`, with only
the permissions its `permissions:` block names), not a personal key (CN-269, checked Dec 6, 2026). Personal keys are
kept only where a job touches another repository: `DIRECTORY_PUBLISH_TOKEN` (Website Champions and both Member Directory
jobs, to GitMISMO.github.io) and `DESK_DATA_KEY` (Membership Application PDFs, to membership-desk-data). A save made
with the built-in key starts no other job, which is why Morning Refresh starts Website Champions and Member Directory
Members itself with `gh workflow run` (`actions: write`).

In **this** repo: **Page Checks** (every save of a page) and **Publish a Version** (by hand, above).

---

## Connections

The Connections Map (https://claude.ai/artifact/UcBYh3aakukXcjYvjnWBY7) is the contract. Read it before changing
any hand-off, update it in the same session, and add fields rather than renaming or removing them. The list below
mirrors it (checked against the Connected Systems map Dec 6, 2026, CN-302); **if they disagree, the map wins.**

### Coming in

| From | What | Where | How often |
|---|---|---|---|
| Aptify (Reporting Services report `Member360_AptifyPull`) | One workbook: Membership Terms, Companies, Orders (this year's MISMO orders), Member Contacts (shipped in the last 45 days), MISMO Cases, All Contacts, Webinar Registrants (everyone registered for a MISMO webinar held on or after Nov 18, 2026; from `vwOrderMeetDetail`, meeting type Webinar, product category MISMO or a name with MISMO, cancelled ones left out by Member 360), MISMO Contact Roles (every MISMO Billing Contact, Voting Representative, Voting Alternate and InvFee Rep from `vwCompanyPersonFunctions`, functions 107, 109, 108 and 127; Nov 24, 2026). Sheet and column names are the contract. | Emailed to Jonna and the 360 mailbox (360@mismo.org). The flow **Member 360 - Aptify Weekly Pull** saves it to `data/aptify-pull/`, the GitHub job writes `aptifypull/main`, and Member 360 loads it as an upload in Settings › Aptify would (`aptify/main`, `aptify/terms`, `aptify/ordermap`, `aptify/roles`). | Weekdays 6:00 AM ET (Mondays until Dec 1, 2026); loaded within minutes by the Member 360 Morning Refresh job, or the next time someone who can save opens Member 360 |
| Aptify, by hand (backup) | The same files, uploaded in Settings › Aptify Member Data | same | Only if the email stops |
| MISMO Money | Paid Aptify orders, to count payments by company | `member-360-data/data/mismo-money-paid.json` (MISMO Money writes) | Each morning, plus changes; read every 30 minutes (not while the tab is hidden) |
| MISMO Money | Square special members set up (TMC, Broker, ACUMA) | `data/mismo-money-square.json` (MISMO Money writes) | As set-ups happen; read every 5 minutes |
| Membership Desk | Finished set-ups with term dates; company address, phone and website | `membership-desk/data/done` and `setupinfo` (Member 360 reads; matched by Aptify Company ID first) | When the team marks one done |
| Membership Desk | Contact updates: someone new, new details or roles, or someone who has left (Former Contacts) | `membership-desk/data/contactupdates` (Member 360 reads and applies each one once; remembered on the company in `deskCU`) | As the team sends them; checked when Member 360 opens and every 5 minutes while it stays open and shown |
| Website membership application (`apply/`) | Applications | `member-360/data/applications` | As people apply |
| 360 mailbox (360@mismo.org; it was 360@mba.org until Nov 2026) | Emails forwarded or copied in, logged as touchpoints. Never creates prospects: an email is logged only when exactly one company matches. It skips the "Member 360 Aptify Pull" email. | Flow **Member 360 - 360 Mailbox** → `member-360/data/mailin` (older handled emails move nightly to `mailin-YYYY-MM-DD`, CN-416). Since Dec 3, 2026 the trigger includes attachments: .xlsx and .csv files under about 3 MB are saved to `data/mailin-files/<ticks of received>-<name>` (spaces, brackets, # and % become -) and listed on the entry as `files` (JSON text of `[{name, path}]`); a failed file save never stops the email being queued | As emails arrive; Member 360 reads `mailin` every 2 minutes (3 when idle) while open and shown (CN-117) |
| IIF invoice copies (MERS’s invoice emails copied to invfee@, spread over iifcopies1@ to iifcopies5@) | One row per copy: received, mailbox, to, subject, body, invoice number, amount, PDF name, PDF link (Q Drive), message ID. Never the PDF. | Flows **Member 360 - IIF Invoice Copies** (index workbook) and **Member 360 - IIF Invoice Index to GitHub** → `data/iif-invoices/` → GitHub job → `member-360/data/iifinv` (read only). Bounce reports: uploaded on the IIF Cycle page → `iifinvx` | As copies arrive (saved every 30 minutes) |
| Kelly's Smartsheet tracker (**retired**) | Was: notes, contacts and new companies only, never statuses, levels or dates. The upload is gone (Nov 24, 2026), it is off System Health (Nov 28) and the Daily Health Check (CN-169, Dec 4); what it added stays on the records | `member-360/data/trkpatch` (kept as it is) | No longer |
| Team HQ (Industry Events) | Contacts the team meets at industry events: each event `{id, name, start, end, city, status, gone?, example?, contacts:[{id, name, company, title, email, phone, by, follow, note}]}` | Member 360 reads Team HQ's copy `team-hq-member-360/file/data/member-360/events.json` (read-only key in Member 360's also, CN-379), falling back to `team-hq/data/events` until it is there (read only, the signed-in person's own sign-in); kept in `engage/events`; new companies become `prospects/ie<key>` (CN-003, Nov 23, 2026) | Each time Member 360 opens, then every 30 minutes |
| Sponsorship Portal | Every company in the portal, prospects included: `{updated, count, source, companies:[{cid, name, prospect:{stage, owner, lastTouch, nextStep, open, nextDate, kind, season, interestedIn, leadNo, createdDate}, sponsorships:[{event, package, amount, status, invoiceSent, paid, kind, no, invoiceNumber, amountPaid, applied?, approved?, archived?}], lastEvent:{date, what}, key, aka}]}` | Member 360 reads the portal's copy `sponsorship-member-360/file/data/member-360/feed-member360.json` (read-only key, CN-379), falling back to `sponsorship/data/feed-member360` until it is there (read only, the signed-in person's own sign-in; the portal's job Member 360 Feed writes `sponsorship-data/data/feed-member360.json`) for the record's Sponsorship section (CN-017, Nov 24, 2026) | Each time Member 360 opens, then every 30 minutes (the portal remakes it within minutes of a change and daily) |
| CMS & Assessor Portal (CMSP and AMSP) | The current CMSPs and AMSPs, name and company only: `{updated, programs:{CMSP:{people:[{name, company}]}, AMSP:{...}}}`. Replaces the uploaded AMSP and CMSP register (cms-amsp-register, CN-310, Dec 6, 2026). `cmsiLoad` → `certPeople` → `certMatch`: placed by company name (and Member 360's aliases), then a work email domain or an earlier match; the last register upload (`aptify/main` `certified`, Oct 24, 2026) only lends a person's email, certification date and an unexpired expiry by the same name and certification, and is used on its own only if the CMS list can't be read | Member 360 reads the public `resources.mismo.org/certified/individuals.json` (same site, no sign-in; written by the CMS job Individual certifications) | When Member 360 opens and every 6 hours |
| CMS & Assessors | Each company's certification activity: `{note, updated, count, companies:[{cid or null, name, status, items:[{program, product, kind, stage, status, certified, applied, anniversary, fee, feeIs, invoiceSent, order, paid, paidOn, nextStep, waitingOn, onHold, lastEvent}]}]}` | Member 360 reads `cms-member-360/file/data/member-360/certifications.json` (read only, the signed-in person's own sign-in; the reply is `{content: base64}`; the CMS job Member 360 - certifications writes `cms-data/data/member-360/certifications.json`) for the record's Certifications section (CN-018, Nov 24, 2026) | Each time Member 360 opens, then every 30 minutes (the CMS refreshes it on each stage or payment change and twice a day) |
| MISMO Media | Work product downloads on www.mismo.org (the Before You Download pop-up, signed in or not): `{updated, downloads:[{id, e, n, first, last, o, t, product, pid, file, licence, accepted, source, page, firstAt, at, times}]}` | Member 360 reads `media-member-360/file/data/member-360/downloads.json` (read only, the signed-in person's own sign-in; relay key `media-member-360` reads `marketing-hq-data/data/member-360/` only; the reply is `{content: base64}`; MISMO Media writes it) for the record's MISMO Connect and Downloads section and to fill in missing contact names and titles. Before CN-021 it read the whole of `marketing-hq/data/wpdl` (CN-021, Nov 24, 2026) | Each time Member 360 opens, then every 15 minutes (MISMO Media rebuilds it after every download and every morning) |
| Higher Logic Library Report job (GitMISMO/mismo-connections, through MISMO Media's folder) | MISMO Connect library downloads (Higher Logic's Library Entry Access History, every library, every action): `index.json` `{updated, from, to, cols, months:[{month, rows, downloads, from, to, parts}]}` and `<YYYY-MM>.json` `{month, updated, from, to, cols, rows:[[accessedOn, library, folder, title, files, createdOn, name, company, aptifyId, action, count]]}`; repeats merged, from Jan 1, 2025. Since Dec 6, 2026 (CN-316, CN-334) `months[].parts` lists the files to read for each month: `['<YYYY-MM>.json']` when it fits, else `['<YYYY-MM>-1.json', '<YYYY-MM>-2.json', …]` (each the month file's shape plus `part` and `parts`, rows oldest first, under 600,000 bytes) | Member 360 reads `media-member-360/file/data/member-360/library/index.json`, then only the months that changed (read only, the signed-in person's own sign-in; replies `{content: base64}`). Download actions only; replaces the hand-uploaded `engage/hldl` except for dates before the feed (CN-132, Dec 1, 2026) | Written every Monday (Wednesday backup), the last 14 days; read about 30 seconds after Member 360 opens, then every 30 minutes |
| MISMO Media | FRAME regulators: `{updated, regulators:[{id (MFFR…), agency, firstName, lastName, title, email, requestedAt, sentAt}]}` | Member 360 reads `media-member-360/file/data/member-360/regulators.json` (read only; a 404 means not shared yet). Each agency becomes an organization of type Regulator, each regulator a contact flagged Regulator (CN-131, CN-132, Dec 1, 2026) | As MISMO Media changes it; read about 32 seconds after opening, then every 30 minutes |
| MyMISMO (touchpoints staff log at a summit, and their pictures) | `GET <relay>/mymismo/scan/touchpoints` (every summit; `?summit=<id>` for one) → `{items:[{id, summit, reg, name, title, company, rate (Hot, Warm, Cold or blank), note, email, at (ms), by, byName, saved, pic}], summits, partial?}`; `GET <relay>/mymismo/scan/touchpic?summit=&id=` → `{s}` (a JPEG data URL). Read only, the signed-in person's own sign-in (Staff or Admin on Member 360); the routes are in the save relay's Request 12. Each becomes `touchpoints/mm-<summit>-<id>`; what was read is kept in `engage/mymismo`; pictures in `mmpic/p<hash>` (CN-107, Nov 28, 2026) | Each time Member 360 opens (after 25 seconds), then every 30 minutes; a picture only when its touchpoint is shown, once |
| IIF Planning HQ | Due dates and Done marks of the nine key IIF cycle tasks (keep those task IDs) | Member 360 reads `iif-hq/data/tasks` (read only) | Each time Member 360 opens |
| Website (www.mismo.org/events/boot-camp, Request a Champion Code pop-up, CN-389, CN-391) | Complimentary Boot Camp code requests: `{firstName, lastName, email, session}` (session = the Boot Camp's first day, YYYY-MM-DD) | POST to the HTTP address of the flow **Member 360 - Boot Camp Code Requests** (Jonna's account), which sends it to member-360-data (repository dispatch `bccode-request`); the Boot Camp Codes job saves `data/bccode-in/<id>.json` and does the rest (CN-390) | As people ask |
| MISMO email template | The one MISMO email look (`resources.mismo.org/assets/email-shell.html`) | Fetched at send time; nothing is sent without it | Each send |

### Going out

| To | What | Where | How often |
|---|---|---|---|
| Members, prospects and staff (email) | Playbook, Targeted List, mention and report emails (System Health alert emails to Jonna stopped with CN-180, Dec 5, 2026), from each sender's own mailbox (Send As) | `member-360/data/outbox` → flow **Member 360 - Send Emails** (on Jonna's account) → `data/outbox-sent` | Within minutes |
| People at member companies and their Primary and Alternate contacts (email, through the same flow) | The complimentary Boot Camp code (to the person only), "no seats left", and the count to the company's contacts, from info@mismo.org (steps `bc-code`, `bc-code-contacts`; Send As on info@mismo.org) | `data/outbox` (Boot Camp Codes job) | Within minutes of a request, once Send As is set up |
| Membership team (email, through the same flow) | MISMO Money's Square set-up emails (step `mm-square`) and Member 360's new member set-ups | `data/outbox` | When sent |
| Membership Desk | To-dos: Square and new member set-ups, IIF lenders to turn on (each with the level its IIF payments reach and its matching membership quotation from `aptify-quotes`, via `deskIifLine`), Payment in Process | `membership-desk/data/todos` (Member 360 writes) | Whenever Member 360 is open |
| Membership Desk | Each member's and prospect's current contacts and roles, for the desk's Contact Updates form, and what happened to each contact update | `membership-desk/data/people` (Member 360 writes; only when something changed). Saved in pieces (CN-125): `people-0` … `people-(n-1)`, each `{ver, i, n, companiesPacked}` and at most 400 KB as the relay stores it, written first, then `people` last as `{pieces:{ver, n, companies}, applied, writtenAt, writtenBy, sig}` with the same new `ver`; pieces numbered n or above left by a longer list are written empty. Every company keeps every contact and title (`deskSplit` and `deskPeoplePush` in the page; the desk's reference splitter is `membership-desk/tests/pieces.js` in GitMISMO.github.io) | When Member 360 opens and every 5 minutes while it stays open |
| Membership Desk | The MISMO Cases sheet of the weekday workbook (the Desk reads it itself) | Desk reads `member-360/data/aptifypull` and the workbook | First Desk admin visit after each weekday email |
| Email flow and Membership Desk | **Shared Rules**: who can send, the IIF amount that makes a lender a member when there's no deal, the start-date cutoff day, champion levels | `data/settings.json`, `settings/main` → `shared` | Each flow run; each time the Desk opens |
| MISMO Media | New member logos, for the New Member Welcome section and a LinkedIn post request | `member-360/data/mm-newmembers`, logos under `member-360/file/` | MISMO Media reads on open |
| Summit HQ | The organizations list (which are lenders), to highlight lender presenters | `member-360/data/orgsdata`, in parts (read only) | Summit HQ reads on open |
| CMS | Member companies by Aptify ID with their terms, Sole memberships and name aliases, for member pricing | The CMS reads `aptify/main` and `sync/aliases` | At most every 6 hours |
| MISMO website: champions | Champion members, Lender and Industry by level (name, level, category, website, logo) | `data/champions.json` + `data/logos/` → Website Champions job | Each change |
| MISMO website: member directory | Lender or Industry per company; every current member `{updated, count, members:[{n,t,c,s,a,u}]}` | `directory/main` (`data/directory.json`, the saved member list; both jobs read it since Nov 23, 2026) → the two directory jobs, saved to GitMISMO.github.io through its save queue (CN-324) | Each change and daily |
| Membership application flow | Deals quoted to prospects | `data/quotes.json` (Deals Quoted job) | Hourly on weekdays, 6:17 AM to 6:17 PM, and daily at about 5:17 AM |
| Team HQ (Industry Events panels) | Every current contact of every company, to fill in who is on a panel: `{updated, writtenBy, fields, scope, titles, count, companies:[{k, n, cid, m, l, p:[[name, title, email]]}]}` (k record key, n company, cid Aptify Company ID, m 1 when a member, l Active, Prospect, Former…). No former contacts, merged-away companies, phones, roles or notes. Saved in pieces (CN-205, Dec 5, 2026): `peoplelist-0` … `peoplelist-(n-1)`, each `{ver, i, n, companiesPacked}` (the companies as JSON text) and at most 400 KB as the relay stores it, written first, then `peoplelist` last as the index `{pieces:{ver, n, companies}, fields, scope:'all', titles:true, count, updated, writtenBy, sig}` with the same new `ver`; leftover pieces numbered n or above are written empty. Since CN-214 (Dec 5, 2026) the index carries no `companies` and no `single` (`TPL_SINGLE = false`): Team HQ reads only the pieces (from its version 20261205h, CN-213), so if a piece fails to write or read, Team HQ's Find in Member 360 finds no one until the next good save | `member-360/data/peoplelist` and `peoplelist-<i>` (Member 360 writes; Team HQ reads only, through the save relay with the signed-in person's own sign-in, so only people with Member 360 access; never Member 360's flows or keys) (CN-023, Nov 24, 2026) | About a minute after Member 360 opens and every 30 minutes, saved only when something changed |
| The president's Claude project, MISMO's Team account | The reading copy: CSV files and a README of members, renewals, engagement and people. No emails, phones, addresses, sign-in links or private notes; payments stay in MISMO Money's reading copy | member-360-data/reading-copy/, written by the Member 360 Reading Copy job | Daily |

---


### Complimentary Boot Camp Codes (was Champion Boot Camp Codes; wording CN-629, Dec 18, 2026; Dec 8, 2026, CN-388 and CN-390; approved by Jonna, live Dec 9, 2026)

People at a member company (every level, CN-612) ask for the complimentary Boot Camp code from the pop-up on
www.mismo.org/events/boot-camp (Website, CN-389 and CN-391). No link, no token and no save relay route: the code goes in
the email itself (Perry, CN-390).

- **The flow, Member 360 - Boot Camp Code Requests** (built Dec 8, 2026, in MISMO Flows, on Jonna's account): trigger
  *When an HTTP request is received* (anyone; body `{firstName, lastName, email, session, company?}`). A Condition skips
  any request whose hidden `company` honeypot field is filled; otherwise GitHub *Create a repository dispatch event*
  (the flows' GitHub connection) sends `bccode-request` to member-360-data with `client_payload.payload` = the body, so
  no GitHub key is kept in the flow. Then it responds 202 `{ok:true}` whatever happened, with
  `Access-Control-Allow-Origin: https://www.mismo.org`, so the pop-up always shows Check Your Email and never reveals
  who is a member. The Website copies the flow's address from its trigger (CN-394). In member-360-data,
  `bootcamp-codes.yml` files the request as `data/bccode-in/<run id>.json` (`scripts/m360_bccode_in.py`, which checks
  the honeypot and the email again) and handles it in the same run.
- **The job** (`scripts/m360_bccode.py`, run by `bootcamp-codes.yml` on each saved request): matches the email's domain
  to a Primary or Alternate contact's domain of any current member company (life Active, level in `BEN_BOOT`: Chair 10, Executive 5, Associate 3, Corporate, Corporate (TMC) and Corporate (Broker) 1 each; read from `orgsdata`, with `data/champions.json` as a fallback, CN-612, Dec 17, 2026). Free domains (the `FREE` list) never match;
  more than one company, a record it can't find, or more than 3 new seats for one company in a day: `flag`, nothing
  sent. Seats used for the Boot Camp's year = $0 comp-code registrations in `bootcamp/main` + `orgs/<k>.bootcamp[year]`
  + codes given here not yet matched to a registration (matched by first and last name, as the lists have no emails).
  `BEN_BOOT` in the script must stay in step with the page's. The same email asking again (`repeat`) gets the code
  again, no second seat.
- **The emails** (CN-612 wording, Perry): to the person, *Your Complimentary Boot Camp Registration* (code, seats left) or *Your MISMO Boot Camp Request* (none left, $599 member rate); to each Primary and Alternate contact, one email each, *A Complimentary Boot Camp Registration Was Used*. Register links per Boot Camp are in `SESSIONS` in the script.
- **The log**, `bccode/main` `{reqs:{q<id>:{firstName, lastName, email, session, year, at, result (seat, full, repeat,
  flag, nomatch, incomplete), why, company, k, level, allowance, n, contacts, reg, mail (hold, queued, none)}}}`. The
  page counts `seat` entries without `reg` in `bootUsed`, lists them on the record's Benefits, and lists every request
  in Settings › Complimentary Boot Camp Codes.
- **The code** is in `bccodeset/main` `{code, sendAs, savedBy, savedAt}`, typed in Settings by Admin or Staff (Perry).
  Never in a feed, a public file or this repository. The person's email is the only email that carries it.
- **Held until Send As:** until the code is there and `sendAs` is ticked, nothing goes in the outbox; the first run
  after both are saved queues every held email. Jonna: give the flow **Member 360 - Send Emails** Send As on
  info@mismo.org, and add info@mismo.org to Settings › Shared Rules › Who Can Send Email if the flow checks it.

### Forwarded emails: picks and attendee lists (Dec 3, 2026)

Before an email waits in Read and Pick, `m360Run` tries, in order: the subject or a form's Company field when several companies share the address; `m360ByLevel` (a membership level named in the email picks the one candidate at that level, e.g. Freddie Mac Single-Family, the Chair); `m360Thread` (a reply goes where its thread was logged, same outside person); `m360Prior` (where the same outside person's earlier emails were logged, when one company has them or at least twice the next); then, for a staff-only email (`m360Inner`), the company named (`m360InnerNamed`: one name per line, then the subject, then the note, allowing for spacing). A staff request for complimentary, comped or free memberships (`m360CompAsk`) marks every company named Comped for the year asked (`m360CompYear`, `m360MarkComp`, keeping any earlier note) and logs the email on each. A staff-only email naming no company, or a member-wide announcement (`m360Blast`), is skipped with a reason. Entries still waiting are read again once (`r3`).

`m360Attend` runs first on entries with `files`: a sheet with a Name column (or First and Last) plus Company or Email, at least 3 people, and attendees/attendance/participants/registrants/sign-in in the subject, file or sheet, is an attendee list. Event: the subject without Fw/Re and Attendee List, else the sheet title. Date: the sheet's Meeting Date cell, a date in the email, then the email date. Company: the email on a contact, the company name (`m360Lines`, then `m360Named`, Active first), then a domain only one company has. Staff are left out. One Meeting touchpoint per company, `via` "attendee list", skipped when that company already has one for the same date whose summary names the event. Contacts are added only at the company's own domain; unknown companies become prospects (source "Attendee list"). What happened is kept on the entry in `att` and `why`, which Activity shows.

- Dec 29, 2026 (19 emails were waiting): in `m360Run`, after the matching and before the final branch, three rules run on an email still unsettled: a Member 360 notice (subject "mentioned you", body starting "Member 360") is skipped; a reply follows its thread, by `m360ThreadKey` (subject without RE:/FW:/FWD:/[External]), onto every company the thread's logged emails carry (`d.orgs`, up to four); and an email whose addresses (from, to, `m.all`, body) are contacts of two to four companies is logged on each. `d.r5` makes every waiting email read once more with them.
- Also Dec 29: the thread rule needs an outside address in common (`m360OutsideAddrs`), so campaign subjects never join companies; the contacts rule takes one to four companies; and before them, `m360StatusLines` turns a teammate's status update (Kelly's renewal notes) into one touchpoint per company: three or more lines "Company – note" whose name matches exactly one company (by `m360Key`, unique prefix, or a leading-words exact match), each logged with only its line.

## Rules and Decisions (Jonna's)

- **Webinar registrants (Jonna, Nov 18, 2026).** Each load of the weekday pull reads the Webinar Registrants sheet (`webRegImport`). Every registrant's company is found by Aptify company ID, then email, company name, then email domain; a company not in Member 360 becomes a prospect (`prospects/wr<CompanyID>`, source "Webinar registration"). The whole list is saved in one doc, `engage/webreg`, and each registration shows on the company's Activity as a note built at load time (`rebuildIdx`, `virtual: true`), so no touchpoint is written per person. Those notes never count as the team's Last Touch, never complete a plan and never count as a reply. Removing one adds it to `engage/webreg` `hide`. MBA and MISMO staff are left out. The Activity Snapshot counts them too (`webOf`: the Webinar Registrations tile and the MISMO Webinars section; webinars before Nov 18, 2026 come from `APT.orders.w`, by company, and a webinar in `engage/webreg` is never counted twice).
- **Tidying prospects (Jonna, Nov 18, 2026).** A prospect added by hand or automatically has Belongs to Another Company (`prosTidy`: folds it in with `mergedInto`, Undo puts it back) and Remove This Prospect (sets `archived` on its prospects doc; `mergeProspects` leaves archived ones out and the webinar import never re-adds them). A prospect Member 360 added on its own never counts as the team's Last Touch.

- **Member 360's copies in Team HQ, the Sponsorship Portal and the Membership Desk (CN-379, approved by Jonna, Dec 7, 2026).** People with Member 360 but not those tools (Erin) were refused four reads, so those parts were empty and the Failure Watcher counted four failures. Each system keeps a copy of just that piece in `data/member-360/` of its data repo (CN-375 Team HQ `events.json`, CN-376 Sponsorship `feed-member360.json`, CN-377 Desk `square.json` and `todos.json`), read through read-only relay keys `team-hq-member-360`, `sponsorship-member-360` and `desk-member-360` in Member 360's also (CN-378), like `cms-member-360` and `media-member-360`. `m3side(id)` (table `M3SIDE`) reads the copy first (`{content: base64}`), then the old read. Refused both ways (the old read answers 401 or 403) means no access: the part is quietly not available (the Sponsorship section says "Not available with your access"; the System Health rows are gray, level `info`, so they never reach health/main's problems or the health report). Anything else that fails still counts. The desk to-dos writer (`deskSync`) still reads and writes `membership-desk/data/todos` and `square` itself; it needs desk access to write anyway. Once all three copies are live for a while, the fallback can go. Browser check 6 covers both cases.
- **Industry Events contacts (CN-003, approved by Jonna, Nov 23, 2026).** Team HQ's Industry Events page keeps the people the team meets at each event. `ievRun` reads `team-hq/data/events` (read only, like `loadKeyDates` reads IIF Planning HQ) about 20 seconds after Member 360 opens and every 30 minutes. Events set aside (`gone`) or marked `example` are skipped, and so are people with no name and MBA and MISMO staff. Each contact's company is found with `wrMatcher` (email, company name, email domain); when nothing matches and the contact has a real company name, someone who can save adds one prospect per company, `prospects/ie<key>` (`ievKey`: the normalized name plus a hash; source "Industry event"). A prospect that was removed (`PRARCH`) is never added again. The list is kept in one doc, `engage/events` (`ev: {eventId: [name, start, end, city]}`, `rows: [eventId, contactId, record key, name, title, company, follow 1/0, note]`, `last`, `hide`), saved only when it changes. Each row shows on the company's Activity as a note built at load time (`rebuildIdx` is wrapped; `virtual: true`, `src: "event"`), so it never counts as Last Touch, never completes a plan and never counts as a reply. Removing one adds it to `engage/events` `hide` (`ievHide`). A person without access to Team HQ's data just gets a yellow Team HQ Industry Events row on System Health; nothing else changes. Member 360 never writes to Team HQ.

- **Sponsorship and Certifications sections (CN-017 and CN-018, approved by Jonna, Nov 24, 2026).** The record's Engagement tab has a Sponsorship section (`fillSpf`) from the Sponsorship Portal's list and a Certifications section (`fillCmsc`) from the CMS's list. `xfLoad` reads each (`XF.spf`, `XF.cmsc`) about 12 seconds after Member 360 opens and every 30 minutes, with the signed-in person's own sign-in, and keeps it in memory only: nothing is saved and Member 360 never writes to either project. `xfMatch` matches by Aptify Company ID (the record's `cid`, `pid` and merged-in IDs) first; when the list has no ID, or its ID is on no record here, by name (`dlNorm` with spaces removed) against the record's name, former name, merged-in names and the name aliases (`sync/aliases`), plus the portal's `aka` and company `key`; never onto a record that has a different Company ID. A 401, 403 or 404 means no access: the section shows a quiet line and System Health a yellow row. The older Certifications and Sponsorships section (`engage/main`) is unchanged.

- **Website downloads from MISMO Media's copy (CN-021, approved by Jonna, Nov 24, 2026).** `wpdlLoad` reads `WPDL_PATH` (`media-member-360/file/data/member-360/downloads.json`) with the signed-in person's own sign-in when Member 360 opens and every 15 minutes, keeps the `downloads` array in `WPDL` (from `WPDL_FROM`, Nov 18, 2026, as before) and its state in `WPDL_ST`. It no longer reads MISMO Media's whole `data/wpdl.json`, and Member 360 never writes either. A 401, 403 or 404 sets `WPDL_ST.no`: `fillDl` shows a quiet no-access line and System Health a yellow MISMO Media Website Downloads row. Matching (`dlIndex`) and the name and title fill (`fillIndex`) are unchanged.

- **People list for Team HQ's panels (CN-023, approved by Jonna, Nov 24, 2026).** Team HQ's Industry Events lets Amy add who is on a panel and fills in each person's name, title, company, email and member or not from Member 360. Jonna's rule: no other system touches Member 360's flows or keys. So Member 360 writes `data/peoplelist.json` itself (`tplBuild`, `tplPush`, `TPL_R`), and Team HQ only reads `member-360/data/peoplelist` through the save relay with the signed-in person's own sign-in. Someone who can save writes it about a minute after opening Member 360 and every 30 minutes, after a fresh read, only when it changed (`TPL_SIG`). It lists every company that isn't merged away and has at least one named contact (`o.people` after `applyContacts`, so former contacts are left out), with name, title and email per person; never phones, roles or notes. The fields are a contract: add, never rename or remove.
  **In pieces (CN-205, approved by Jonna, Dec 5, 2026).** The one file reached 792 KB of the relay's 1 MB, so it is split the way the desk's list is (CN-125): `tplBuild(true)` builds the whole list (every company, contact and title, no trimming), `deskSplit(…, "peoplelist")` cuts it into `peoplelist-0` … `peoplelist-(n-1)` of at most 400 KB as stored, written first, then `peoplelist` last as the index `{pieces:{ver, n, companies}, fields, scope:'all', titles:true, count, updated, writtenBy, sig}`, all with the same new `ver`. Pieces numbered n or above from an earlier, longer save are written empty. `sig` is a SHA-256 of the list, so an unchanged list is never written again. Team HQ joins the pieces whose `ver` matches the index (`tplJoin` shows how): it uses them only when every piece's `ver` equals `pieces.ver`, its `i` matches its number and the joined list has `pieces.companies` companies. **`TPL_SINGLE` is false (CN-214, approved by Jonna, Dec 5, 2026)**, since Team HQ reads the pieces (its version 20261205h, CN-213): the index carries no `companies` or `single` and is a few hundred bytes. That means Team HQ has no fallback: if a piece fails to write or read, Find in Member 360 in Team HQ finds no one and the details are typed in until the next good save, so a red `peoplelist-<i>` in System Health › Storage or a "team hq peoplelist" error in the console matters. (Before CN-214, while `TPL_SINGLE` was true, the index also carried the old one-file list, trimmed by `tplBuild()` to members and prospects, then no titles, above 880,000 characters; that code is still there but unused.) Keep the shapes of the index's `pieces:{ver, n, companies}` and each piece's `{ver, i, n, companiesPacked}`: Team HQ depends on them. Rule Checks has "Team HQ people list: the pieces join back to the whole list"; System Health › Storage measures each piece.

- **The masthead is Certification Management's, to the pixel (CN-053, approved by Jonna, Nov 26, 2026).** `.hqtop` is 68px tall (`--hq-h:68px`: padding 13px 22px, 14px gaps), the logo box `.logoplate` has 9px 13px padding, 5px corners and a 1px sky line under it, the logo is 24px tall, the divider `.mastrule` is 1px wide and as tall as the logo box in rgba(80,164,219,.4), and the name `.hqname` is 16px, weight 500, #94c8e9. At 560px and narrower it shrinks the way the CMS does (padding 11px 16px, logo box 7px 10px, logo 19px, name 13px) and `--hq-h` becomes 55px. Everything that sits under the masthead (the left menu, the record pane and its scrim, sticky filters, scroll-margin, the new-version bar) is placed from `var(--hq-h)`, never a fixed pixel value, so change the height only there. The older December hat (`.santa`, `#mismo-hat`, `data-season`, `season()`) is gone; the shared `/assets/holiday.js`, loaded by `/assets/session.js`, adds the hat in December and finds the logo by `data-mismo-logo`.

- **MyMISMO touchpoints and pictures (CN-107, approved by Jonna, Nov 28, 2026).** `mmtRun` reads MyMISMO's touchpoints (`MMT_URL`) about 25 seconds after Member 360 opens and every 30 minutes, with the signed-in person's own sign-in. A 404 means the save relay's Request 12 isn't live yet: nothing is said (`MMT.wait`; System Health shows a gray row) and it tries again next time. Only someone who can save keeps them; everyone sees what was kept. Each item is matched like the 360@ mailbox (`mmtMatcher`): the person's email on a contact here (one company; several, then the one whose name matches), then the company name (`xfKey` against name, former name, merged-in names and `sync/aliases`) to exactly one company. No domain guess, never a prospect. A match is written as a real touchpoint with a fixed id, `touchpoints/mm-<summit>-<id>` (`mmtDoc`: type Event Conversation, `src`/`via` "mymismo", `by` "byName <by>", the whole item in `mm`), so it counts as Last Touch and is never added twice. Everything read is kept in `engage/mymismo` `rows["<summit>:<id>"]` = `{s, id, st: logged|need|skipped|gone, k, sig, pic, by, at, x (only while it waits)}` plus `last` (read, need…), because MyMISMO may stop listing old summits. A changed item (`mmtSig`: name, title, company, rate, note, email, byName, pic, at) updates the touchpoint (`mmtWrite`), unless someone removed it here (archived), which sticks. An item missing from a summit that still lists touchpoints, in an answer without `partial`, was deleted in MyMISMO: its touchpoint is archived (`archivedBy` "MyMISMO (deleted there)"), never deleted. Unmatched ones wait in the tray of the person who logged them (`by`, matched to the signed-in email; `mmtTray`, drawn after the Forwarded Emails tray on Home, or at the top of the side column when there's no drop box): Pick the Company (`mmtPick`, `mmtPlace`) or Not Needed (`mmtSkip`, with Undo). On the record, `p360HistTxt` is wrapped: a MyMISMO touchpoint shows "From MyMISMO at <summit>, logged by <byName>" and, when `mm.pic`, a 56px square thumbnail. `mmtPic` gets the picture only when the touchpoint is drawn: Member 360's own copy `mmpic/p<hash of summit:id:pv>` first (`mmpic` is an own-file collection in the relay layer's `OWN`, so each picture is its own file and is never polled), else `MMT_PIC`, then saves the copy (someone who can save). `mm.pv` goes up when a removed picture is added again, so an old copy is never shown. Clicking the thumbnail opens it full size in the right rail (`mmtRail`, `.mmt-rail`, over the record panel; registered with `MismoBack.layer`, closes with its X, Escape, Back, or when the record closes). Member 360 never writes to MyMISMO.

- **MISMO Connect library downloads, automatic (Change Notice CN-134, first labelled CN-132 in the code; approved by Jonna, Dec 1, 2026).** The Higher Logic Library Report job writes the library report to MISMO Media's `data/member-360/library/` every week. `libLoad` reads `index.json` (`LIB_DIR`) about 30 seconds after opening and every 30 minutes, then only the months whose rows, downloads, dates or parts changed (`LIB_M`, in memory; each month's files come from `libParts`: every file in `months[].parts`, rows joined in order, or `<YYYY-MM>.json` when the index has no parts, CN-334, Dec 6, 2026; a month that can't be read is skipped and shows on System Health). `libRows` keeps Download actions only. `DL.hl` is now a getter (`Object.defineProperty`): the hand upload still arrives through `dlListen("hldl")` into `LIB_UP`, and readers get `libHl()`, the feed plus the uploaded rows dated before the feed's `from`, in the same shape as before (`{L, T, r:[[date, library, title, person, company, aptifyId, count]], from, to}`), so `fillDl`, `snapDl` (Activity Snapshot) and the MISMO Connect benefit line are unchanged. Matching (`dlIndex`): the person's Aptify ID to their Aptify company (`libCid`, from `aptify/libp`), a webinar registration (`libWrKey`, `engage/webreg`), or the MISMO Connect login list, then the company name. `aptify/libp` is written by `libPeopleSave` (someone who can save) when the weekday workbook's All Contacts sheet (`APT_ALLC`, too big to keep whole) and the feed are both in memory: only the people in the feed, merged into what was saved. Settings › MISMO Connect and Download Data no longer loads a library export (`dlParse` result `hldl` is refused with a note) and shows the latest date. Member 360 never writes MISMO Media's files. The Daily Health Check on GitHub can't read MISMO Media's folder, so only the page's System Health watches this feed.

- **FRAME regulators (CN-134, labelled CN-132 in the code; approved by Jonna, Dec 1, 2026).** `regLoad` reads MISMO Media's `regulators.json` (`REG_PATH`) about 32 seconds after opening and every 30 minutes; a 404 means not shared yet (gray row on System Health). Nothing is saved: `regApply` builds the records on each change. Agencies are grouped by `dlNorm` name. An agency with exactly the name of a record already here (name, former name, merged-in names, `sync/aliases`; `regFind`) gets its regulators added to that record's contacts (`REG_ON`, the `applyContacts` wrapper; the record keeps its status, `o.regAgency`). Otherwise it is its own organization (`regOrg`, key `rg…`, `EXTRA.reg`, `o.regu`, life and type "Regulator"): not a member or prospect, no Sales Stage select, left out of Targeted Lists and the Membership Desk's people list (it is in Team HQ's people list with `l` "Regulator"). Each regulator is a contact with `_reg {id, req, sent}`: a Regulator tag and "MISMO FRAME requested … · sent …" on the Contacts tab. Members and Prospects has a Regulator choice when there are any, and Membership Stats a Regulators box (agencies, with the number of regulators), listing the agencies.

These were decided on purpose. Don't change them without Jonna.

**Where the truth is**

- **Aptify is the source of truth** for membership: levels, term dates and whether a membership is current.
  Member 360 isn't a one-to-one rebuild of the old Smartsheet tracker.
- Past-year membership history comes from Aptify, not the Smartsheet tracker.
- Kelly's tracker brings in notes, contacts and new companies only, never statuses, levels or dates.
- **A record's season Dues line follows its season stage** (`stageOf`, which a stage set on the record overrides),
  never `baseStage` (the stage carried over from the old Membership Tracker) on its own. In order: a balance due, a
  payment (MISMO Money), covered or paid ahead, then "Marked paid in the membership records" only when `stageOf` says
  Renewed, otherwise "Not paid yet". CN-158 (Dec 3, 2026): VantageScore's record said Not Renewed Yet while its
  Dues line said paid.
- In Aptify's Companies table, Join Date, Dues Paid Thru, Status and Member Type are **MBA's** membership, not
  MISMO's, and "MISMO Member Type Name" is a sticky flag. Only the term dates decide whether a membership is live.
  Member 360 never marks a member Former on its own; it lists the question in the Issues Log.

**Shared Rules** (Settings › Shared Rules, saved in `settings/main` → `shared`; the defaults in `RULE_DEF` apply until
something is saved)

- The **IIF amount** that makes a lender a member when there's no deal comes from Shared Rules (default $1,000).
  **Never hard-code 1000**; use `iifMin()`.
- Lenders on a deal (dues deals, Square specials) count as IIF lender members even when they pay less.
- IIF lenders count as **new** only the first time they reach the IIF amount.
- The membership **start-date cutoff day** comes from Shared Rules (default the 15th; use `startCutoff()`). Paid on
  or before it, the membership starts that month; after it, the next month. For IIF lenders, membership starts the
  month they pay.
- **Champion levels** are Associate, Executive and Chair (`championLevels()`). Champions get the Champion Member
  badge; everyone else gets the member badge.
- **Who can send email:** the senders list (Amy, Kelly, Jonna by default). The email flow reads the same list.

**Who can do what**

- Roles are set per person in People & Access: Admin and Staff can change records, View is read-only.
- Only Amy, Kelly and Brian work memberships; everyone else views.
- System Health and the Issues Log are for Jonna. Keep the Issues Log off the team's Home page.

**Membership**

- New members are counted by join date from Aptify and Square, not only deals logged. The Monthly Membership Report
  shows new members only, no renewals.
- Subsidiaries get a free Corporate membership through their parent and count as members, as **Subsidiary**, not
  Free: First Funding, Docutech and ServiceMac (First American); DataVerify (Factual Data); Firstline Compliance
  (Evolve Mortgage).
- Sole memberships are offered only on request after an eligibility check.
- Match payments to companies by an ID tied to the payment (Aptify Company ID or order number), never by payer names.
  Placeholder IDs count as no ID. Match by Aptify ID first.
- A company name resolved in Member 360, the CMS or the Sponsorship Portal should resolve in all of them (for
  example Innovis = Factual Data).

**Email**

- Emails go from each sender's own mailbox, in her own voice (Send As). The Power Automate email connection runs on
  Jonna's account.
- Every test email also goes to Jonna.
- Member 360 does **not** send Square set-up emails (MISMO Money does). Its only emails to membership@ are new member
  set-ups.
- Membership engagement meeting requests go to scheduling@mismo.org.

- **Browser tab icon (CN-030, approved by Jonna, Nov 25, 2026).** Every page this repo serves (the main page and its test copy, `apply/`, `applied/`, `meet.html`) has exactly one icon line in `<head>`, right after `<title>`: `<link rel="icon" type="image/png" sizes="48x48" href="https://resources.mismo.org/assets/favicon-48x48.png">`, the shared MISMO S mark that www.mismo.org uses. Never copy the image into this repo and never add another icon line; a change to the icon is made once in the shared file. The Outlook add-in's own icons (`outlook/icon-*.png`, `outlook/manifest.xml`) are not browser tab icons and stay as they are.

**Safety**

- **Archive, never delete.** Anything that removes records should set them aside where they can be brought back.
  Permanent deletions are Jonna's call.
- Going live, sending to a list or posting publicly needs Jonna's OK.
- Never put a token, key or password in a page, repo or doc, and never type credentials. Jonna signs in herself.

---

## System Health (left menu; Jonna only)

Every open copy of Member 360 checks every 30 minutes, and the Daily Health Check on GitHub checks every morning
even when nobody has it open. Gray dots are feeds that only change when something happens, so they never show late.

**Health alerts go to the Failure Watcher (CN-180, approved by Jonna, Dec 5, 2026).** Member 360 no longer emails Jonna
about its own health; the Failure Watcher in GitMISMO/mismo-connections decides what reaches her (README "Failure
Watcher"). Each run, `scripts/m360_health.py` writes `member-360-data/data/health-report.json`
(`{system, checkedAt, problems:[{key, name, level red or amber, note, details, since}]}`): only what isn't fine, its own
bad rows as red and warn rows as amber, plus the red and yellow rows the page saved to `health/main` in the last 3 weekdays
(keys prefixed `page-`; the page's Daily Check on GitHub and Email Flow rows are left out because the job checks those
itself). Notes stay the same from day to day (day counts go in `details`) so the watcher doesn't look again for nothing,
and `since` is carried over from the previous report. The page (`hlRecord`) only saves `health/main`; the old
`hlAlert` email and the job's `--test` email are gone. The Checks and Alerts card shows Health Report to the Failure
Watcher (`healthcheck/main` `reportAt`, `reported`). Emails to anyone else are unchanged. A failing job still just
fails (stuck emails fail the Daily Health Check); the watcher finds failed runs on its own.

| Row | What it watches |
|---|---|
| Aptify Upload | The daily Aptify data. The Daily Health Check on GitHub counts weekdays, as the pull comes Monday to Friday about 6:15 AM Eastern: late after 2 weekdays, red after 5 (CN-185, Dec 5, 2026; it was 8 and 14 days while the pull came on Mondays). The page's own row (`HL_FEEDS`) counts calendar days: late after 4, red after 7, so a weekend never shows late |
| Aptify Daily Email | The weekday workbook (6 AM Eastern) arrived, passed its check and was loaded; yellow when it is over 4 days old, or due and not yet loaded |
| MISMO Money Payments | Payments MISMO Money matches to companies |
| Square Specials | Square payments and set-ups from MISMO Money (read through `desk-member-360/file/data/member-360/square.json`, else `membership-desk/square`; CN-379). Gray: MISMO Money rewrites it only when a Square payment or set-up changes, so a quiet week is normal and it never shows late or alerts; red only if it can't be read (`mustRead` in `HL_FEEDS`). MISMO Money stopping is caught by MISMO Money Payments (CN-032, Nov 25, 2026) |
| Membership Desk To-Dos | What the membership team sees on their desk (read through `desk-member-360/file/data/member-360/todos.json`, else `membership-desk/todos`; CN-379). Member 360 rewrites the list only when it changes, so once a day it also notes `checkedAt` on an unchanged list (`writtenAt` stays: the Membership Desk reads it). Late after 3 weekdays, red after 6; weekends don't count (Dec 28, 2026) |
| MISMO Matters New Members | New members handed to MISMO Media |
| Website Champion Logos | The public champions feed the website reads |
| Team HQ Industry Events | Contacts from Team HQ's industry events: when they were last read, yellow if they couldn't be read, gray "Not available with this sign-in" when the sign-in has no access (CN-379) |
| Sponsorship Portal Sponsorships | The Sponsorship Portal's list for the Sponsorship section: when it was made, yellow when it is over 1.5 days old or couldn't be read; gray "Not available with this sign-in" when the sign-in has no access (CN-379) |
| CMS Certification Activity | The CMS's list for the Certifications section: when it was made, yellow when it is over 2 days old or couldn't be read (including before relay key `cms-member-360` exists) |
| MISMO Media Website Downloads | MISMO Media's copy of website work product downloads: when it was made, yellow when it is over 1.5 days old or couldn't be read (for example no access to relay key `media-member-360`) |
| MISMO Connect Library Downloads | Higher Logic's library report from MISMO Media's folder (CN-132): how many downloads in how many months, the dates, when it was written, how many people are matched by Aptify ID; yellow when it is over 9 days old, a month couldn't be read, or it couldn't be read at all |
| MISMO Media FRAME Regulators | The regulators MISMO Media shares (CN-132): how many at how many agencies. Gray until MISMO Media shares the file (404) and never late; yellow if it can't be read |
| MyMISMO Touchpoints | Touchpoints from MyMISMO (CN-107): when they were last read, how many, how many are logged on companies, and how many wait in whose tray (yellow while any wait, or if they couldn't be read). Gray while the save relay's Request 12 isn't live (404) |
| Membership Applications | Applications from the website form |
| 360@ Mailbox | Emails forwarded or copied to 360@mismo.org |
| Email Flow | Power Automate picking up emails Member 360 queues. On the page: stuck when a batch is still unsent more than 20 minutes after it was queued, judged only on a fresh read of `outbox` and `outbox-sent` (`hlMailFresh`, never the page's kept `OUTBOX`/`MAILED`); if that read fails the row is "Couldn't load" (yellow, no alert); its "last" time is in Mountain Time (`hlWhenMT`, row flag `mt`) (CN-140, Dec 1, 2026). The Daily Check on GitHub reads the files directly and calls a batch stuck after 30 minutes |
| Failed Emails, Last 7 Days | Batches Power Automate couldn't send, real and test counted apart |
| Wednesday New IIF Members Email | Kelly's weekly email |
| Failed Saves, Last 7 Days | Changes someone made that didn't save |
| Page Errors, Last 7 Days | Errors on someone's screen (m360-errs, CN-310, Dec 6, 2026): a script error or an uncaught promise is saved as `health/e…` with `kind:"page"`, `msg`, `where` (the page), `src` (file:line on this site) and `by`; the same message at most once an hour per browser, at most 20 a visit, and errors from add-ons or other sites, "Script error.", ResizeObserver and network blips (Failed to fetch) left out. Yellow while any are in the last 7 days, so it goes into `health/main` and the Daily Check's `data/health-report.json` (key `page-page-errors`) for the Failure Watcher. The log keeps 30 days (`hlTrim`, at most 25 removed per check) so `data/health.json` stays small. Nothing is shown to the person |
| CMS CMSPs and AMSPs | The current CMSPs and AMSPs from the CMS's public list (cms-amsp-register, CN-310): how many people; yellow if it can't be read (the last register upload is used meanwhile) |
| Save Relay Hourly Limit | Warning (no email) when this browser met GitHub's hourly limit on the save relay in the last hour (CN-117, CN-120) |
| Storage | The biggest data file against the relay's 1 MB limit; whole files only, not numbered parts, except the Membership Desk's people list, whose pieces (`people-0` …) are each measured too (CN-125) |
| Daily Check on GitHub | The morning check ran, with its restore-point result |
| This Page | The version stamp |
| Rule Checks | 21+ automatic checks that the rules above hold, such as start dates, IIF tiers, the IIF amount from Shared Rules, champion levels, senders, level prices, duplicate Company IDs and broken merges |

When you add an incoming connection, add a row here so a failed hand-off shows up on its own.

Every Problem (red) or Warning (yellow) line also says **What fixes it**: `HL_FIX` maps a row key to the fix
(`hlFixHtml`; a row can also carry its own `fix`), and any `feed-` row without one points to Help › Connections. Add
a fix line when you add a row.

**Background problems never pop up (CN-120, approved by Jonna, Nov 30, 2026).** Nothing on the pages people work in
(toasts, banners, section notes, the left menu) may report something the person didn't just do: a Power Automate flow
off, failing or late; another system's list that couldn't be read or is late; a GitHub job; the save relay or GitHub's
hourly limit; storage; a check that runs on its own. Those go on System Health as a row (with since when and what fixes
it), and Jonna hears about failed GitHub jobs and flow runs from the Failure Watcher. System Health and its count in
the left menu show only for Jonna (`hlIsAdmin`). Messages about the person's own action stay, calm and without naming
flows, jobs or feeds: the relay door says "Your change is kept and will save shortly", "You seem to be offline...",
"Sign in again to finish saving" or "That change didn't go through, so it's back the way it was" (the technical reason
goes to the console and to Failed Saves); email cards say "going out shortly", "still waiting to go out" or "didn't go
out". A list that can't be read shows "Nothing to show here right now" in its section (`xfQuiet`), and the weekly
Aptify email loads without a pop-up (`aptImport` with `via` "weekly email ..."). What was moved: the Settings
"payments are N weekdays behind" banner and the left menu's "weekdays behind" note (now only System Health's MISMO
Money Payments), the email cards' "waiting on Power Automate ... tell Jonna" and flow error text, the Sponsorship,
CMS and MISMO Media "can't read" / "late" notes, and "the member database is full".

**Checks wait for every source (CN-031, approved by Jonna, Nov 25, 2026).** Check Now and the automatic check
(`hlCheck`, wrapped by `hlWaitSources`) first wait until the opening screen's "Loading every source so the numbers you
see are final" (`window.__m3oLoading`) is done and every source the checks read has loaded (`HL_SRC`): the company
record files (the member list, the `orgs` overrides with merges, `sync` with the companies Aptify added), Aptify, MISMO
Money and the manual prospects. There's no added delay: when everything is in, it checks at once. The time limit is
`HL_WAIT_MS` (90 seconds). A source still missing then shows as "Couldn't load", the data rules that read it
(`HL_RULE_SRC`) show as not judged instead of failing, and the run is neither saved to `health/main` nor alerted on, so
a half-loaded run never overwrites a finished health record or sends a false alert (on Nov 25 one did, for two merges
whose companies existed). The Daily Check on GitHub reads the files directly and is unaffected. When you add a data
rule that reads a source, list it in `HL_RULE_SRC`; when the checks start reading a new source, add it to `HL_SRC`.

---

## Safety Net (what's in place)

- Source in this repo; `CHANGELOG.md`; this guide; Help in the page.
- Automatic checks on every save (Page Checks), and the same checks before anything goes live (Publish a Version).
- Every published version kept in `releases/`, with one-button rollback.
- Version stamp on the page, and a reload bar when a newer version is out.
- System Health, the Daily Health Check on GitHub, and the Issues Log.
- Accessibility scan in the browser checks (CN-224, Dec 6, 2026): a new page, tab, button or field must have a name, readable contrast and work from the keyboard, or Page Checks fails. Name every control (a visible `<label>` or `aria-label`), don't fade text with opacity, and use `role="tab"` with `aria-selected`, not `aria-pressed`.
- Data inventory: `DATA-INVENTORY.md` (CN-224) lists the personal data Member 360 holds and what MISMO's retention rule (5 years without activity) would clear; `tools/data-inventory-count.py` in member-360-data recounts it, read only. Nothing is cleared until Jonna has seen the list and approved a clean-up job. Update the inventory when a new kind of personal data is added.
- Page safety list (Content-Security-Policy). If you add a new place the page loads code from or sends data to, add
  it to the list in the test copy; it goes live with the next publish.
- Archive, never delete: build anything that removes records so it sets them aside where they can be brought back,
  never so it deletes them for good.

---

## Working Safely

- **Stay in your lane.** Edit only Member 360 (this repo and `member-360-data`). Never edit another system's page or
  code, even for a small hand-off. Put what another system needs where it already reads, or tell Jonna which
  system's Claude needs to make the matching change. That includes the Membership Desk, which is its own page in
  `GitMISMO.github.io/membership-desk`.
- **Never overwrite newer work.** Fetch the newest copy right before every save, and apply only your own edits.
- **The relay saves about 1 MB a file at most.** Watch file sizes when a collection grows, and split it into parts
  or its own file (see `aptify/terms`).
- Functions are inside one big script (an IIFE). Later blocks are added just before the boot line
  (`if(document.readyState==="loading")…boot…`) and may wrap earlier functions.
- The page and this repo are public: test only with made-up records, and never commit member data.
- Plain language with Jonna. Do the work rather than handing her steps.


## Faster Opening (Nov 30, 2026)

Opening took 11 to 20 seconds (about 116 relay requests fired at once, queuing against each other, and the opening card waited for all of them). Jonna's limit: 10 seconds at most. What changed, all in `test/index.html`:

- **Request line.** The opening screen's fetch wrapper (search `Faster opening (Jonna, Nov 30, 2026)`) puts every GET to the relay in a line, at most 10 at once: rank 0 = `orgsdata*` and `names`; rank 1 = other `member-360/data/*`; rank 2 = background. Sign-in (`hub/*`, `version`) and every write (PUT/POST) skip the line.
- **Background files** (regex `BG`): `engage-*`, `regs-*`, `meetings-*`, `health*`, `directory`, `aptifypull`, `speakers-*`, `leaders-*`, `bootcamp-*`, `listsends`, `lists`, `champions`, and every other project's files. They don't count toward the opening card's "in flight", and no more than 6 run while the card is up. Redraws are folded (300 ms) while any are still arriving, for up to 90 seconds after the page loads. NOT background, because Home's counts come from them (measured Nov 30: with them in the background Home opened showing 163 current members instead of 791): `activity-*`, `sync-*`, `mm-newmembers`, and `own-index` (the index that names the activity pieces). Before moving a file to `BG`, check Home reads the same just after opening as 25 seconds later.
- **When the card lifts.** Once no core request is in flight for 700 ms and at least one `activity-` file has arrived (12 seconds at most), a redraw still waiting runs straight away (`window.__m3oFlush`) and the card lifts; background arrivals no longer hold it. Measured on the test copy, Nov 30, 2026: 6.5 to 7.3 seconds with the kept member records, Home identical just after opening and 25 seconds later.
- **Early asking.** When the `orgsdata` head is requested, the files in `CORE` (and this month's and last month's `actlog-`) are asked for at the same time. Each answer is handed to the first matching GET within 20 seconds, once, and is dropped if that file is written first. Keep `CORE` in step with what the first screens read.
- **Kept member records.** `loadOrgs()` keeps the joined `orgsdata` parts in IndexedDB (`member-360` › `cache` › `orgsdata`), tagged `ver|n|head sha`. On a match (and if the copy parses as JSON) the parts aren't fetched. A browser that keeps nothing, or a 1.5-second wait for IndexedDB, falls back to the relay. The copy stays in the browser after signing out; it holds the same member records the page shows.

## GitHub's Hourly Limit (Nov 29, 2026, Change Notice CN-117)

Every app on the save relay shares the relay's one GitHub account (MISMOGH) and its 5,000 calls an hour; on Nov 23,
2026 it ran out and every app's saves failed until the hour reset (CN-014). Member 360's part:

- **One pause for every relay call.** The relay door's `window.fetch` wrapper sends every call to the relay
  (the door's own reads and saves, and the reads and saves further down the page that call `fetch` themselves)
  through `relayFetch`. An answer that is HTTP 429, error `RATE_LIMITED`, or a message containing
  "rate limit exceeded" pauses all of them: 5 minutes, or until the reset time the answer gives (`resetAt`,
  `reset`, `retryAfter` or a Retry-After header; at most an hour). While paused, nothing reaches the relay: the
  caller gets a 429 `RATE_LIMITED` answer at once. `window.__hqRelay.limited()` says whether it is paused;
  `window.__hqRelay.limit` holds `{until, at, hits}`.
- **Saves are kept.** A save that meets the limit stays queued on the page (and in the view), the quiet line says
  "Your change is kept and will save shortly", and it is sent again when the pause ends. It is never taken back.
  An update to a file that hasn't loaded yet waits the same way.
- **System Health:** a check made within 35 minutes of a rate-limit answer is not saved.
- **Read timings** (nothing while the tab is hidden; when it shows again, whatever came due is read once):

| What | How often |
|---|---|
| Files people edit (the relay door's busy files), `outbox-sent`, `mailin` (360 mailbox) | Every 2 minutes; 3 when nobody has touched the page for 10 minutes |
| Square Specials (`mismo-money-square`) | Every 5 minutes |
| Membership Desk contact updates; the desk's to-dos (on Home redraws, at most every 2 minutes) | Every 5 minutes |
| Aptify email check (only reads the workbook when one is due) | Every 15 minutes |
| MISMO Media downloads | Every 15 minutes |
| Big synced files, MISMO Money payments, Team HQ events, Sponsorship and CMS feeds, MyMISMO touchpoints, the Team HQ people list, System Health | Every 30 minutes |

Page code that reads the relay on a timer uses `window.__hqRelay.every(fn, ms, idleMs)`, never a bare
`setInterval`: it skips hidden tabs and the pause, and catches up once when the tab shows. The browser check
`checks/browser.js` forces a 429 on a save and checks the change is kept, nothing is sent while paused, and it
saves after the reset.

Member 360's GitHub jobs don't use a MISMOGH key (they use the repository's own token, `DIRECTORY_PUBLISH_TOKEN` and
`DESK_DATA_KEY`), so they don't count against the relay's limit.

## The Browser's Back Button (Nov 25, 2026, Change Notice CN-033)

The shared helper `/assets/back.js` (owned by Forms and shared pages; **never copy it here, and never add our own
`history.pushState` or change the address for this**) is loaded in `<head>` right after `/assets/session.js`. It
makes each change of page in the left menu (`nav button[data-hq]`, Help included, as it is a `data-hq` button in the
menu foot) a step in the browser's history, following whichever button carries `aria-current` (set by `show(tab)`).
Only what a person does makes a step; the address bar never changes. Targeted Lists' Webinar Registrants tab keeps
Targeted Lists current, so it is not a step of its own.

The script right after it registers what Back closes first, bottom layer first: the right-hand panel
(`body.paneon`; closes by clicking `#m360-pane-x`, as its X does), an open pop-up (`dialog[open]`, the top one;
closes with `requestClose()`, as Escape does) and the full-size snapshot (`.snapbig`; closes by clicking it).
`showModal` is wrapped to call `MismoBack.check()`, so a pop-up that opens after something loads still counts.
A new panel or pop-up that doesn't use one of these needs its own `MismoBack.layer({isOpen, close})` there.
`checks/browser.js` checks it: two menu pages and Back, Forward, Back closing a company's panel and staying on the
page, the X leaving no step behind, a pop-up, and no page errors. Its second check (CN-107) uses a pretend MyMISMO with
made-up touchpoints: the tray on Home, the source line and picture thumbnail on a record, the picture full size in the
right rail, and Back closing the rail before the record. It serves `/assets/back.js` from the live copy
(`MISMO_BACK=<file>` tries a local copy).

## Contacts Who Leave a Company (Nov 20, 2026)

In a contact's edit form, No Longer with This Company calls `ctFormer(o,p,box)`. The contact comes off the list the same way Remove Contact does it (`contacts.removed` for Aptify contacts, out of `contacts.added` for added ones), and a snapshot goes in `contacts.former[key]` = `{name,title,email,phone,roles,src,at,by,edit|added}`. `contactsOv` carries `former`, so every contacts save keeps it. `fillContacts` lists them under a collapsed Former Contacts section. Bring Back (and Undo right after marking) calls `ctBack(o,key,box)`, which restores the edit or the added row and drops the snapshot. Former contacts are not in `o.people`, so they get no emails, are left out of targeted lists and hold no roles.


## Smaller Saves (Dec 8, 2026, CN-416 and CN-417, approved by Jonna)

`member-360-data` was 156 MB and growing about 8 MB a day, because every save keeps a whole copy of the file it changed
in the history: in one week `data/mailin.json` (about 600 KB) was saved 355 times and `data/orgs.json` (about 600 KB) 210 times.

- **Company records in pieces (CN-417).** The relay door (`SHARD`, `shardOf` in the first script) files `orgs/<key>` in
  one of 16 pieces, `orgs-s00` … `orgs-s15`, picked by the FNV-1a hash of the key mod 16 (`scripts/m360_orgs.py` `piece()`
  is the same in Python, and `test/mailin-orgs.py` checks they agree). Each piece has the usual `{docs:{"orgs/<key>":…}}`
  shape, about 40 KB. `db.collection("orgs")` reads all 16 and the index. After a piece is saved, its new sha is noted in
  `orgs-ix` (`docs["orgs-ix/s<nn>"] = {sha, at, by}`), which is read every 2 minutes like any file people edit; a copy
  that sees a piece's noted sha change reads that piece again (`ixChanged`). The pieces themselves are re-read every
  30 minutes as a backstop. Every job that reads company records uses `org_docs()` from `scripts/m360_orgs.py`
  (Deals Quoted to Prospects, Boot Camp Codes, `tools/data-inventory-count.py`); Morning Refresh and the Reading Copy
  run the page itself, so they read the pieces through it. No other system reads `orgs` (Connections Map, Dec 8, 2026).
  `data/orgs.json` is no longer saved and stays as it was when the pieces were made (`data/orgs-split.json` keeps when,
  and a fingerprint of each record then); the nightly job copies into the pieces any record a copy of Member 360 opened
  before the switch still changed in it, unless the piece's copy has changed since (the pieces win). To add another
  collection, add it to `SHARD` and give its readers the same treatment.
- **Forwarded emails by day (CN-416).** The 360 Mailbox flow still adds each email to `data/mailin` (the flow is
  unchanged). Each night the job moves every email that is logged or set aside and was received more than 2 days ago,
  whole, into `data/mailin-YYYY-MM-DD.json` (the UTC day received), listed in `data/mailin-days.json`
  (`docs["mailin-days/main"].days["YYYY-MM-DD"] = {n, at}`). Never moved: emails that need a company or are still
  waiting, a prospect made from an email that nobody has marked Looks Right, and an email whose text hasn't gone to
  `mailarch` yet (below) unless it is over 7 days old. So mailin holds about two days (about 200 KB, from 618 KB).
  On the page `M360.live` is mailin as read, `M360.old` all the day files (`m360Days`, about 25 seconds after opening
  and every 3 hours; a day file is read again only when its `at` changes, and kept in the browser's storage), and
  `M360.docs` both, the inbox winning; `m360Thread` and `m360Prior` look at both. Bring Back and Looks Right on a moved
  email copy it back into mailin with the change, and the next night files it again. mailin's `savedAt` (System
  Health's 360@ Mailbox row) is left alone. The 1-day move of the text to `mailarch` (CN-374) works as before.

### Touchpoints in pieces (Dec 19, 2026, CN-658, approved by Jonna)

`data/touchpoints.json` reached 706 KB (722,803 bytes), over the 700 KB early-warning line and growing about 9 KB a day, so the
Daily Health Check's Storage row went red. The touchpoints now use the same door as the company records: `SHARD = {orgs:16,
touchpoints:8}`, so `touchpoints/<id>` is filed in `touchpoints-s00` … `touchpoints-s07` (FNV-1a of the id mod 8, about 90 KB each),
with the index `touchpoints-ix` (`docs["touchpoints-ix/s<nn>"] = {sha, at, by}`), read like `orgs-ix`. Both lists, `CORE` (prefetch)
and `HL_FILES` (System Health's Storage measure), name the pieces and the index. `data/touchpoints.json` stays as it was
(`data/touchpoints-split.json` keeps when and a fingerprint of each record); the nightly Mail-in by Day and Company Pieces job runs
`scripts/m360_orgs_split.py --coll touchpoints` to copy into the pieces anything an out-of-date copy still changed in the old file
(the pieces win). `scripts/m360_orgs.py` has `piece(key, coll)` and `coll_docs(data_dir, coll)`; `tools/data-inventory-count.py` reads
the pieces, the reading copy runs the page itself, and the health check treats `orgs.json` and `touchpoints.json` as no longer saved
once their `-s00` piece exists. Nothing people see or do changes. A check in `checks/browser.js` (smaller saves) saves a touchpoint to
its piece and notes it in `touchpoints-ix`. To shard another collection, add it to `SHARD`, `PIECES`, `CORE` and `HL_FILES`.

## Forwarded Email Files Kept Small (Nov 21, 2026)

The relay saves and reads back a file of about 1 MB at most. The whole text of a logged 360@ email goes in `mailfull-YYYY-MM-DD` (one file a day since Dec 6, 2026, CN-269: the first week of December reached 73% of the limit in four days; older emails stay in their weekly `mailfull-YYYY-MM-wN` or monthly `mailfull-YYYY-MM` file and `m360ShowFull` looks in all three). `data/mailin` (written by the 360 Mailbox flow) keeps every forwarded email; once a logged or skipped email is one day old (by `received`; two days until Dec 7, 2026, CN-374, when December's busy first week took mailin to 751 KB, past the 70% line; a week until Dec 5, 2026, when a burst of renewal replies took mailin to 77% of the limit), `m360Archive` copies its `m.body` to `mailarch-YYYY-MM-wN` and then clears it from mailin, marking the email `arch` with that file name. It runs at most once a day per person, 30 seconds after `m360Run`, up to 150 emails a run, and re-reads mailin before saving so nothing the flow just added is lost. `m360ShowMail` and `m360ShowFull` load the text back with `m360ArchBody`. Emails that still need a company are never archived. The mailin stubs still grow by about 4 KB a day, so check the file size every few months.


The relay refuses a single save that takes too much out of a file at once (a safety rule), so `m360Archive` clears two emails a save with a short pause, re-reading mailin each time, and stops for the day if a save is still refused after three tries. It also marks its daily run before starting, so a refusal never repeats all day (Jonna chose this over changing the relay, Nov 21, 2026). Archive copies are saved under `m360ArchId(id)` because mailin ids contain a slash.


## New Members Report by Join Date (Nov 21, 2026)

Jonna: the New Members page should be the new members for the month she picks, not the deals the team logged ("committed"). `nmRows(useFilters, month)` builds one row per new member from `memberJoins()` for the month in `dl-month` (or the twelve months through this one when none is picked, `nmBack()`). A join with a New Member deal within 120 days (`nmDeal`) uses the deal: price, terms, term dates, `dealPaid`, `by` and its AP status. A join with no deal gets its amount from the Financial System (`nmPay`: membership or Square payments near the join date; for IIF lenders every IIF payment that calendar year), or the level's price (`listPrice`, or `iifMin()` for IIF) when nothing has come in, and AP status "No AP Needed". `renderDeals`, the tiles, the headline, `m3dDress` (Dollars by Level, Paid in the Financial System) and `paidNotReported` all read `nmRows`, and `dealsShown()` is now the deals among those rows, so Download for AP and Mark Shown as Sent to AP still only touch deals. `m3jDress` keeps the month chart but no longer draws the separate Joined In list.

- A later payment inside the term (Dec 15, 2026, American Federal Mortgage, Amy): a wrapper on `nmPay` (before `nmLevel`) runs only when nothing was paid near the join date. It takes the Aptify term running on the join date and counts a membership or Square item whose service start (or date, with none) falls inside that term, then MISMO Money's Square specials (`SQF.members`, by `companyId`, line start inside the term). A $500 TMC special paid through Square on Nov 2 for a term Aptify starts Jan 1 is then paid, here and on the Membership Desk (`deskNew`).

## IIF Invoice Copies (Nov 22, 2026)

From the FY27 cycle, MERS emails each lender its IIF invoice (about 3,500 on Jan 27, 2027) and copies invfee@. MBA IT
spreads the copies over five shared mailboxes (iifcopies1@ to iifcopies5@) so none bounce. Member 360 owns the
intake; nothing else hooks into Member 360. **Only the index comes in, never a PDF, and nothing is sent.**

How the copies get here (the contract is in the Connections Map):

1. Flow **Member 360 - IIF Invoice Copies** (one copy per mailbox, on Jonna's license; concurrency 1) saves each PDF
   to the Q Drive folder "IIF FY27 Invoices" and adds one row per PDF to the table **Copies** in its own mailbox's
   workbook, `fy27-index-1.xlsx` to `fy27-index-5.xlsx` in the OneDrive folder "IIF FY27 Invoice Index" (one workbook per
   mailbox, so the five flows never write to the same file). Columns, read by name (add, never rename): Received, Mailbox,
   To, Subject, Body, Invoice Number, Amount, PDF Name, PDF Link, Message ID. Received, To and PDF Link are required.
   Invoice Number and Amount may be left blank: Member 360 reads them from Subject and Body.
2. Flow **Member 360 - IIF Invoice Index to GitHub** (every 30 minutes, on its own GitHub key, member-360-data only)
   saves each workbook changed since its last run to `member-360-data/data/iif-invoices/<same name>` (a few
   saves an hour, not one per email, so GitHub's limits are never hit).
3. GitHub job **IIF Invoice Copies** (`iif-invoices.yml`, `scripts/m360_iif_invoices.py`) reads every workbook in
   `data/iif-invoices/` and writes `data/iifinv.json` (doc `iifinv/main`: parts, rows, updatedAt, files, mailboxes,
   problems) and `data/iifinv-p0.json`, `-p1` and so on (`{rows:[{id, r, mb, to, s, b, inv, amt, fn, url, mid}]}`,
   under 600 KB each). A workbook without the required columns fails the run (GitHub emails Jonna).
4. Member 360 reads `iifinv/main` and its parts (straight through the relay, read only).

In Member 360 (`IIV`, `iiv…` functions in the page):

- **Expected** comes from the Aptify pull: every Innovation Investment Fee order (Quotation or Regular, not
  cancelled) in the Orders sheet, kept in `aptify/iifq` (`q: {orderId: [companyId, amount, orderDate, Q|R, name]}`)
  and replaced with each pull. The cycle is the order date's year.
- **Invoice number (confirmed Nov 22, 2026):** the email body says "Innovation Investment Fee (IIF) invoice #" and a
  7-digit number, which is the Aptify order ID of the lender's IIF quotation. Checked: 6208839 (Erin's sample) is PHH
  Mortgage's FY26 IIF quotation in the Aptify pull; 34 of the 35 FY26 invoice PDFs on the Q Drive
  (MISMO/Active Documents/Innovation Investment Fee/2026) that show "Invoice No" are IIF orders in the pull (the 35th
  is a 2025 order); and 97 of 98 FY26 IIF payments in MISMO Money carry an IIF order number in the pull (the 98th was
  paid after that pull). The PDF reads "Invoice No : 6208839 … Current Invoice Amount" and also shows the 7-digit MERS
  ORG ID, so a bare 7-digit number is only trusted when it is one of the quotations (`IIV_PARSE`).
- **Matching:** invoice number first; then the To address to a contact here to one company and that company's
  quotation for the year; then the PDF's name (an Aptify company ID, then the lender's exact name; last cycle's were
  "<Lender> 2026 MISMO IIF Invoice" and "<Lender> - 2026 IIF Invoice - <company ID>"). Run against last cycle's 3,376
  IIF orders: invoice number 3,376 of 3,376; with the number removed, email 3,041 right and none wrong.
- **Test copies:** a workbook with "test" in its name (for example `fy27-test-index.xlsx` for IT's end-to-end test)
  marks its rows `t: 1`, and so does every copy received before `IIV_LIVE` (2027-01-26), since IT's end-to-end test
  (by Jan 8, 2027) runs through the real mailboxes. They stay out of the counts and payment matching unless Show Test
  Copies is selected. Move `IIV_LIVE` only if MERS's send date moves.
- **Payments:** matched invoice numbers feed payment matching (`iivOrgOf`, used by `mmMatcher` and
  `payerResolved`), so a payment against the invoice is credited to the lender and the IIF benefits apply.
- **Bounce reports:** Upload Bounce Report on the IIF Cycle page reads IT's export (CSV or Excel; placeholder
  columns: Recipient/To/Email, Subject, Status, Date; only failed rows). Bounces are kept in `iifinvx/main`
  (`b`, never deleted, and `ups`, the last 50 uploads) and matched by invoice number, then the copy sent to that
  address, then the address's company.
- **On the IIF Cycle page:** the FY27 Invoice Copies panel (tiles Expected, Received, Missing, Bounced, Not Matched;
  each lender with its status, invoice, amount, received date, mailbox and a link to the PDF, or Copy Q Drive Path
  when the link isn't a web address; Download This List). On This Year it shows the newest cycle from FY27 on once
  its quotations or copies arrive (`IIV_FROM`).

## Membership Applications (Nov 22, 2026)

The chain, end to end (an application is never lost: it is saved before anything else runs):

1. resources.mismo.org/member-360/apply/ posts to the flow **MISMO Membership Application - Submission**.
2. The flow saves it to `data/applications.json` (one doc per reference; a resubmit replaces it, never duplicates), then the logo to `data/logos/<id>.<ext>`, reads `data/quotes.json` for a dues deal, sends the branded email to membership@ (copied: Amy, Kelly, Jonna, Vanessa), then answers the page. Read quotes, Deal rows and Build the rows run even if the step before failed, so the logo or the deal lookup can never stop the email. Lesson (Nov 20 to 22): `createArray()` with no arguments is invalid in Power Automate and failed every application; use `json('[]')`.
3. GitHub job **Membership Application PDFs** (`member-360-data`, `application-pdfs.yml`, `scripts/m360_application_pdfs.py`) writes `data/application-pdfs/<id>.pdf` (with the logo) and `index.json` on each application or logo save. A run that loses the race to the other save resets to the newest main and makes the PDFs again.
4. Member 360 (`m360AppRun`) matches the application to a company (never by MISMO's or MBA's domains) or adds a new prospect (`appNewProspect`: last 60 days, only when nothing could be the company), sets 7 - Application Submitted, brings over the website and logo. `appPdfOpen` opens the PDF.
5. The Membership Desk's To Do is written by Member 360 (`deskSync`) whenever someone has Member 360 open; the set-up shows Open the Application (PDF) (`deskAppPdf`). The email to membership@ is the immediate notice.

**Cloudflare check and form pass (CN-174, approved by Jonna, Dec 4, 2026).** The Review step shows a Cloudflare Turnstile widget (site key `TS_SITEKEY`, works only on resources.mismo.org; `api.js?render=explicit` in `<head>`, rendered by `tsRender` when the Review step opens). On Submit, `getPass` POSTs `RELAY_URL + '/forms/forms/pass'` (the save relay, as in assets/session.js) with header `X-Turnstile-Token` and body `{"form":"membership-application"}`, and the pass goes in the application JSON as `relayPass`; the flow's first step asks the relay whether it is good (CN-175). A 404 means passes aren't on yet, so the application goes without one. CHECK_NEEDED, CHECK_FAILED, CHECK_UNAVAILABLE and RATE_LIMITED show in plain words (`PASS_MSG`), nothing is sent, and the widget is reset (`tsReset`) after any failed send, since a pass and a check work once. The `levels` lookup on opening carries no pass: if the flow ever demands one for it, the page falls back to its built-in levels. The page has no Content-Security-Policy; if one is added it must allow challenges.cloudflare.com in script-src and frame-src.

To take a test application out of Member 360 and the Desk, set `test: true` and `withdrawn: true` on it in `data/applications.json`; the record and its PDF stay.

**Complimentary memberships:** `comp: {why, years, by, at}` on the record's overrides (Complimentary Membership in Stage, owner and outreach settings). `curStatus` returns FREE for those years, so `memKind` is Free everywhere; `nmRows` shows them as Complimentary, $0; the Desk says Complimentary: no invoice. Older free members carry FREE from the Smartsheet tracker.

Later on Nov 22, 2026:

- Applicant email: the flow's Compose **Applicant email** builds it from the application. **Email the applicant** sends it after Response (Jonna's Outlook connection, Reply To membership@). It runs only when Response succeeded, so a resubmit never re-emails the applicant. **Is this an applicant email resend** (right after the Compose): a POST of a saved application with `action: "applicant-email"` sends only that email, answers and stops. That's how one applicant gets it again.
- Failure alert: **Did the submission have a problem** runs after Email the applicant on any status. If Save the application or the membership@ email (Send an email (V2)) didn't succeed, **Alert Jonna** emails Jonna only, with a link to the run.
- Desk copy: the last step of `application-pdfs.yml` copies `data/applications.json` (tests removed with jq) and their PDFs to `membership-desk-data` with the secret DESK_DATA_KEY (Jonna's fine-grained key, Contents read and write on that repo only, expires Nov 23, 2027). With no secret it skips with a warning.
- Old Smartsheet form entries: docs with `oldForm: true` (ids `OLD-...`) are counted on Home's New Applications tile (M360_OLDAPPS) and nowhere else. m360Apps leaves them out of M360_APPS, the PDF script skips them, and the Desk skips them.
- Late joiners: a full-price new membership that starts in October or later ends on Dec 31 of the next year, lender or not. dealDefaults applies it unless the terms are Dues Deal. deskSetupFor applies it when the item has no end date yet, unless it is a Square special or its price is below the level's list price (listPrice). The Desk's own application set-ups do the same (website applications are always list price).
- Forecast to the desk (Dec 14, 2026, VeriQual): a wrapper on `deskTodos` (after the set-up dates are worked out) gives an application's set-up the matched prospect's `pipe.forecast` as its `price` when there is one, keeps the list price in `listPrice`, and adds "Quoted $X by <owner> (list price $Y)" to `special` (`deskForecastFor`). Dates are left as the application set them. Page Checks covers it.

## Company IDs and Sales Stages Filled In on Their Own (Dec 14, 2026)

Jonna (from Amy): Western Alliance Bank and Richey May paid but didn't show right on New Members because their records had no Aptify Company ID, and Richey May stayed at 7 - Application Submitted after it paid. The code is the block headed "Company IDs and sales stages Member 360 fills in on its own" in `test/index.html`.

- `autoFixRun()` runs 8 seconds after `renderHome` (a wrapper, like the desk sync) and every 6 minutes, at most once every 5 minutes, only when `autoFixReady()` (Aptify, the Financial System and the records have loaded). It works out both plans, waits 20 seconds, works them out again and saves only what both passes agree on. Someone who can't save (the test copy, view-only) gets the Issues Log list and no saves.
- Company IDs: `cidPlan()` looks at every record with no real Company ID (`cidReal`), not merged. Candidate IDs come from the Financial System order on the record's payments (`fsItems`, `MMF.orders[order].companyId`), `ov.aptQuote.cid`, `aptQuoteFor(o)`, the Company ID typed on the Membership Desk at Mark Set Up (`DESK_DONE`, same name), Financial System orders under the same name, and Aptify companies with the same name (`APT.companies`, names compared with `m360Key`). Exactly one candidate, not on any other record (merged ones included), not a subsidiary (`isSub`, or a Membership Desk set-up whose special says "Subsidiary of ...", like First Funding, which has no parent set here), and not fitting two records in the same pass: it is saved. Anything else goes in `AUTOFIX_UNCLEAR`, which feeds the Issues Log check `cid-unclear` (Missing Information, "Company IDs Member 360 Couldn't Fill In").
- Sales stage: `wonPlan()` takes the New Members rows (`nmRows(false,"")`, the last twelve months) that are paid or comped, whose record has a sales stage other than Closed Won and an Aptify term running on or after the join date. It sets `pstage` to Closed Won and `pipe.won` to the payment date (the join date when comped) unless a Won Date is already there. It doesn't call `autoCommit`, so no AP commitment is added.
- Activity: saves go through `saveOvAuto(k,patch,label,detail)`, which queues a note in `ACTV.autoFor[k]`. `actNote` takes it for that record's next `orgs` write, skips the 10-minute and 30-a-minute limits, and logs the entry as `auto` and `autoFix`, by "Member 360 (automatic)". `actKeep` hides automatic entries except `autoFix` ones. Don't put an `auto` field on a record's overrides: `o.auto` means a record Member 360 added.
- Wording: the "8 - Paid" stage is gone from `PSTAGES` (no record used it). Closed Won now follows Payment in Process, and the record's sales bar and Home's pipeline chart end in Closed Won. `PCLOSED` still lists 8 - Paid, harmlessly. Page Checks cover the order and the four rules (never at Closed Won already, never a new Won Date over one someone set, never an ID already on another record, never a subsidiary).
- No emails go out from either.
