# Member 360 Changelog

One line per change people would notice. Newest first.

## How changes go live

- Every change goes to the test copy first: https://resources.mismo.org/member-360/test/ (`test/index.html`). The test copy reads the real data but saves nothing and sends no email.
- Page Checks runs on every save. Jonna makes the test copy live with Actions > Publish a Version, which runs the same checks first, keeps every version in `releases/` and can roll back to any of them. Nobody uploads `index.html` by hand. Full guide: DEVELOPING.md.

## 2026-12-29

- Forwarded emails: a teammate's status update with a line per company (Kelly's renewal status notes) is logged line by line, each line on its company. A reply only follows its thread when it shares an outside person with it, and a contact anywhere in an email, the forwarded part included, places it on that company.
- Forwarded emails: Member 360's own notices copied to 360@ are set aside, a reply goes to every company its thread was already logged on, and an email with people from two to four companies on it is logged on each (19 were waiting for a pick, Jonna, Dec 29, 2026).

## 2026-12-28

- System Health: Membership Desk To-Dos no longer shows late just because the list hasn't changed or a weekend passed.

## 2026-12-27

- Help brought up to date (Map Check, CN-726): MyMISMO touchpoints are on (no longer waiting on the save relay), the Membership Desk gets case numbers from the weekday Aptify email on its own, and Aptify wording no longer says weekly. Wording only.

## 2026-12-18

- Settings: Champion Boot Camp Codes is now Complimentary Boot Camp Codes, and its words, the request status (No Member Match) and Help say every member company can ask (Corporate 1 a year; Champions 3, 5 or 10), not only Champions (CN-629). Wording only.

## 2026-12-17

- Logos: a company can have more than one logo. The Logo, Website and Payments card shows every saved logo with its own Download and a Make Main button, and several files can be added at once; the Main logo (newest by default) is the only one other systems read, in the same shape as before (CN-626)

## 2026-12-15

- New Members and the Membership Desk: a new member is paid when a membership or Square payment for a period inside its Aptify membership comes in, even months after the term starts (American Federal Mortgage's $500 TMC special, Amy, Dec 15, 2026).

## 2026-12-14

- Membership Desk: when an application comes in from a prospect with a Forecast Amount, the desk set-up uses that amount as the price instead of the list price, and says who quoted it (VeriQual, Jonna, Dec 14, 2026).
- A record with no Aptify Company ID gets one on its own when a payment, an Aptify order or the Membership Desk set-up points to it, or exactly one Aptify company has the same name, and no other record has it. Anything not clear-cut goes on the Issues Log under Company IDs Member 360 Couldn't Fill In (Western Alliance Bank and Richey May, Amy and Jonna, Dec 14, 2026).
- A company in the sales pipeline whose new membership is in Aptify and paid (or comped) moves to Closed Won on its own, with the payment date (or join date) as the Won Date. A Won Date someone set is kept. Both show in Activity as Member 360 (automatic); no emails go out.
- The sales bar on a prospect ends in Closed Won instead of Paid, matching the Sales Stage list. The unused 8 - Paid stage is gone.

## 2026-12-11

- Renewals: a member free only this year is a paid renewal and counts in Up for Renewal (LucidTrust, Kastle). Free Members now lists only members comped for next year as well, set up again with no invoice (Amy and Jonna, Dec 11, 2026).

## 2026-12-10

- Renewals (CN-455): the Lost, Renewed and Payment in Process choices in the stage filter now list every organization at that stage, free members included, so they match Where the Renewal Season Stands (By Stage). The Lost, Renewed and Payment in Process tiles and Home's Lost count say how many free members are on top (for example 6 + 2 free). Up for Renewal and the renewal percentage still count paid memberships only. Other stage choices checked: they already matched By Stage.

## 2026-12-09

- Forwarded emails (Read and Pick): matches are weighed instead of listing every company that shares a domain. A contact's exact address counts most (the sender's more than a recipient's), then the company's website domain, then how many of its contacts use the domain. When one company has twice the weight of the next it is logged there by itself (three Chase contacts go to Chase Home Lending, not JP Morgan; an ice.com sender writing to Wings Financial goes to ICE). A teammate's forward whose note says "new prospect for <company>" makes that prospect from the contacts at its domain when Member 360 doesn't have it (Integra). Emails still waiting to be picked are read once more with these rules (Jonna and Amy, Dec 9, 2026).
- Contacts: Board Member is a new contact role (Amy, Dec 9, 2026). Like VIP and Senior Advisor it is MISMO's own: it stays in Member 360 and never goes to Aptify or the Membership Desk.

## 2026-12-08

- Smaller saves (CN-416, CN-417, approved by Jonna): the company records are saved in 16 small pieces (`orgs-s00` … `orgs-s15`, with the index `orgs-ix`), so changing one company rewrites about 40 KB instead of the whole 600 KB list; and forwarded 360@ emails that are logged or set aside and over two days old move each night into a file per day (`mailin-YYYY-MM-DD`), so the 360@ inbox file stays small. Nothing looks different and nothing is deleted.
- Champion Boot Camp codes (CN-388, CN-390; approved by Jonna Dec 8, 2026; the website pop-up is live Dec 9, 2026): people at a Champion member ask for the complimentary Boot Camp code from the pop-up on www.mismo.org/events/boot-camp, and Member 360 emails it to them from info@mismo.org and tells the company's Primary and Alternate contacts the count. New in Settings › Champion Boot Camp Codes: the code (Admin and Staff only), "Send As on info@mismo.org is set up" (emails are held until it's ticked) and the list of requests. Each code shows on the company's record under Benefits and counts as a Boot Camp seat until that person shows in a Boot Camp list. The champions list now also carries each company's record key and Aptify ID.

## 2026-12-07

- People with Member 360 but not Team HQ, the Sponsorship Portal or the Membership Desk now see Team HQ Industry Events, the Sponsorship section, Square Specials and Membership Desk To-Dos: Member 360 reads each system's copy for it through read-only keys (team-hq-member-360, sponsorship-member-360, desk-member-360), and the old reads until those copies are there. A part this sign-in can't read is quietly "Not available" and is not a problem on System Health or in the health report (CN-379, approved by Jonna Dec 7, 2026).
- Forwarded 360@ emails: the text of a logged or Not needed email now moves out of data/mailin into the weekly mailarch archive after 1 day instead of 2 (nothing deleted; it opens the same way). A one-time move tonight took mailin from 751 KB to under 700 KB (CN-374, approved by Jonna Dec 7, 2026).
- Data housekeeping only, nothing on the page changes: data/own-index no longer lists engage/hldl-0, -1 and engage/licdl-0, -1 (archived in CN-371). Saved the way the page saves the index (read with its version, drop the four entries, save, retry on a conflict). The download history still opens from engage/hldl and engage/licdl and their parts: 19,534 MISMO Connect and 16,657 license rows (CN-373).
- Data housekeeping only, nothing on the page changes: the four download history files from before the split into parts (data/engage-hldl-0, -1 and engage-licdl-0, -1, each over the save relay's 1 MB limit, unchanged since Oct 26, 2026) moved, unchanged, to archive/engage-old/ in member-360-data. The page reads only engage/hldl and engage/licdl and their parts (CN-371).
- Membership Benefits shows nothing for a company that isn't a member: a former member (Deloitte, ended Dec 31, 2025) or a prospect reads "Not a member now (or yet), so no member benefits." A current member keeps its level's benefits through the next Summit before it renews (Kelly, Dec 7, 2026).
- Tell Someone has MISMO Membership (membership@mismo.org); @Membership or @MISMO Membership in the summary picks it too. Their email's button opens the company's Look Up on the Membership Desk instead of Member 360, which the membership team can't open (Kelly, Dec 7, 2026).
- The Membership Desk's company list (data/people) now carries, for members, former members and applicants, the read-only facts for the Desk's Look Up: level, member type, status in Aptify, membership dates, the renewal, an application's stage and the member benefits as Membership Benefits shows them. No notes, pipeline, forecast or owner go to the Desk (Jonna, Dec 7, 2026).
- Membership application (apply/): a quick Cloudflare check (Turnstile) sits above Submit Application. On Submit the page gets a one-time form pass from the save relay and sends it to the flow as relayPass; until passes are switched on (CN-175) the relay answers 404 and the application goes without one, as before. Plain-words messages when the check is needed, failed or unavailable; the check resets after any failed send (CN-174).

## 2026-12-06

- MISMO Connect library downloads: a month too big for one file now comes in parts, and Member 360 reads every part and joins them (falling back to the whole month file when the list has no parts), so big months like November 2026 keep loading (CN-334, CN-316).
- Certified Professionals (CMSPs and AMSPs) on each record now come from the CMS, which has kept them since Oct 27, 2026, instead of the uploaded AMSP and CMSP register; System Health has a CMS CMSPs and AMSPs row (CN-310, cms-amsp-register).
- Errors on someone's screen are noted on System Health as Page Errors, Last 7 Days, and go into the morning health report the Failure Watcher reads (CN-310, m360-errs).
- Storage watch (CN-269): every data file Member 360 still saves is checked each morning against 700 KB (716,800 bytes, 70% of the save relay's 1 MB). One over the line shows red on System Health and fails the daily check so the Failure Watcher sees it; System Health's own Storage row uses the same line. The full text of logged emails is now kept in one file a day (it was one a week), so a busy week can't fill a file; older emails are still found.
- The Outreach Planner's week no longer fades past days: their dates and Drop a Card Here were too faint to read on a weekday (found by running the browser checks with the clock set to Dec 31, CN-269).
- The browser checks can run with the page's clock set to any date (CLOCK=…), and pass at a month-end and on Dec 31 (CN-269).

- IIF lenders on the Membership Desk now come with the level their payments reach this cycle (Corporate from $1,000, Associate from $10,000, Executive from $20,000, Chair from $55,000; a partial payment counts at the level it reaches) instead of always Corporate, and with the number of their matching membership quotation from Aptify, plus a note when that quotation is at a different level. Help › The New IIF Members Email says who turns them on.
- Accessibility: the list tabs on Targeted Lists, its year, New Members and Credit Unions choices, the two number boxes in Settings › Shared Rules and the stage steps on a record now have names screen readers read; past key dates on IIF Cycle are no longer faded (they have a dashed border instead) so they stay readable; the IIF timeline dots are markers rather than buttons; the check boxes in Settings › Shared Rules have a little more room. The browser checks now scan every page for accessibility problems and fail if they find one (CN-224).
- DATA-INVENTORY.md lists the personal data Member 360 holds and how many people MISMO's 5-year rule would clear now (191, as counts only). Nothing was changed or cleared (CN-224).

## 2026-12-05

- Team HQ's people list is now saved only in pieces: the old single list is no longer written in the index, because Team HQ reads the pieces (CN-214).
- Team HQ's people list for Industry Events panels is now saved in pieces of at most 400 KB (peoplelist-0, peoplelist-1 … with peoplelist as the index), so it can grow without reaching the save relay's 1 MB and every company, contact and title is kept. The old single list is still written in the index until Team HQ reads the pieces (CN-205).
- The Aptify pull has come every weekday at 6 AM Eastern since Dec 1, 2026 (it was Mondays). The daily health check's Aptify Upload row now counts weekdays and warns after 2 weekdays without a load instead of 8 days, red after 5 instead of 14 (CN-185).
- Health alerts now go to the Failure Watcher, which emails Jonna only when she needs to approve something (CN-180). The daily health check writes data/health-report.json with what isn't fine on it and on System Health; neither emails Jonna any more. System Health looks the same, with Health Report to the Failure Watcher in place of Last Alert Email.

## 2026-12-04

- Renewed: Send a Thank You has a check box on each company and Select All. Send the Thank You goes only to the ones checked, Mark Not Needed takes the checked ones off the list (with Undo), and anything left unchecked stays for another time.
- The weekly New IIF Members email catches up if GitHub starts late: from Wednesday 3 PM Eastern the first try that finds it hasn't gone sends it, any day until the next Wednesday, still once a week. The retired Kelly's Tracker Upload check is gone from the daily check and its email.

## 2026-12-03

- Attendee lists log themselves. Forward the email with the attendee spreadsheet (Excel or CSV, names plus company or email) to 360@mismo.org: each company gets one Meeting touchpoint naming who attended, new people at the company's own domain become contacts, and companies not yet in Member 360 become prospects. MISMO and MBA staff are left out, and the same event and date is never logged twice. The 360 Mailbox flow now keeps spreadsheet attachments for this.
- Fewer forwarded emails to pick by hand: a membership level named in the email ("Chair Champion") picks between companies that share an address, replies follow their thread, earlier picks for the same outside person are remembered, staff-only emails are read for the company named, complimentary membership requests mark each company Comped for the year asked, and member-wide announcements are set aside.
- The Owner picker at the top of a record now changes the Relationship Owner. On records that also have Who to Remind it had been changing the reminder instead, so owners like Addy AI and Path Software would not change.
- The Owner picker at the top of a record now shows Amy, Brian and Kelly. Their names were white on a white list, so the choices looked blank and nobody could pick an owner there.
- A record's 2027 Dues line now follows the record's own 2027 stage, so it can no longer say "Marked paid in the membership records" when the record says Not Renewed Yet (Change Notice CN-158, fix from Vanessa, reported by Kelly Bradshaw). VantageScore Solutions now reads Not paid yet; no other record's Dues line changed.

## 2026-12-01

- Aptify data now arrives every weekday at 6 AM Eastern (it was Mondays), and a morning job loads it into Member 360 within minutes, then updates the website Champions list, MISMO Media’s new members list and the Member Directory, so nobody has to open Member 360 for them. Help › The Daily Aptify Pull.
- The You Were Mentioned email lists everyone who was tagged on the note, so each person can see who else was told.
- Email Flow check reads the sent list fresh before calling an email stuck (Change Notice CN-140, approved by Jonna). On Dec 1 System Health judged an old copy of the sent list and emailed Jonna about a batch that had gone out. The Email Flow row now reads the outbox and the sent list fresh at each check and flags only a batch still unsent more than 20 minutes after it was queued; if it can't read them it shows "Couldn't load" and sends no alert. Its last-send time shows in Mountain Time.
- MISMO Connect library downloads come in on their own every week (Change Notice CN-134, approved by Jonna; labelled CN-132 in the code). Member 360 reads Higher Logic's Library Entry Access History from MISMO Media's folder (written every Monday, back to Jan 1, 2025), counts Download actions only, and matches each person to their company by Aptify ID first, then company name. The record's MISMO Connect and Downloads section, the Activity Snapshot (downloads and most downloaded work products) and the MISMO Connect benefit line use it; the hand-uploaded library file counts only for dates before the report starts. The library CSV upload in Settings › MISMO Connect and Download Data is retired (it shows the date of the latest data), and System Health has a MISMO Connect Library Downloads row (late after 9 days).
- Regulators who ask for MISMO FRAME (shared by MISMO Media) show as contacts tagged Regulator, with the FRAME requested and sent dates, under their agency, an organization of type Regulator (not a member or prospect, no sales stage, not in Targeted Lists or the Membership Desk). Members and Prospects has a Regulator choice and Membership Stats a Regulators box. Nothing shows until MISMO Media shares the list (System Health: MISMO Media FRAME Regulators).

## 2026-11-30

- A comped membership (such as Urban Institute’s, a trade through 2027) is never listed under Payments to Track on the Membership Desk.
- Member 360 opens in about 7 seconds (it took 11 to 20). The opening card waits only for what Home and the first screens count, so the numbers are final when it opens; engagement, registrations, meetings and other tools’ lists finish loading just after. Requests to the relay go ten at a time, most important first, and this browser keeps a copy of the member records and reuses it while they haven’t changed. Help › How Member 360 Opens.
- The Membership Desk's people list is now saved in pieces of at most 400 KB (Change Notice CN-125, from CN-124, approved by Jonna), so it never reaches the save relay's 1 MB as Aptify data grows. Every company keeps every contact and title (the old trimming is gone), and System Health › Storage measures each piece.
- Background problems now show on System Health instead of pop-ups (Change Notice CN-120, approved by Jonna). Gone from the pages people work in: the "payments are N weekdays behind" banner in Settings and the amber "weekdays behind" note under Payments updated in the left menu; "waiting on Power Automate ... tell Jonna" and the flow's error text on email cards (now "going out shortly", "still waiting to go out" or "didn't go out"); "Couldn't read" / "doesn't have access" / "This list is late" notes in the Sponsorship, Certifications and Website Downloads sections; the "Aptify files loaded" pop-up when the weekly Aptify email loads by itself; and "the member database is full". Save messages are calmer and no longer name GitHub or the save relay. System Health (Jonna only) has a new Save Relay Hourly Limit line, and every Problem or Warning line now says what fixes it.

## 2026-11-29

- Saves wait out GitHub's hourly limit instead of failing (Change Notice CN-117, approved by Jonna): every MISMO app shares one GitHub account and 5,000 calls an hour. When GitHub says the limit is reached, Member 360 stops reading for 5 minutes (or until the reset time it gives), keeps your change on the page with a quiet line saying it will save shortly, and saves it then; it is never taken back. Member 360 also reads less: other people's changes every 2 minutes (was every minute; 3 when idle), the sent-email list and the 360 mailbox every 2 minutes (3 when idle; were every minute), the Aptify email check every 15 minutes (was 10), and nothing at all while the tab is hidden, with one catch-up read when you come back. A health check that meets the limit is not saved and sends no alert.

## 2026-11-28

- Touchpoints from MyMISMO, with their pictures (Change Notice CN-107, approved by Jonna): touchpoints staff log in MyMISMO at a summit now come into Member 360 on their own (when it opens and every 30 minutes) and are logged as real touchpoints on the company, matched by the person's email on a contact, then the company name. Each shows as from MyMISMO at the summit, logged by whoever met them, with the person, title, rating and note, and counts as Last Touch. A picture taken together shows as a small square on the touchpoint that opens full size in a panel on the right. Ones that don't match wait on Home in the tray of the person who logged them. A changed note updates it; one deleted in MyMISMO comes off the record. System Health has a MyMISMO Touchpoints row. Works once the save relay's Request 12 is live; until then nothing shows.
- Membership application on a phone (apply/): an app-style version on phone-size screens. A step header stays at the top (progress ring, step name, five tappable step segments, and a menu with every step plus Save a Copy and Resume), a Back and Continue bar stays at the bottom (Review Application, then a green Submit Application), steps slide in and can be swiped, membership levels are swipeable cards with the price up front and All Benefits, each contact shows All Set or what is left, fields bring up the right keyboard and never zoom, and confetti greets a finished application. Desktop is unchanged, and the same form sends the application.

## 2026-11-26

- Masthead matches the other MISMO tools (Change Notice CN-053, approved by Jonna): the navy bar, the logo box, the divider and the name are now exactly Certification Management's, so the MISMO logo sits in the same spot in every tool. The left menu, the record panel and sticky filters line up to the new 68px bar (55px on a phone). The older December hat is gone; the shared December hat replaces it.

## 2026-11-25

- The browser's Back button now works (Change Notice CN-033, approved by Jonna): Back goes to the last page you were on and closes an open panel or pop-up first, one at a time; Forward goes the other way. It never undoes a change, and the address bar doesn't change. A new browser check (`checks/browser.js`) tests it before every publish.
- Square Specials on System Health only changes when a Square payment or set-up does, so it no longer shows late (Change Notice CN-032, approved by Jonna): it is a gray feed with its last-updated time and never sends an alert; it still shows red if the Square list can't be read. MISMO Money Payments is still checked daily.
- Health checks now wait for all data to load (Change Notice CN-031, approved by Jonna): System Health's Check Now and the automatic check wait until company records, Aptify, MISMO Money and manual prospects have all loaded before judging the rules or the feeds, saving the result or sending an alert. A source that still hasn't loaded after 90 seconds shows as "Couldn't load", the rules that read it are left unjudged instead of failing, and that check is not saved and sends no alert. No rules, thresholds or email wording changed.
- Browser tab icon now matches mismo.org (Change Notice CN-030, approved by Jonna): every Member 360 page (the main page, the membership application, Member Setup and Schedule a Membership Engagement Meeting) shows the MISMO S mark from the shared copy at resources.mismo.org.

## 2026-11-24

- Team HQ's Industry Events can fill in who is on a panel from Member 360 (Change Notice CN-023, approved by Jonna): Member 360 keeps a people list (each contact's name, title and email, with their company and whether it is a member) that Team HQ reads with your own sign-in. Team HQ can't change anything in Member 360. Fix a person's details on their company's record here.
- The Activity Snapshot (and its PDF) now shows more of each company's engagement: work product downloads with the most downloaded work products, MISMO Connect users, workgroup leaders and their roles, CMS certifications (certified and in progress) and Sponsorship Portal sponsorships. It never shows sales stages, owners, notes, fees or invoices.
- Website work product downloads now come from MISMO Media's read-only copy for Member 360 (Change Notice CN-021, approved by Jonna) instead of MISMO Media's whole download file. Nothing changes on the record, except that someone whose sign-in can't read it sees a quiet "no access" line. System Health has a new MISMO Media Website Downloads row.
- The Smartsheet Membership Tracker upload is gone from Settings: the tracker is no longer used (Jonna). Everything earlier uploads added stays. Contacts and MISMO roles come from Aptify every week and from the Membership Desk.
- Contact updates from the desk can be for any company in Member 360 (members, prospects, IIF lenders, former members). A company the team types in that isn't here under any name is added as a new prospect with the person they added.
- MISMO contact roles from Aptify: the weekly Aptify report has a new MISMO Contact Roles sheet listing every MISMO Billing Contact (MBC), Voting Representative (MVR), Voting Alternate (MVA) and InvFee Rep. Each week Member 360 adds Billing, Voting Rep, Voting Alternate or IIF Rep to the matching contact, and adds the person as a contact if they aren't on the record yet. Roles are only ever added, and a contact someone changed by hand keeps the roles they set. Voting Rep, Voting Alternate and IIF Rep are new roles, also in Targeted Lists. Member 360 is where MISMO contact roles are kept, not the Smartsheet Membership Tracker.
- Contact updates from the Membership Desk: when the membership team sends a contact change from the desk's new Contact Updates page, Member 360 puts it on the company's record as soon as Member 360 is open, and every 5 minutes while it stays open. Someone who has left moves to Former Contacts. Member 360 sends the desk each member's and prospect's current contacts for the form, and tells it which updates are in.

## 2026-11-23

- Sponsorship and Certifications on each record (Change Notices CN-017 and CN-018, approved by Jonna): a company's Engagement tab now shows its Sponsorship Portal activity (an open sponsorship prospect, and every sponsorship with its status, invoice and payment) and its CMS certification activity (each application or certification with its stage, fee, payment and next step), read straight from those systems every 30 minutes. Member 360 only reads them. Someone without access to the Sponsorship Portal's or the CMS's data sees a quiet line instead. System Health has a row for each list. See Help, Sponsorship and Certifications on a Record.
- Contacts from Industry Events (live Nov 23, 2026; Change Notice CN-003, approved by Jonna): the people the team meets at industry events, kept on each event in Team HQ, now come into Member 360. A company Member 360 doesn't have yet becomes a prospect (source: Industry event); each person shows on the company's Activity as a note with the event, where and when, and whether to follow up. Member 360 only reads Team HQ, never changes it, and the notes never count as the team's Last Touch. System Health has a Team HQ Industry Events row. See Help, Contacts from Industry Events.
- 2027 Status (live Nov 23, 2026, so Strategic Growth can stop keeping the Membership Tracker): every organization now shows its status for the coming season in the Membership Tracker's own words: PAID - Renewed, PAID - New, PAID - 2026 New Member w 2027 Membership, 2 yr Membership Thru 2027 and Deals, Payment in Process - Renewal, Not Renewed Yet (Lender or Non-Lender), Comped, Subsidiary (Covered by Parent), LOST - and why, and Potential Member. It is worked out from Aptify, the Financial System and what the team already sets here, so nobody keeps it by hand. It is a column and a filter on Members and Prospects, a tag on each record, a filter in Targeted Lists and a column in the Excel download. Today it matches the Renewal Season exactly: 81 renewed, 8 paying now, 1 lost, 87 still to renew.
- Member Directory: each member's Lender or Industry on the website now follows Membership Stats. Paying members go by their Lender or Non-Lender kind; Free and Subsidiary members are listed as if they paid, from their own record (member type, then a Lender or IIF status or history). categories.json is now built from the same member list, so it no longer overrides members.json with Aptify company types. Today: 790 members, 539 Lender (536 + 3 Free) and 251 Industry (230 + 21 Free and Subsidiary).

## 2026-11-22

- Home: On Your Plate shows only the signed-in person's own follow-ups. A New Applications tile (this month, names, how many still to set up) replaces Outreach This Week, and Team Activity is off Home (it stays in Activity).
- Applications: each applicant gets a "We've received your application" email from Jonna's mailbox (replies go to membership@). Jonna, alone, gets an alert when an application doesn't save or the membership@ email doesn't send. The thank-you page now says the membership team sends the invoice to the Billing Contact.
- The Membership Desk gets its own copy of the applications and their PDFs, so a new application reaches its To Do without Member 360 open, and the team opens the PDF with Desk access only.
- New members: a full-price membership starting Oct 1 or later runs through Dec 31 of the next year, lender or not (deal defaults and Desk set-up dates). A deal (below list price, a dues deal or a Square special) keeps its own dates.
- Richey May and Vision VMC (old Smartsheet form, Nov 16 and 19) count on the New Applications tile; old-form entries get no prospect, Desk item or PDF.
- "Comped" instead of "Complimentary" on New Members, the membership journey and the Desk.
- IIF Cycle: the header line sits beside the intro, links to IIF Planning HQ and says invoices go out in late January; key dates fill their rows evenly; "Tomorrow" instead of "In 1 days".
- Membership applications: since Nov 20 every application failed after saving (the dues-deal lookup in the application flow broke), so membership@ got no email and the applicant was told it hadn't gone through. Fixed; a problem with the logo or the dues-deal lookup can no longer stop the membership email or the applicant's confirmation. Doss Docs' application was sent to membership@ again. Jonna and Vanessa are now copied on each application email.
- An application from a company Member 360 doesn't have yet is added as a prospect (source: Membership application) at 7 - Application Submitted. MISMO's and MBA's own domains never match an application to a company.
- Open the Application (PDF) on the company record (Logo, Website and Payments) and on the Membership Desk set-up: every application gets a PDF copy with its logo.
- New member set-ups no longer show an unpaid application's price as Amount Paid.
- Complimentary Membership on the record (Stage, owner and outreach settings): in kind, comped or subsidiary. It counts as Free, is never chased for payment, and shows as Complimentary on New Members and the Membership Desk. John Stoner and Thomas Sitzler marked Comped.
- Member 360 emails and the 360@ mailbox were down from Nov 20 (their GitHub key stopped working); the key was replaced Nov 22.
- IIF Invoice Copies: the invoice number is confirmed as the Aptify order ID of the lender's IIF quotation (from Erin's sample copies); the lender's email, then the company ID or name in the PDF's file name, are the fallbacks. Copies received before Jan 26, 2027 (IT's end-to-end test) count as test copies, kept out of the counts and payments.
- Elections HQ is now Leadership HQ: the one mention here, a style comment, is renamed. Nothing on the page changes; the elections-hq address stays.
- IIF Cycle: FY27 Invoice Copies. The invoice copies MERS sends to invfee@ (from Jan 27, 2027) are matched to each lender’s IIF quotation from the Aptify pull, by invoice number or by the lender’s email. The page shows what’s expected, received, missing, bounced and not matched, with a link to each Q Drive PDF, and Download This List. Upload Bounce Report takes IT’s export of failed messages. Matched invoices feed payment matching. Only the list comes in, never a PDF.
- Membership application (apply/): the header now matches the www.mismo.org Home page (no dark shading, no small blue label above the title) and the Log In link is gone from the top bar.

## 2026-11-21

- New Members: the whole page is now about who joined in the month you pick (it opens on this month). The table lists every new member by join date, not only deals logged here, with what each is worth, whether they've paid and an AP status (No AP Needed for members already in Aptify or set up through Square). Dollars by Level and Paid in the Financial System count the same members. The month list reads New Members in (not Committed in), All Months is now Last 12 Months, and the separate Joined In list is gone because the table shows them.

## 2026-11-09

- Forwarded emails: an email forwarded to 360@ no longer waits for the person who forwarded it to open Member 360. Anyone on the team who can make changes logs it when they open Member 360, still credited to whoever forwarded it. Home shows a Forwarded Emails tile, in place of Next Summit for people who can make changes, with the emails that need a company and a Pick button for each. Activity now says Waiting to be logged.

## 2026-11-08

- Reading copy for the president's Claude project: every morning the Member 360 Reading Copy job in member-360-data writes reading-copy/, plain CSV files with a README covering members, renewals, engagement and people, using this page's own code. It checks the files against Home and Membership Stats before saving and writes nothing if they differ. If a change renames a function it uses or changes what Home or Membership Stats say, run that job by hand after publishing. See DEVELOPING.md, Scheduled Jobs.
- Developer guide: DEVELOPING.md covers what Member 360 does and who uses it, where everything lives, how a change goes live, every scheduled job, every connection (matching the Connections Map), Jonna's rules and decisions, and what System Health watches. README points to it; Help stays the guide for the people who use the page.
- Publish a Version: changes go to the test copy, and Actions > Publish a Version makes them live only after Page Checks pass, saving every version in releases/ with one-run rollback. Page Checks now also fails if index.html is uploaded by hand or if the test copy couldn't be published.
- System Health opens from the menu every time (it sometimes only changed the page address).
- Issues Log: new automatic issue, Members with No Website (current member companies; individual Sole members left out), 109 at launch.
- The weekly Aptify pull is automatic: Reporting Services (report Member360_AptifyPull) emails one workbook every Monday at 6 AM to Jonna and 360@mba.org; the flow Member 360 - Aptify Weekly Pull saves it to member-360-data/data/aptify-pull/, the GitHub job Aptify Weekly Pull checks it (aptifypull/main), and Member 360 loads it by itself. First run Nov 8 (3,494 terms, 970 companies, 9,359 orders, contacts).
- The workbook now also carries new members' contacts (orders shipped in the last 45 days), so the InvFee Member Contacts export no longer has to be uploaded by hand.
- Settings > Aptify takes one workbook with several sheets as well as separate files. System Health has an Aptify Weekly Email row.
- Membership Desk: the MISMO Cases sheet in the same workbook loads the Desk's case numbers by itself when an administrator opens the Desk (first run Nov 8, 830 cases). Dropping a file still works.
- New monthly report MISMO_Monthly_Orders_With_Batch (reports.mba.org, Mismo folder): MISMO orders for the last two full months with each order's orders batch, emailed to Jonna on the 15th.

## 2026-11-07

- Aptify upload: membership terms are saved in their own file (aptify/terms) from the next weekly upload, cutting the main Aptify file from 85% of the 1 MB save limit to about 30%.
- Daily Health Check on GitHub (member-360-data): runs every morning even when nobody has Member 360 open; feeds, email flow, storage, restore points; emails Jonna when red; shown on System Health.
- Restore points checked daily: every data file as it stood a day ago must read back cleanly. Steps to restore a file are in the Technical Guide.
- The email flow accepts the daily check's report (step health-report).
- Membership Desk: version stamp on Help, update notice, and page safety list.
- Page Checks on every save (GitHub Actions): scripts must parse, no keys or tokens, test copy saving off and live on, safety list present.
- Version stamp on Settings and System Health; a bar asks to reload when a newer version is live.
- Page safety list (Content-Security-Policy): the page may only load code from and send data to the save relay, cdnjs, jsDelivr and Google Fonts.
- Technical guide and runbook: https://claude.ai/artifact/UJDU19Nwhz2TzQwKqvkjrV
- Rule Checks on System Health: 21 made-up examples and data checks run through the real code; a failure turns red and alerts. Storage shows data files against the 1 MB save limit.
- The IIF amount from Shared Rules is now used in benefit levels, stats and checks too (no more fixed $1,000 in the code); an unused duplicate of the champion-tier code removed.
- Test copies of Member 360 and the Membership Desk.
- System Health page (Jonna only): feed freshness, email flow, failed emails, failed saves; email alert to Jonna when anything turns red (at most one a day).
- Failed saves from any copy of Member 360 are logged to System Health.
- Membership Desk payments and terms match by Aptify Company ID first; a matching name never overrides two different IDs.
- Merged records show the merged record's notes; six duplicate Aptify ID pairs merged (old names still find the record).
- Placeholder Company IDs ("Not in Aptify") count as no ID, so those records no longer show as duplicates.
- Shared Rules under Settings: who can send email, the IIF amount that makes a lender a member when there's no deal, the start-date cutoff day, champion levels. The email flow reads the sender list from here.
- Playbooks: Preview for every email; every test email is copied to Jonna.
- Kelly can send from Member 360 in her own name; Targeted List Email in Playbooks; Sent from Targeted Lists history.
- Targeted Lists: filters, contact roles, saved lists, Copy Emails, Excel.
- Payment in Process sales stage, shown on Home and on the Membership Desk as new member or renewal.
