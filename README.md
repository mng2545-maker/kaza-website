# Kaza website

The company website for Kaza, an app for making friends through small group plans in St. Louis.

## Current status

**Read this before every change and again before you finish, and update it each time.** Pull the latest version first, because someone else may be editing too.

_Last updated: December 30, 2026_

**Live site:** https://mng2545-maker.github.io/kaza-website/

**St. Louis 2027 demo**

[Public St. Louis preview](https://kaza-stl-2027.codergautam.chatgpt.site/)

The six pages on `stl-2027-preview` introduce Kaza through the experience of coming to a hangout alone. The homepage frames a rooftop gathering in the Kaza doorway. Scroll through the logo to try the interactive app preview, or use the arrows to try a different photo first. The Open Kaza link jumps to the same tour. Continue down to three sample invitations and try asking the host about coming solo. Friends and plans come first throughout the site. Roommate tools are opt-in.

The app tour starts with a walk or jog in Forest Park. Meet the crew, arrange to meet someone early and vote on coffee afterward. Mission has a stack of photos with first-timer stories. About switches between day and dusk. Partners offers sample host invitations. The Join postcard reflects the selected plan. Host ideas link to `join.html#partner-1`, `#partner-2` and `#partner-3`. All replies, RSVPs and waitlist entries are temporary previews in this browser tab. The public demo runs separately from GitHub Pages.

**Try the app on the website**

- Open `app.html#crews` for the Sunday loop or `app.html#friends` for the group conversation.
- Open `app.html#profile` and choose guided chat or quick taps. The script offers an optional sample LinkedIn name and portrait. It never connects to LinkedIn. Switch on roommates to answer three scenarios and compare an approved draft in `app.html#roommates`.
- Accept Zoe to try a mutual match. Try a custom question and play both sides before opening the sample chat. The topic filter is a demo aid only. A real service would need separate moderation and housing review.
- Visit `app.html#city` to join, request or post a plan. Visit `app.html#invites` to RSVP. Simulated sharing is off by default and never reads device location.
- The website uses scripted replies and fictional people. Refresh to clear the demo. There is no account service, live messaging or native app code here.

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
- [ ] Choose a sign-up service for the Join form (it currently saves nothing)
- [ ] Check the Partners page, the mission wording, the safety rules and the company roadmap on the About page
- [ ] Buy the domain and connect it under Settings > Pages
- [ ] Choose a contact email, so a privacy notice can be added
- [ ] Choose the final logo lettering (the bolder version is in use)
- [ ] Decide whether to add the founders (left out for now)

**What words mean:** a crew is a community you join around an interest, like a run club. It has nothing to do with finding roommates.

## See it on your computer

From the website directory run `python3 -m http.server 3000 --bind 127.0.0.1` and open `http://127.0.0.1:3000/`. This lets the browser load the motion module. No build is needed.

## What is where

- `index.html`, `app.html`, `mission.html`, `about.html`, `partners.html`, `join.html`: one file per page. The header and footer are repeated in each, so change them in all six.
- `assets/site.css`: colours, layout and transitions. Local fonts and licenses are in `assets/fonts/`.
- `assets/arrival.css` and `assets/arrival.js` control the homepage doorway, photo reel and sample invitation conversations. The plaster texture is an SVG tile.
- `assets/threshold.js` and `assets/threshold.css` zoom through the opening in `assets/door-mark.svg` using native scroll progress or a passive animation-frame fallback. Reduced motion keeps the intro and tour in ordinary document flow. Test forward and reverse scrolling, keyboard activation, photo controls and mobile orientation changes when editing the doorway.
- `assets/studio.js` supplies the same interactive phone to the homepage and standalone tour.
- `assets/saturday.css` and `assets/saturday.js` handle the new guide. Its drawings are `morning.svg` and `block.svg`.
- `assets/site.js`: mobile navigation, scroll effects and the preview form.
- `assets/rooms.css` and `assets/rooms.js` provide the cross-page doorway transition, product tour and partner links. The transition uses `assets/door-mark.svg` in browsers with cross-document View Transitions enabled. Reduced motion uses ordinary page navigation.
- The `profile`, `matching` and `map-demo` scripts and stylesheets under `assets/` power the app previews. A local `kaza:profile` event updates the comparison after approval or clears it when roommate mode is off.
- The `tour`, `local`, `story`, `host` and `postcard` files cover the Sunday crew, day and dusk, storytelling on Mission and About, host ideas and the Join preview respectively.
- `assets/st-louis.svg`, `assets/river.svg`, `assets/city-print.svg` and `assets/boat.svg` contain the new city illustrations.
- Archived and unused in this preview are `assets/nyc.webp`, `assets/nyc-tall.webp`: the map of downtown Manhattan, for wide screens and phones. It is drawn from OpenStreetMap and Overture Maps data, so keep the credit line on the page.
- `assets/street.webp`, `dinner.webp`, `station.webp`, `tennis.webp`, `roof.webp`, `movein.webp`: the large photos.
- `assets/arch-*.webp`, `assets/p1.webp` to `p6.webp`: the arch photos and the faces on the map.
- Not used now, kept in case you want them back: `home.svg`, `home-tall.svg`, `stop-*.svg`, `about.webp`, `hall.webp`.

## Photos

The doorway photo (`assets/sunset.webp`) and the retired wide rooftop scene (`assets/rooftop.webp`) are AI-generated images of fictional friends. The other photos come from [Pexels](https://www.pexels.com/license/) and are free for commercial use. The people in them are models, not Kaza users, so don't call them users or give them quotes. Pexels photo numbers: 6140417 (street), 6955659 (dinner), 6140653 (station), 2568551 (tennis), 7502611 (roof), 7464498 (move-in), 26754538, 5319373, 7243114, 7928341, 7228215, 14464893, 40913161, 5370372, 35605779, 16400126. Each one is at `https://www.pexels.com/photo/` followed by its number.

## Make a change

When you change a file in `assets`, raise the `?v=` number after its name in all six pages. Otherwise returning visitors can see the old version for about ten minutes.

Read the current status above first, then work on a branch and open a pull request so the other founder can look before it is merged.

The site is hosted with GitHub Pages from the `main` branch, so anything merged there goes live.
