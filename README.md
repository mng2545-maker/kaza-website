# Kaza website

The company website for Kaza, a social app for people moving to a new city.

## Current status

**Read this before every change and again before you finish, and update it each time.** Pull the latest version first, because someone else may be editing too.

_Last updated: December 31, 2026_

**Which branch is the website?** As of December 31, 2026, the current Kaza site (swiping plus events) lives on the [`stl-2027-preview` branch](https://github.com/mng2545-maker/kaza-website/tree/stl-2027-preview), and its README says kazaconnect.com is published from there through Sites. Make website changes on that branch. The new events map is in [PR #3](https://github.com/mng2545-maker/kaza-website/pull/3).

`main` holds the earlier New York version, published by GitHub Pages at https://mng2545-maker.github.io/kaza-website/. The checklists below describe that older version.

**Done and live**

- [x] Dec 31: the home page opens on the white Kaza crest and name on solid navy. Scroll through the crest, tap it or press Enter to reach the site. [PR #1](https://github.com/mng2545-maker/kaza-website/pull/1)
- [x] Six pages: Home, The app, Mission, About, Partners and Join
- [x] Dec 29: real photos of people on every page, replacing the drawings and 3D pictures
- [x] Dec 29: the roadmap now ends on a dark New York map with people on it, like the LinkedIn banner
- [x] Dec 29: New York City named as the launch city
- [x] Dec 29: roadmap on the home page, and a horizontal version of the goals on the Mission page
- [x] Dec 29: Partners page for brands and creators
- [x] Dec 29: crews described only as communities
- [x] Dec 28: font matched to the logo, and tan changed to light blue
- [x] Dec 28: separate pages with smooth transitions

**In progress**

- [ ] Internships page: built on the `internships` branch, not live. It needs an application form that saves what people send (`APPLY_FORM` in `assets/site.js` on that branch). It still uses the drawings.

**Waiting on Michelle**

- [ ] Optional: send photos of real beta testers, with their permission, to replace the stock photos
- [ ] Choose a sign-up service for the Join form (it currently saves nothing)
- [ ] Send the link to the internship application form
- [ ] Check the Partners page, the mission wording, the safety rules and the company roadmap on the About page
- [x] Domain bought: kazaconnect.com
- [ ] Choose a contact email, so a privacy notice can be added
- [ ] Choose the final logo lettering (the bolder version is in use)
- [ ] Decide whether to add the founders (left out for now)

**What words mean:** a crew is a community you join around an interest, like a run club. It has nothing to do with finding roommates.

## See it on your computer

Download the repository and open `index.html` in a browser. There is nothing to install or build.

## Homepage intro handoff

- `index.html` uses the original shield and `assets/word.png` on `#121d2d`. Keep the opening free of headings, navigation, prompts and sound. The link is named “Enter Kaza” for screen readers.
- `assets/site.css` sizes the opening. `assets/site.js` scales the shield around its doorway as the visitor scrolls. The existing street photo appears through it and settles into the original arch. Both assets now use `?v=7` on all six pages.
- Test a narrow phone and a desktop. Scroll in both directions, select the logo, then check Tab and Enter. With reduced motion or JavaScript disabled, the cover scrolls away normally. Check the menu and waitlist link once the home page is visible.
- The other pages, launch-city wording, form behavior and hosting settings are unchanged.

## What is where

- `index.html`, `app.html`, `mission.html`, `about.html`, `partners.html`, `join.html`: one file per page. The header and footer are repeated in each, so change them in all six.
- `assets/site.css`: colours, type (Geist, the closest match to the logo lettering), layout and the page transitions.
- `assets/site.js`: the doorway that opens on the home page, the phone on the app page and the form.
- `assets/nyc.webp`, `assets/nyc-tall.webp`: the map of downtown Manhattan, for wide screens and phones. It is drawn from OpenStreetMap and Overture Maps data, so keep the credit line on the page.
- `assets/street.webp`, `dinner.webp`, `station.webp`, `tennis.webp`, `roof.webp`, `movein.webp`: the large photos.
- `assets/arch-*.webp`, `assets/p1.webp` to `p6.webp`: the arch photos and the faces on the map.
- Not used now, kept in case you want them back: `home.svg`, `home-tall.svg`, `stop-*.svg`, `about.webp`, `hall.webp`.

## Photos

The photos come from [Pexels](https://www.pexels.com/license/) and are free for commercial use. The people in them are models, not Kaza users, so don't call them users or give them quotes. Pexels photo numbers: 6140417 (street), 6955659 (dinner), 6140653 (station), 2568551 (tennis), 7502611 (roof), 7464498 (move-in), 26754538, 5319373, 7243114, 7928341, 7228215, 14464893, 40913161, 5370372, 35605779, 16400126. Each one is at `https://www.pexels.com/photo/` followed by its number.

## Make a change

When you change a file in `assets`, raise the `?v=` number after its name in all six pages. Otherwise returning visitors can see the old version for about ten minutes.

Read the current status above first, then work on a branch and open a pull request so the other founder can look before it is merged.

The site is hosted with GitHub Pages from the `main` branch, so anything merged there goes live.
