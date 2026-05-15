# GP Room Rota Mock

A no-login static mock web app for a GP practice room rota.

## Features

- Monday to Friday rota
- AM / PM sessions
- Rooms 1 to 16
- Editable cells
- Search by doctor initials
- Duplicate-session warning
- Copy previous week
- Print view
- Saves changes locally in the browser using `localStorage`

## GitHub Pages hosting

1. Create a new GitHub repository, for example `gp-rota-mock`.
2. Upload these files: `index.html`, `styles.css`, `app.js`, and `README.md`.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/root`.
6. Save.
7. GitHub will give you a live link.

## Important note

This version has no backend and no login. Each device/browser stores its own rota locally, so it is a mock only.

For a shared live rota, the next step would be Cloudflare Pages + Cloudflare Workers + D1.
