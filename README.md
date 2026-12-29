# Kaza website

The company website for Kaza, a social app for people moving to a new city.

## Current status

**Read this before every change, and update it with every change.** Pull the latest version first, because someone else may be editing too.

_Last updated: December 29, 2026_

**Live:** https://mng2545-maker.github.io/kaza-website/ with six pages: Home, The app, Mission, About, Partners and Join.

**In progress:** an Internships page, on the `internships` branch. It is waiting for an application form that saves what people send.

**Not working yet:** the form on the Join page saves nothing.

**What words mean:** a crew is a community you join around an interest, like a run club. It has nothing to do with finding roommates.

**Recent changes**

- Dec 29: added the roadmap to the home page, a horizontal version of the goals on the Mission page, and a Partners page for brands and creators. Crews now only mean interest communities.
- Dec 28: matched the font to the logo, and changed tan to light blue.
- Dec 28: brought back the building and people on the home page.
- Dec 28: redesigned the site as separate pages with smooth transitions.

## See it on your computer

Download the repository and open `index.html` in a browser. There is nothing to install or build.

## What is where

- `index.html`, `app.html`, `mission.html`, `about.html`, `partners.html`, `internships.html`, `join.html`: one file per page. The header and footer are repeated in each, so change them in all seven.
- `assets/site.css`: colours, type (Geist, the closest match to the logo lettering), layout and the page transitions.
- `assets/site.js`: the doorway zoom on the home page, the phone on the app page and the form.
- `assets/*.webp`: the pictures. They are 3D renders made for Kaza.
- `assets/home.svg`, `assets/home-tall.svg`: the apartment building on the home page, for wide screens and phones.
- `assets/stop-*.svg`: the five pictures on the roadmap.

## Make a change

When you change a file in `assets`, raise the `?v=` number after its name in all seven pages. Otherwise returning visitors can see the old version for about ten minutes.

Read the current status above first, then work on a branch and open a pull request so the other founder can look before it is merged.

## Still to do

- [ ] Decide whether to add the founders (left out for now)
- [ ] Connect the form to a sign-up service (it currently saves nothing)
- [ ] Connect the internship application form (`APPLY_FORM` in `assets/site.js`)
- [ ] Add a privacy notice and a contact email
- [ ] Choose the final logo lettering (the bolder version is in use)
- [ ] Confirm the company roadmap on the About page, the safety rules and the mission wording
- [ ] Buy the domain and connect it under Settings > Pages

The site is hosted with GitHub Pages from the `main` branch, so anything merged there goes live.
