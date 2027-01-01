# Kaza website

The company website for Kaza: swipe to find a roommate where you are moving, then meet people in person at Kaza and Brand × Kaza events. It is for people moving to big cities for internships and full-time jobs.

## Current status

**Read this before every change and again before you finish, and update it each time.** Pull the latest version first, because someone else may be editing too.

_Last updated: January 1, 2027_

**How the site goes live:** from GitHub, not from an AI tool. `main` is the website. Anyone, including an AI assistant, may write code, preview it and update GitHub. Publishing is Cloudflare’s job: once it is connected (checklist below), every merge into `main` goes live by itself.

**kazaconnect.com and www.kazaconnect.com have been served by Cloudflare from `main` since the evening of December 31.** Michelle connected it in her own Cloudflare account. Sign-ups go to the D1 database `kaza-waitlist` there.

- Start new work on a branch from `main` and open a pull request into `main`. **Do not merge without an OK from Michelle or Mithul: merging publishes.**
- Cloudflare also builds a test copy of each pull request and comments its status there. The test copy has no database, so its forms show an error. It needs the empty `previews` block in `wrangler.jsonc`.
- Sites and `stl-2027-preview` no longer affect kazaconnect.com.
- GitHub Pages also builds `main`, but it cannot run the sign-up forms and does not serve the domain.
- The older New York version is in `main`’s history (commit `1b937be`).

**Profile setup demo**

Open `app.html#profile` or tap the bear in the expanded demo. Quick setup and chat both support roommates plus events or events only. A draft can be closed and resumed. Use my demo profile applies it to both demos. Starting over or reloading clears the sample profile. No account is created and no profile data goes to the waitlist.

For a sample run pick tennis at 5 pm, August, $1,200, remote work, midnight, next-day dishes and frequent visitors. Compare with Kai and open the tennis pin. Change the time to 7 pm and check the dinner suggestion. Switching to events only hides the home answers and skips roommate suggestions. Job and school stay private in the draft. The real waitlist and partner proposal are separate.

**Still open after the switch**

- [ ] Send one test sign-up on kazaconnect.com and find it in the database: Cloudflare, D1, `kaza-waitlist`, Console, `SELECT * FROM signups;`.
- [ ] Copy the sign-ups made before the switch out of the Sites database (ask Mithul).
- [ ] After a few days, delete the four old `TXT` records in DNS.

**Legal basics (added Dec 31, not legal advice)**

- [x] Terms page (`terms.html`), linked in every footer. Privacy text on `join.html` updated: Cloudflare named, no selling or tracking, Do Not Track, 18+, how to see or correct data.
- [x] Both sign-up forms say the person is 18 or older and agrees to the Terms.
- [x] Footer says Kaza has not launched and that photos, people and events are examples. Wording that described planned features as already working was changed to “will”.
- [x] Automated WCAG 2.1 AA check (axe) on all eight pages at phone and desktop sizes found no violations; 320px width and keyboard focus checked. Text over pictures and a screen-reader pass still need a person.
- [ ] Lawyer to review the Terms and privacy text, and fair housing rules before roommate matching opens.
- [ ] Check the “Kaza” name (a 2025 US application for KAZA exists, serial 99108802; “Kasa” is also close).
- [ ] Someone checks the `requests` table regularly and acts on removal requests, because the site promises it.
- [ ] **Keep the promises true.** Before adding analytics or ads, selling leads, or emailing the list, update the privacy text. Launch emails need an unsubscribe link and a postal address.

**Dec 31: swiping plus events (live on kazaconnect.com)**

- [x] Home headline: "New city. No strangers. Join the club."
- [x] One zoom on the home page: the navy crest opening. The second zoom through the door is gone.
- [x] The home page is short: the headline with a short "What is Kaza?" and "How Kaza works" on white. No video is shown there. The door picture is off the home page.
- [x] The Events page and its menu link are removed, at Michelle's request (Dec 31). With it went the United States events map, Friday in Chicago, the guest list and the Saturday city guide. Events are still explained on the home page and the app demo, and people can still sign up just for events. To bring the page back, restore it from the commit before its removal.
- [x] "Home" is in the top menu on every page. It opens `index.html#home`, the headline screen, without the logo cover.
- [x] "See Kaza in real life" (on the first screen and under How Kaza works) lets a little blue bear jump out of the button onto the page. He waves "follow me", climbs the headline letters and goes into the door in the Kaza logo. The door then opens around the visitor by itself, like the opening at the start of the site, and lands on the app page, which plays a 44-second video with no sound (one sample move from Austin to Chicago). The walk takes about seven seconds. Skip, Escape or a click jumps ahead. With reduced motion, or without scripts, the button is a plain link. The app page starts with the video, then the "Could we live together?" demo.
- [x] The "Join the club. We're launching in 2027" block at the bottom of the home page was removed.
- [ ] Play the video on an iPhone. Safari only plays it if the host can send part of a file. `server/cloudflare.mjs` does this; no iPhone test is on record.
- [x] The rooftop photo is off every page. Other photos took its place.
- [x] "How Kaza works" is the original idea map (phone, then real life: events before you move, then in your new city) with a "Coming soon" extension: plan your own events and see friends on a map. The friend map and user-made events are not built. Location sharing is described as a choice.
- [x] The "Interns & full-time · Launching 2027" line is off the first screen for now.
- [x] Swiping is with everyone on the app headed to your city, not only people near you. Events are where matches (and new friends) can meet in person, including people who match, live in the same area and attend the same event.
- [x] The waitlist and the proposal are now two separate screens with different designs: `join.html` asks one question at a time and fills in a ticket; `propose.html` is a single-page proposal builder with a preview of the event.
- [ ] The waitlist asks only where you are moving. Events before a move also need the city you live in now.
- [x] No launch city. Kaza and Brand × Kaza events are planned city by city. Chicago stays as the worked example in the demos.
- [x] No interest communities or short videos. The friend map appears only as "Coming soon" on the How Kaza works map.
- [x] The waitlist asks which city you are moving to, and offers events only
- [x] Published to kazaconnect.com through Cloudflare

**Dec 31 homepage release**

[Standalone introduction](https://kaza-intro.dewy-iris-6584.chatgpt.site) sends signups to kazaconnect.com. The standalone link has no signup storage.

The entry screen is the white Kaza shield and wordmark on solid navy. Scroll through it to see the homepage, or activate the logo to skip the animation. That opening is the only zoom. The first screen under it is `assets/intro.css`, and the page then scrolls normally. Reduced motion keeps the opening in ordinary document flow.

The new opening is in `index.html` and `assets/threshold.css`. It is driven by `assets/threshold.js`. The site's Back to top behavior in `assets/site.js` focuses the opening when present. The opening files use `?v=41`. Test the entry, reverse scroll, keyboard focus, the "How Kaza works" link and the mobile menu. Waitlist storage, demo data and domain settings are unchanged.

**Chicago 2027 website preview**

[Public preview](https://kaza-stl-2027.codergautam.chatgpt.site/)

The preview still uses the existing URL and branch name `stl-2027-preview` to preserve shared links. Anyone can join the waitlist. Demo data is set in Chicago as an example. Keep changes to this website separate from the native app.

Open The app for the video and the "Could we live together?" demo. The Mission page has sample introductions and replies that link to the roommate and event demos. The skyline switch on About also changes each neighborhood’s itinerary. Join fills in a ticket as you answer and stamps it only when the server confirms the signup. The same two modes are in the standalone app tour. People, profiles, matches, reservations and conversations are fictional and clear on reload.

- Try `app.html#roommates`. Tap a photo to see more, compare routines, then swipe or use Yes and Pass. Zoe is a mutual match with the default sample. Choose replies, open the proposed plan and return to the same conversation from Chats. Expand demo keeps the same state and Escape closes it. Use `app.html#profile` to try different answers. The example ranks three profiles by agreements on household habits, rent range, move month and scenarios. It never uses names, schools or job titles.
- Try `app.html#city`. Each pin opens a Kaza or Brand × Kaza plan. Select a photo pin or swipe between plans. List shows the schedule by time. Open the event photo for details. Tap a guest to try a conversation and arrange to walk in together. Only one meetup is active per event. Removing a meetup keeps the RSVP. Canceling the RSVP clears the meetup. All chats stay in the page until reload. All chats and RSVPs are samples. No live locations or user event posting.
- Partner proposals open `propose.html` and the three event examples use `#partner-1` through `#partner-3`. Changing a sample ticket’s group size pre-fills the proposal via the seats parameter. Old `join.html#partner` links forward there. Proposals require manual review. Submitting does not publish events.

**Waitlist and hosting**

The Join and proposal pages send only the form fields to the same-origin `POST /api/signup`. The proposal’s business name, event type, city, group size, audience and timing are written as lines at the top of the `proposal` column, so the database did not change. The Cloudflare Worker writes signups and partner proposals to the private D1 database `kaza-waitlist`, bound as `DB`. There is no public read route. Michelle can review the tables in her Cloudflare account. A repeat signup with the same email is idempotent. Form success confirms storage, not email delivery. No automated email sender is configured. Do not put contact data in this repo.

Every footer links to `join.html#privacy` and `terms.html`. The private `requests` table receives email, topic and time via `POST /api/request`. Assign an owner to check it regularly. These are requests for human follow-up, with no automatic email, unsubscribe or deletion. Verify control of the address before disclosing data or removing someone. Document the outcome privately. Treat all form values as untrusted text when exporting, especially in spreadsheets.

Before each release, check all eight pages at narrow phone and desktop widths. Tab through the opening and the home page in both directions. Check Escape in the menu and invitation, the bear walk and its Skip button, Back after it, the video, the events map in the app demo, both profile paths and form errors. Repeat with reduced motion, large text and screen readers. Use isolated test data for the forms. Automated checks alone cannot establish WCAG conformance.

**On Cloudflare**, `server/cloudflare.mjs` handles the two forms and stores them in the D1 database `kaza-waitlist`. It creates the tables on first use from `server/schema.mjs`, so a new migration has to be added there too. It also sends the video in parts, which iPhones need and Cloudflare’s own file serving does not do. To read sign-ups, open the database in the Cloudflare dashboard and run `SELECT * FROM signups;` in its console. To try this version on your computer, run `npm install` and `npm run preview`. The Cloudflare build copies only the pages and `assets/` into `dist/`.

Run `node server/test.mjs` with Node 24 for local in-memory storage tests. Run `node server/build.mjs /tmp/kaza-output` for a standalone Worker and ordered SQL migrations. Keep applied migrations intact. A static HTML server can display the eight pages but cannot collect signups. Both forms report an error if storage is unavailable.

**Logo palette**

Headlines use DM Sans with handwritten Caveat notes. The website uses navy `#141F31` and white `#FFFFFF` based on the supplied Kaza logo. Shared CSS colors live in `assets/site.css`. Illustrations use lighter blue and silver shades. Photography keeps its natural colors.

Photos on the app page expand during navigation in supported browsers.

**Previously live on main**

- [x] Six pages: Home, The app, Mission, About, Partners and Join
- [x] Dec 29: real photos of people on every page, replacing the drawings and 3D pictures
- [x] Dec 29: the roadmap now ends on a dark New York map with people on it, like the LinkedIn banner
- [x] Dec 29: New York City named as the launch city
- [x] Dec 29: roadmap on the home page, and a horizontal version of the goals on the Mission page
- [x] Dec 29: Partners page for brands and creators
- [x] Dec 29: crews described only as communities
- [x] Dec 28: font matched to the logo, and tan changed to light blue
- [x] Dec 28: separate pages with smooth transitions



**Not live**

- [ ] Internships page: built on the `internships` branch in the older New York design. It needs an application form that saves what people send.

**Waiting on Michelle**

- [ ] Optional: send photos of real beta testers, with their permission, to replace the stock photos
- [ ] Line up real events and brand partners to replace the samples on the map
- [ ] Choose a verified sender and set up launch emails, consent handling and unsubscribe links before sending campaigns.
- [ ] Check the Partners page, the mission wording, the safety rules and the company roadmap on the About page
- [x] Connect both domain names to the server-backed website.
- [ ] Confirm a monitored public email (the site uses the help form for now), assign someone to review the requests table, and set retention and deletion rules.
- [ ] Choose the final logo lettering (the bolder version is in use)
- [ ] Decide whether to add the founders (left out for now)

**Launch scope** Roommates and events. Only Kaza and approved brand partners publish events.

## See it on your computer

From the website directory run `python3 -m http.server 3000 --bind 127.0.0.1` and open `http://127.0.0.1:3000/`. This lets the browser load the motion module. This is a static preview only.

## What is where

- `index.html`, `app.html`, `mission.html`, `about.html`, `partners.html`, `join.html`, `propose.html`, `terms.html`: one file per page. The header and footer are repeated in each, so change them in all eight.
- `assets/terms.css` styles the terms page.
- `assets/site.css`: colours, layout and transitions. Local fonts and licenses are in `assets/fonts/`.
- `assets/intro.css` styles the first screen of the home page.
- `assets/arrival.css` styles the home page header. Its other styles are no longer used.
- `assets/threshold.js` zooms through the crest in the opening at the top of the home page, and `assets/threshold.css` lays out the opening. Reduced motion keeps everything in ordinary document flow. Test forward and reverse scrolling, keyboard activation and mobile orientation changes.
- `assets/studio.js` supplies the interactive phone on the app page.
- `assets/kaza-life.mp4` and `assets/kaza-life-poster.webp` are the video and its cover picture; `assets/life.css` and `assets/life.js` place it on the app page. To change the video, edit `video/kaza-life.html`, then run `python3 video/render.py` (needs Playwright, ffmpeg and Pillow). The `video/` folder is not part of the website. If the words or scenes change, update the written version under the video in `app.html`.
- `assets/bear.js` and `assets/bear.css` draw the blue bear and run his climb from the home page to the app page. He is drawn in the script, so there is no picture file. Any link with the class `see-life` starts the walk. The climb finds its footholds from the home headline's three lines and ends at the header logo, so keep those when editing the first screen. The app page is loaded in a hidden frame (`app.html?peek`) so the door can open onto it.
- `assets/site.js`: mobile navigation and scroll effects.
- `assets/waitlist.js` and `assets/waitlist.css` run the step-by-step waitlist and the help form on `join.html`. `assets/propose.js` and `assets/propose.css` run the proposal builder.
- `assets/rooms.css` and `assets/rooms.js` provide the cross-page doorway transition, product tour and partner links. The transition uses `assets/door-mark.svg` in browsers with cross-document View Transitions enabled. Reduced motion uses ordinary page navigation.
- The `profile`, `matching` and `map-demo` scripts and stylesheets under `assets/` power the app previews. A local `kaza:profile` event updates the comparison after approval or clears it when roommate mode is off.
- The `local`, `story` and `host` files cover day and dusk, the Mission story and partner ideas. `postcard` (the old shared form) was removed.
- `assets/city-print.svg` and `assets/boat.svg` illustrate Chicago on Lake Michigan. The old St. Louis skyline and river are archived.
- Archived and unused in this preview are `assets/nyc.webp`, `assets/nyc-tall.webp`: the map of downtown Manhattan, for wide screens and phones. It is drawn from OpenStreetMap and Overture Maps data, so keep the credit line on the page.
- `assets/street.webp`, `dinner.webp`, `station.webp`, `tennis.webp`, `roof.webp`, `movein.webp`: the large photos.
- `assets/arch-*.webp`, `assets/p1.webp` to `p6.webp`: the arch photos and the faces on the map.
- Not used now, kept in case you want them back: `home.svg`, `home-tall.svg`, `stop-*.svg`, `about.webp`, `hall.webp`.

## Photos

`assets/roof.webp` and `assets/arch-roof.webp` (the same rooftop shoot) were taken off the site on December 31 at Michelle’s request, so don’t use them again. The opening logo zoom has no photo. The retired sunset (`assets/sunset.webp`) and wide rooftop scene (`assets/rooftop.webp`) are AI-generated images of fictional friends. The other photos come from [Pexels](https://www.pexels.com/license/) and are free for commercial use. The people in them are models, not Kaza users, so don't call them users or give them quotes. Pexels photo numbers: 6140417 (street), 6955659 (dinner), 6140653 (station), 2568551 (tennis), 7502611 (roof), 7464498 (move-in), 26754538, 5319373, 7243114, 7928341, 7228215, 14464893, 40913161, 5370372, 35605779, 16400126. Each one is at `https://www.pexels.com/photo/` followed by its number.

## Make a change

When you change a file in `assets`, raise the `?v=` number after its name in every page that loads it. Scripts that import `plans.js` must all use the same number. Otherwise returning visitors can see the old version for about ten minutes.

Read the current status above first, then work on a branch and open a pull request so the other founder can look before it is merged.

Merging into `main` is publishing, so check the preview before merging.
