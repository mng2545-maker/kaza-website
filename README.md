# Kaza website

The company website for Kaza, a social app for people moving to a new city.

## Current status

**Read this before every change and again before you finish, and update it each time.** Pull the latest version first, because someone else may be editing too.

_Last updated: December 29, 2026_

**Live site:** https://mng2545-maker.github.io/kaza-website/

**Done and live**

- [x] Six pages: Home, The app, Mission, About, Partners and Join
- [x] Dec 29: roadmap on the home page, and a horizontal version of the goals on the Mission page
- [x] Dec 29: Partners page for brands and creators
- [x] Dec 29: crews described only as communities
- [x] Dec 28: font matched to the logo, and tan changed to light blue
- [x] Dec 28: building and people back on the home page
- [x] Dec 28: separate pages with smooth transitions

**In progress**

- [ ] Internships page: built on the `internships` branch, not live. It needs an application form that saves what people send (`APPLY_FORM` in `assets/site.js` on that branch).

**Waiting on Michelle**

- [ ] Choose a sign-up service for the Join form (it currently saves nothing)
- [ ] Send the link to the internship application form
- [ ] Check the Partners page, the mission wording, the safety rules and the company roadmap on the About page
- [ ] Buy the domain and connect it under Settings > Pages
- [ ] Choose a contact email, so a privacy notice can be added
- [ ] Choose the final logo lettering (the bolder version is in use)
- [ ] Decide whether to add the founders (left out for now)

**What words mean:** a crew is a community you join around an interest, like a run club. It has nothing to do with finding roommates.

## See it on your computer

Download the repository and open `index.html` in a browser. There is nothing to install or build.

## What is where

- `index.html`, `app.html`, `mission.html`, `about.html`, `partners.html`, `join.html`: one file per page. The header and footer are repeated in each, so change them in all six.
- `assets/site.css`: colours, type (Geist, the closest match to the logo lettering), layout and the page transitions.
- `assets/site.js`: the doorway zoom on the home page, the phone on the app page and the form.
- `assets/*.webp`: the pictures. They are 3D renders made for Kaza.
- `assets/home.svg`, `assets/home-tall.svg`: the apartment building on the home page, for wide screens and phones.
- `assets/stop-*.svg`: the five pictures on the roadmap.

## Make a change

When you change a file in `assets`, raise the `?v=` number after its name in all six pages. Otherwise returning visitors can see the old version for about ten minutes.

Read the current status above first, then work on a branch and open a pull request so the other founder can look before it is merged.

The site is hosted with GitHub Pages from the `main` branch, so anything merged there goes live.
