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

The official Matador developer documentation is presented at `/matador`. The Matador Python SDK used by the Bixie Matador bot remains a separately maintained dependency; official publication of this documentation does not make that SDK an official Matador package.

## Deployment

The existing Bixie Altare application downloads or fast-forward updates this repository at startup and serves `public/` through the existing public domain. No second Altare application is required.

Use the repository's `main` branch. A web deployment must not modify Bixie Discord commands, Discord storage or the independent Matador process.
