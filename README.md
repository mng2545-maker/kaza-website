# Kaza website

The company website for Kaza: swipe to find a roommate where you are moving, then meet people in person at Kaza and Brand × Kaza events. It is for people moving to big cities for internships and full-time jobs.

## Current status

**Read this before every change and again before you finish, and update it each time.** Pull the latest version first, because someone else may be editing too.

_Last updated: December 31, 2026_

kazaconnect.com is published through Sites from this branch (`stl-2027-preview`). **Pushing or merging on GitHub does not update it.**

**Dec 31: swiping plus events (code ready, not yet published)**

- [x] Home headline: "New city. No strangers. Join the club."
- [x] "Your move, mapped out": the idea map on the home page. Pick a city, swipe for a roommate or just come to events, go to an event, meet in real life.
- [x] Interactive United States events map on Home and on the new Events page, with 26 sample events in 12 cities
- [x] No launch city. Kaza and Brand × Kaza events are planned city by city. Chicago stays as the worked example in the demos.
- [x] No interest communities or short videos. The friend map is on hold until the idea is worked out; the events map takes its place.
- [x] The Join form asks which city you are moving to, and offers events only
- [ ] Publish to kazaconnect.com (steps below)
- [ ] After publishing, check that the map shows streets when zoomed in. It could not be tested against the real map service before publishing.

**Moving hosting to Cloudflare (started Dec 31)**

Why: so Michelle can publish from her own accounts. Until the domain is switched, kazaconnect.com is still served by Sites.

- [x] Setup files: `wrangler.jsonc`, `server/cloudflare.mjs`, `server/build-cloudflare.mjs`, `server/schema.mjs`. Tested on a local copy of Cloudflare, not yet on the real service.
- [ ] Make `stl-2027-preview` the default branch on GitHub (Settings, General, Default branch)
- [ ] In Cloudflare, create a D1 database named `kaza-waitlist` and add its Database ID to `wrangler.jsonc`
- [ ] Connect this repository (Workers & Pages, Create application, GitHub). Project name `kaza-website`, deploy command `npx wrangler deploy`.
- [ ] On the `workers.dev` address, check the map and send one test sign-up
- [ ] Copy any existing sign-ups out of the Sites database
- [ ] Point kazaconnect.com at Cloudflare. Check for email records first, then add the custom domain.

Once connected, **every merge into this branch publishes by itself**, so check work before merging.

**Publish through Sites (only until the switch)**

1. Pull the latest `stl-2027-preview`.
2. Run `node server/test.mjs`, then `node server/build.mjs /tmp/kaza-output`.
3. Deploy that output through the existing Chicago Sites project, keeping its project ID and the `"d1":"DB"` binding. There are no new database migrations.
4. On kazaconnect.com, open Events, choose a city, zoom in and tap a pin. Then send one test sign-up with your own email.

**The events map**

- `assets/events-data.js` holds the cities and events. **Every event is a sample.** Do not remove the sample labels until real events replace them.
- `assets/events-map.js` and `assets/events-map.css` are the map, city buttons, list and pop-ups. `assets/flow.css` is the idea map.
- The map library is [MapLibre GL JS](https://maplibre.org/) 6.23.1, kept in `assets/maplibre-*` with its license. To update it, copy the new files in and rename `.mjs` to `.js`.
- Map backgrounds come from [OpenFreeMap](https://openfreemap.org/): free, no key, commercial use allowed, no uptime guarantee. If it cannot be reached, the map draws state outlines from `assets/us-states.js`.
- `server/worker.mjs` lets the browser contact `tiles.openfreemap.org`. Without that line the map stays on state outlines.
- Google Maps was considered. It needs a Google Cloud billing account and an API key, with 10,000 free map loads a month and then about $7 per 1,000 (checked Dec 31, 2026).

**Dec 31 homepage release**

[Standalone introduction](https://kaza-intro.dewy-iris-6584.chatgpt.site) sends signups to kazaconnect.com. To publish on both custom domains, deploy this branch through the existing Chicago Sites project, keeping its Worker and DB binding. The standalone link has no signup storage.

The entry screen is the white Kaza shield and wordmark on solid navy. Scroll through it to see the Chicago homepage, or activate the logo to skip the animation. The existing second doorway still leads to the app demo. Reduced motion keeps both transitions in ordinary document flow.

The new opening is in `index.html` and `assets/threshold.css`. Both scroll stages share `assets/threshold.js`. The site's Back to top behavior in `assets/site.js` focuses the opening when present. Updated asset references use `?v=39`. Test the entry, reverse scroll, keyboard focus, direct `#inside` link, mobile menu and photo controls. Waitlist storage, demo data and domain settings are unchanged.

**Chicago 2027 website preview**

[Public preview](https://kaza-stl-2027.codergautam.chatgpt.site/)

The preview still uses the existing URL and branch name `stl-2027-preview` to preserve shared links. Anyone can join the waitlist. Demo data is set in Chicago as an example. Keep changes to this website separate from the native app and GitHub Pages on `main`.

Scroll through the Kaza doorway on the homepage or select Try the demo. The Mission page has sample introductions and replies that link to the roommate and event demos. The skyline switch on About also changes each neighborhood’s itinerary. Join previews a signed postcard and shows a photo only when the server confirms the signup. The same two modes are in the standalone app tour. People, profiles, matches, reservations and conversations are fictional and clear on reload.

- Try `app.html#roommates`. Tap a photo to see more, compare routines, then swipe or use Yes and Pass. Zoe is a mutual match with the default sample. Choose replies, open the proposed plan and return to the same conversation from Chats. Expand demo keeps the same state and Escape closes it. Use `app.html#profile` to try different answers. The example ranks three profiles by agreements on household habits, rent range, move month and scenarios. It never uses names, schools or job titles.
- Try `app.html#city`. Each pin opens a Kaza or Brand × Kaza plan. Select a photo pin or swipe between plans. List shows the schedule by time. Open the event photo for details. Tap a guest to try a conversation and arrange to walk in together. Only one meetup is active per event. Removing a meetup keeps the RSVP. Canceling the RSVP clears the meetup. All chats stay in the page until reload. On the homepage the photo in the door, the event map, the invitations and the guest prints share the same Friday plan. Open an invite, choose Meet the group, then select a portrait and try Say hi. The guestbook has a short fictional exchange for each person. Switching events preserves the page’s sample RSVPs. No live locations or user event posting.
- Partner proposals open `join.html#partner` and the three event examples use `#partner-1` through `#partner-3`. Changing a sample ticket’s group size pre-fills the proposal via the seats parameter. Proposals require manual review. Submitting does not publish events.

**Waitlist and hosting**

The Join page sends only the form fields to the same-origin `POST /api/signup`. The Sites Worker writes signups and partner proposals to a private D1 database bound as `DB`. There is no public read route. The Sites owner can review the signups table. A repeat signup with the same email is idempotent. Form success confirms storage, not email delivery. No automated email sender is configured. Do not put contact data in this repo.

Every footer links to `join.html#privacy`. The private `requests` table receives email, topic and time via `POST /api/request`. Assign an owner to check it regularly. These are requests for human follow-up, with no automatic email, unsubscribe or deletion. Verify control of the address before disclosing data or removing someone. Document the outcome privately. Treat all form values as untrusted text when exporting, especially in spreadsheets.

Before each release, check all seven pages at narrow phone and desktop widths. Tab across the doorway in both directions. Check Escape in the menu and invitation, the event map, both profile paths and form errors. Repeat with reduced motion, large text and screen readers. Use isolated test data for the forms. Automated checks alone cannot establish WCAG conformance.

**On Cloudflare**, `server/cloudflare.mjs` handles the two forms and stores them in the D1 database `kaza-waitlist`. It creates the tables on first use from `server/schema.mjs`, so a new migration has to be added there too. To read sign-ups, open the database in the Cloudflare dashboard and run `SELECT * FROM signups;` in its console. To try this version on your computer, run `npx wrangler dev`.

Run `node server/test.mjs` with Node 24 for local in-memory storage tests. Run `node server/build.mjs /tmp/kaza-output` for a standalone Worker and ordered SQL migrations. Deploy with Sites using a Worker manifest with the same project ID and `"d1":"DB"`. Keep applied migrations intact. A static HTML server can display the seven pages but cannot collect signups. The Join form reports an error if storage is unavailable.

**Logo palette and city guide**

Headlines use DM Sans with handwritten Caveat notes. The website uses navy `#141F31` and white `#FFFFFF` based on the supplied Kaza logo. Shared CSS colors live in `assets/site.css`. The city scenes, metal key, and app illustrations use lighter blue and silver shades. Photography keeps its natural colors.

The City guide footer links open `index.html#city-guide`. Three illustrated Saturday plans support swiping, keyboard controls and copying the invitation text. Clipboard access requires a secure context. If access fails, the text is selected for manual copying. Page-end photos expand during navigation in supported browsers.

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



**Waiting on Michelle**

- [ ] Optional: send photos of real beta testers, with their permission, to replace the stock photos
- [ ] Line up real events and brand partners to replace the samples on the map
- [ ] Choose a verified sender and set up launch emails, consent handling and unsubscribe links before sending campaigns.
- [ ] Check the Partners page, the mission wording, the safety rules and the company roadmap on the About page
- [x] Connect both domain names to the server-backed website.
- [ ] Confirm a monitored public email, assign someone to review the requests table, and set retention and deletion rules.
- [ ] Choose the final logo lettering (the bolder version is in use)
- [ ] Decide whether to add the founders (left out for now)

**Launch scope** Roommates and events. Only Kaza and approved brand partners publish events.

## See it on your computer

From the website directory run `python3 -m http.server 3000 --bind 127.0.0.1` and open `http://127.0.0.1:3000/`. This lets the browser load the motion module. This is a static preview only.

## What is where

- `index.html`, `app.html`, `events.html`, `mission.html`, `about.html`, `partners.html`, `join.html`: one file per page. The header and footer are repeated in each, so change them in all seven.
- `assets/site.css`: colours, layout and transitions. Local fonts and licenses are in `assets/fonts/`.
- `assets/arrival.css` and `assets/arrival.js` control the homepage doorway, photo reel and sample invitation conversations. The plaster texture is an SVG tile.
- `assets/threshold.js` and `assets/threshold.css` zoom through the opening in `assets/door-mark.svg` using native scroll progress or a passive animation-frame fallback. Reduced motion keeps the intro and tour in ordinary document flow. Test forward and reverse scrolling, keyboard activation, photo controls and mobile orientation changes when editing the doorway.
- `assets/studio.js` supplies the same interactive phone to the homepage and standalone tour.
- `assets/saturday.css` and `assets/saturday.js` handle the new guide. Its drawings are `morning.svg` and `block.svg`.
- `assets/site.js`: mobile navigation and scroll effects. The Join form is in `assets/postcard.js`.
- `assets/rooms.css` and `assets/rooms.js` provide the cross-page doorway transition, product tour and partner links. The transition uses `assets/door-mark.svg` in browsers with cross-document View Transitions enabled. Reduced motion uses ordinary page navigation.
- The `profile`, `matching` and `map-demo` scripts and stylesheets under `assets/` power the app previews. A local `kaza:profile` event updates the comparison after approval or clears it when roommate mode is off.
- The `local`, `story`, `host` and `postcard` files cover day and dusk, the Mission story, partner ideas and the Join form respectively.
- `assets/city-print.svg` and `assets/boat.svg` illustrate Chicago on Lake Michigan. The old St. Louis skyline and river are archived.
- Archived and unused in this preview are `assets/nyc.webp`, `assets/nyc-tall.webp`: the map of downtown Manhattan, for wide screens and phones. It is drawn from OpenStreetMap and Overture Maps data, so keep the credit line on the page.
- `assets/street.webp`, `dinner.webp`, `station.webp`, `tennis.webp`, `roof.webp`, `movein.webp`: the large photos.
- `assets/arch-*.webp`, `assets/p1.webp` to `p6.webp`: the arch photos and the faces on the map.
- Not used now, kept in case you want them back: `home.svg`, `home-tall.svg`, `stop-*.svg`, `about.webp`, `hall.webp`.

## Photos

The doorway uses `assets/roof.webp`. The retired sunset (`assets/sunset.webp`) and wide rooftop scene (`assets/rooftop.webp`) are AI-generated images of fictional friends. The other photos come from [Pexels](https://www.pexels.com/license/) and are free for commercial use. The people in them are models, not Kaza users, so don't call them users or give them quotes. Pexels photo numbers: 6140417 (street), 6955659 (dinner), 6140653 (station), 2568551 (tennis), 7502611 (roof), 7464498 (move-in), 26754538, 5319373, 7243114, 7928341, 7228215, 14464893, 40913161, 5370372, 35605779, 16400126. Each one is at `https://www.pexels.com/photo/` followed by its number.

## Make a change

When you change a file in `assets`, raise the `?v=` number after its name in every page that loads it. Scripts that import `plans.js` must all use the same number. Otherwise returning visitors can see the old version for about ten minutes.

Read the current status above first, then work on a branch and open a pull request so the other founder can look before it is merged.

Until the Cloudflare switch is done, publish this branch for kazaconnect.com through the existing Sites project with its DB binding. The separate GitHub Pages build from `main` does not update the Chicago deployment.
