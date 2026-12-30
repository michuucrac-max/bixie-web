# Bixie Web architecture

## Ownership

Bixie Web owns all presentation files: HTML, CSS, browser JavaScript, images, icons, public text and documentation source.

Bixie Discord owns the authenticated controllers. These controllers perform OAuth2, validate session and CSRF state, check current Discord permissions, read or update Bixie data and perform actions through the existing Discord feature modules.

The browser calls the same public API paths as before. The domain, route names and OAuth callback remain unchanged.

## Request flow

1. The browser requests a page or static asset from the existing Bixie domain.
2. Bixie Discord's web controller serves the file from the checked-out `bixie-web/public` directory.
3. Browser API and OAuth requests are handled by the existing Discord-side controllers.
4. The controllers resolve the authenticated user, server, channel, role and permissions before accessing Discord features or storage.

## Security boundary

- The browser is never an authority for permissions.
- The controllers re-check Discord permissions for each protected operation.
- Session and CSRF secrets remain in Altare's protected environment.
- Discord bot tokens and database credentials must never be placed in this repository.
- Web files must not import Discord.js or access Discord storage directly.

## Updates

This repository is checked out separately from the Discord repository. Updating a page or style must not change command registration, Discord event handlers, Discord storage or Matador's command catalogue.
