# Bixie Web

The independent website and documentation project for Bixie.

This repository owns the public website, browser assets, page layouts, styling, navigation and documentation content. It does not contain the Discord bot runtime, Matador bot runtime, credentials or platform storage.

## Runtime model

Bixie Web is served through the existing Bixie Altare application. The Discord repository contains only the controllers required for authentication, dashboard data and actions, plus a small repository loader that checks out this project's `main` branch into a separate working directory. The website files are read from this repository; they are not copied into the Discord source tree.

The public domain and paths remain unchanged. API and OAuth routes are handled by the Bixie Discord controllers. Static HTML, CSS, JavaScript, images and documentation source belong here.

## Repository layout

- `public/`: browser-facing pages, styles, scripts and static assets.
- `docs/`: documentation source rendered by the documentation page.
- `docs/examples/`: reference bot examples.

## Development

The website is written as static HTML, CSS and browser JavaScript. Keep frontend changes here. Do not add Discord.js modules, bot tokens, database credentials or platform storage to this repository.

## Runtime controls

Verified Bixie developers can manage the public website from Discord:

- `b;iniciar web` updates the checkout when possible and enables the public pages.
- `b;reload web` fast-forward updates this repository from `main` and re-enables the public pages.
- `b;apagar web` disables public pages and static assets without stopping Discord or Matator.

These commands do not start a second server or a second Altare application. Bixie Web shares the existing Express listener with Bixie's OAuth and dashboard API, so the stop control disables public page and asset requests while leaving the shared health and API routes available. The website's backend controllers remain in the Discord repository.

The independent, unofficial community-maintained Matador developer reference is presented at `/matador`. It is not published, endorsed, operated or supported by Matador. The Matador Python SDK used by the Bixie Matator bot is a separately maintained third-party dependency and is not an official Matador package.

## Deployment

The existing Bixie Altare application downloads or fast-forward updates this repository at startup and serves `public/` through the existing public domain. No second Altare application is required.

Use the repository's `main` branch. A web deployment must not modify Bixie Discord commands, Discord storage or the independent Matador process.


## Projects, documentation and legal notices

- The public project directory is available at [/projects](https://bixie.go.altare.global/projects).
- The legal and licence summary is available at [/legal](https://bixie.go.altare.global/legal).
- The site privacy and service terms are published at [/privacy](https://bixie.go.altare.global/privacy) and [/terms](https://bixie.go.altare.global/terms).
- [PROJECTS_AND_LICENSING.md](docs/PROJECTS_AND_LICENSING.md) records the repository boundaries, licence choices, third-party notices and credits.
- [MATADOR_BIXIE_BRIDGE.md](docs/MATADOR_BIXIE_BRIDGE.md) is rendered as the Bixie Bridge tab in the Matador documentation page.

This repository is **All Rights Reserved** unless a file contains a separate licence. See [LICENSE](LICENSE). Its public visibility does not grant a general reuse licence.
