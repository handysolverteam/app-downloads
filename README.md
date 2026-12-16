# app-downloads

One static page (`index.html`, no build step) with Windows / macOS / Linux download buttons for each HandySolver desktop app.
The apps are listed in `apps.json`. For each one the page reads that repo's latest GitHub release in the visitor's browser,
so nothing needs editing when a new version is published.

## Add another app
Add an entry to `apps.json`:

```json
{
  "id": "my-app",
  "name": "My App",
  "tagline": "One line about it.",
  "repo": "owner/repo",
  "tagPrefix": "v",
  "notes": { "windows": ["..."], "mac": ["..."], "linux": ["..."] }
}
```

- `repo`: the public GitHub repo whose releases hold the installers.
- `tagPrefix`: only releases whose tag starts with this are used (so one repo can have several apps).
- Installers are recognised by extension: `.exe` (Windows), `.dmg` (macOS; `arm64` in the name = Apple silicon), `.deb` and `.AppImage` (Linux).
- `notes` is optional: first-run steps shown under "How to open it". Short HTML is allowed.

## Publish a new version of an app
Create a GitHub release in the app's repo with the installers attached (for Clockwork: push a tag like `desktop-v0.1.1`
on its `desktop-app` branch and GitHub Actions builds and attaches them). This page picks it up automatically.

## Deploy (free)
Vercel: Add New, Project, import this repo. Framework "Other", no build command, no output directory.
