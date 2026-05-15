# GP Room Rota

Cloudflare Pages app for a GP practice room rota.

## What this version does

- Clinicians use `index.html` as the public read-only live rota.
- Admin staff use `admin.html` to edit the shared rota.
- Rota data is stored centrally in Cloudflare D1.
- Admin writes are protected by Cloudflare Access Google authentication.
- GitHub commits can deploy automatically through Cloudflare Pages.

## Cloudflare resources

- D1 database: `room-rota`
- D1 database ID: `f045501c-802c-4df0-a738-eb4d86c3cd59`
- Pages project name: `room-rota`

## Cloudflare Pages settings

Use these when connecting the GitHub repository to Cloudflare Pages:

- Framework preset: None
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`

The D1 binding must be named `DB`.

## Google authentication for admin staff

Enable Cloudflare Zero Trust Access, then add a self-hosted application for:

```text
https://YOUR-DOMAIN/admin.html
```

Use Google as the identity provider and allow only the admin staff emails or your Google Workspace domain.

For extra protection, set the Pages environment variable `ADMIN_EMAILS` to a comma-separated list:

```text
admin1@example.com,admin2@example.com
```

If `ADMIN_EMAILS` is not set, any user authenticated by Cloudflare Access can edit.
