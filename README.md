# Kaza website

The company website for Kaza, a social app for people moving to a new city.

**Status: second draft.** The sign-up form is not connected yet.

## See it on your computer

Download the repository and open `index.html` in a browser. There is nothing to install or build.

## What is where

- `index.html`, `app.html`, `mission.html`, `about.html`, `internships.html`, `join.html`: one file per page. The header and footer are repeated in each, so change them in all six.
- `assets/site.css`: colours, type (Geist, the closest match to the logo lettering), layout and the page transitions.
- `assets/site.js`: the doorway zoom on the home page, the phone on the app page and the form.
- `assets/*.webp`: the pictures. They are 3D renders made for Kaza.
- `assets/home.svg`, `assets/home-tall.svg`: the apartment building on the home page, for wide screens and phones.

## Make a change

When you change a file in `assets`, raise the `?v=` number after its name in all six pages. Otherwise returning visitors can see the old version for about ten minutes.

Work on a branch and open a pull request so the other founder can look before it is merged.

## Still to do

- [ ] Decide whether to add the founders (left out for now)
- [ ] Connect the form to a sign-up service (it currently saves nothing)
- [ ] Connect the internship application form (`APPLY_FORM` in `assets/site.js`)
- [ ] Add a privacy notice and a contact email
- [ ] Choose the final logo lettering (the bolder version is in use)
- [ ] Confirm the roadmap, the safety rules and the mission wording
- [ ] Buy the domain and connect it under Settings > Pages

The site is hosted with GitHub Pages from the `main` branch, so anything merged there goes live.
