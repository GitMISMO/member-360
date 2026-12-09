# Member 360 Data Inventory

What personal data Member 360 holds, where, and what MISMO's retention rule would clear. Written Dec 6, 2026 for
Change Notice CN-224 (To Rock Solid item m360-inventory), following `DATA-RETENTION.md` in GitMISMO/mismo-connections:
details are cleared after **5 years without activity**, or **2 years** for someone known only from an email list.
**Writing this changed no data and cleared nothing.** Counts only: this repository is public, so no names or addresses.

## Where It Is

All of it is in the private repository **GitMISMO/member-360-data** (read and written only through the save relay
with a MISMO sign-in). None is in this repository or the page.

| What | Personal details | Files (in `member-360-data`) |
| --- | --- | --- |
| Company contacts (the member list) | name, title, email, phone, roles | `data/orgsdata--<ver>-<n>.json`; staff edits in `data/orgs-s00.json` … `orgs-s15.json` (16 pieces since Dec 8, 2026, CN-417; `data/orgs.json` is the old single file, kept as it was), `data/trkpatch.json` |
| Copies for other systems | name, title, email | `data/peoplelist*.json` (Team HQ), Membership Desk's `people` (written to the desk's own data) |
| Aptify copies (weekly, from MBA's Aptify) | name, title, email, roles, Sole memberships, AMSP/CMSP certifications, new IIF contacts, quotes | `data/aptify-main.json`, `aptify-roles.json`, `aptify-iifnew.json`, `aptify-quotes.json`, `engage-cfill.json`, and every workbook in `data/aptify-pull/*.xlsx` (All Contacts, about 111,000 rows each) |
| Events and workgroups | name, company, dates | `data/regs-b*.json` (summit registrations), `meetings-o*.json` (workgroup attendance), `speakers-main.json`, `leaders-main.json` |
| Downloads and sign-ups | name, email, company, title, date | `data/engage-licdl*.json` (license downloads), `engage-hldl*.json` (MISMO Connect library; the pre-split copies `engage-hldl-0/-1` and `engage-licdl-0/-1` are kept unchanged in `archive/engage-old/`, CN-371), `engage-hllog-0.json` (MISMO Connect sign-ups), `engage-webreg.json` (webinar registrants) |
| Work with members | names and emails in notes and summaries | `data/touchpoints.json`, `prospects.json`, `deals.json`, `issues.json`, `champions.json` |
| Champion Boot Camp code requests (CN-390, Dec 8, 2026) | requester's name, work email, Boot Camp date; the company matched | `data/bccode.json` (the log, kept), `data/bccode-in/*.json` (each request until the Boot Camp Codes job logs it, then deleted); the code itself is in `data/bccodeset.json` (not personal) |
| Applications | applicant's name, email, phone, address | `data/applications.json`, `data/application-pdfs/*.pdf` |
| Email | senders, recipients, text | `data/mailin.json` (the last two days), `mailin-YYYY-MM-DD.json` and `mailin-days.json` (older forwarded emails by day, since Dec 8, 2026, CN-416), `mailarch-*.json`, `mailfull-*.json` (forwarded emails; one file a day since Dec 6, 2026), `outbox*.json` (emails sent) |
| Staff | MISMO staff names and emails (who did what) | `data/actlog-*.json`, `settings.json`, `templates.json`, and "by" on every record |
| Money (not covered by the rule) | payer company and name | `data/mismo-money-paid*.json`, `mismo-money-square.json` (written by MISMO Money) |
| Membership Desk counts and to-dos | names of new Sole members | `desk/*.json` |
| Reading copy | names and titles only (no emails, phones or addresses) | `reading-copy/*.csv`, rebuilt each morning from the files above |

## What Counts as Activity Here

A person's own dated record: a summit or webinar registration, a workgroup meeting, a session they spoke at, a library
or license download, a MISMO Connect sign-up, a certification, a membership application, a Sole membership term, a
current Aptify role (Voting Rep, Billing and so on), a touchpoint with them, an email to or from them (forwarded into
Member 360), or a staff edit of their contact. A contact on a company record also counts the company's activity: a
paid membership year, an IIF payment, an order or a staff note. An email Member 360 sent them doesn't count.

## How Long It Keeps It Today

Everything, with no end date. Nothing in Member 360 clears personal details today; removed contacts are set aside
("archive, never delete"), and GitHub keeps every earlier version of every file. The Aptify workbooks are kept one per
weekday since Nov 8, 2026. Forwarded emails move to the weekly archive after two days and stay there.

## What the Rule Would Clear Now (Dec 6, 2026)

Counted with `tools/data-inventory-count.py` in member-360-data (read only; prints counts, never names). One person is
one email address; someone held only by name is matched to an email by name at the same company, or else counted by
name and company. MISMO staff are left out.

| | People |
| --- | --- |
| People Member 360 holds | 18,840 (15,460 with an email; 3,380 held by name only) |
| **5 years without activity: would be cleared** | **191**, all held by name only: 173 in summit registrations, 12 in workgroup attendance, 7 in Sole memberships, 1 speaker; last activity 2018 (1), 2019 (1), 2020 (19), 2021 (170) |
| No activity date known (not counted as cleared) | 2,276: 2,268 contacts on company records with no dated activity, and 8 others (Aptify copies, a speaker list, a sent email) |
| **2 years, email-only contacts: would be cleared** | **0**: Member 360 holds no email sign-up lists (MISMO Matters and Mailchimp are not here) |

Most of Member 360's history starts in 2022 (registrations, downloads, workgroup meetings), so few people are past
5 years yet; the count grows each year.

## For Jonna, Before Any Clean-Up (not decided here)

1. **No date known:** 2,276 people have no dated activity in Member 360 (mostly contacts imported from the
   Membership Tracker on companies that never paid). Should they be cleared, kept until a date is known, or checked
   against Aptify first?
2. **Aptify copies:** the rule leaves Aptify itself to MBA, but Member 360 keeps its own copies (the weekly workbooks
   and the files built from them). Should those copies follow the rule here, or follow Aptify?
3. Clearing would also need the GitHub history trimmed (see `DATA-RETENTION.md`).
