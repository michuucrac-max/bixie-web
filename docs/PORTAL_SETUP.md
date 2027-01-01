# Bixie Web Portal Setup

The portal uses Discord OAuth2. Never share the Discord Client Secret, bot token, database URL or web-session secret in messages, screenshots or repositories.

## 1. Discord application and OAuth2

Open the Bixie application in the Discord Developer Portal.

Under **OAuth2 → Redirects**, add this exact callback URL:

`https://bixie.go.altare.global/auth/discord/callback`

Configure these environment variables:

- `DISCORD_CLIENT_ID`: Bixie's Discord Application ID.
- `DISCORD_CLIENT_SECRET`: the OAuth2 Client Secret.
- `DISCORD_REDIRECT_URL`: the exact callback URL above.
- `WEB_SESSION_SECRET`: a long, random private session secret.
- `TOKEN`: the Discord bot token.

The portal requests the OAuth2 scopes needed to identify the user and retrieve the servers they can access. Never publish credentials or copy secret values into this document.

## 2. Installing Bixie on Discord

The website installation button and the `/invite` command use the same Discord installation link. In **Discord Developer Portal → Installation**:

1. Enable **Guild Install** and **User Install**.
2. Select **Discord Provided Link** as the Install Link.
3. For User Install, configure the `applications.commands` scope.
4. For Guild Install, configure `applications.commands` and `bot`, then select only the permissions Bixie needs.

Guild Install adds the bot to a server and Discord creates its integration role. The server administrator can adjust its permissions and role position. User Install authorises compatible personal commands in the account's direct messages; it does not add Bixie to a server or create a member role. Commands that depend on server channels, roles or permissions require Guild Install.

## 3. Runtime, storage and environment variables

Bixie runs in one Altare application using Node.js 22. Discord is the primary storage backend. PostgreSQL is optional and is used as a secondary cache and compatibility layer. The website and the Matator bot have independent repositories, while the website's OAuth, permission checks and API controllers remain in the Discord process.

| Variable | Purpose |
| --- | --- |
| `TOKEN` | Discord bot token. |
| `DISCORD_CLIENT_ID` | Discord Application ID. |
| `DISCORD_CLIENT_SECRET` | OAuth2 Client Secret. |
| `DISCORD_REDIRECT_URL` | Exact OAuth2 callback URL registered in the Developer Portal. |
| `DATABASE_URL` | Optional PostgreSQL URL for secondary caching and compatibility; Discord remains the primary store. |
| `PUBLIC_BASE_URL` | Public portal URL: `https://bixie.go.altare.global`. |
| `BIXIE_WEB_HOME` | External checkout directory for the Bixie Web repository; defaults to `/tmp/bixie-web`. |
| `WEB_SESSION_SECRET` | Private secret used to sign web sessions. |
| `GITHUB_TOKEN` | GitHub token, when required by the application's repository workflow. |
| `BIXIE_STORAGE_GUILD_ID` | Private backup server for general runtime storage, separate from each project's server-specific channels. |
| `BIXIE_IMAGE_CHANNEL_ID` | Discord channel ID containing Bixie's GIF and image library. |
| `BIXIE_STREAM_URL` | Optional HTTPS Twitch or YouTube URL for a Streaming activity. |
| `BIXIE_PROFILE_AVATAR_URL` | HTTPS URL to a GIF in a Discord CDN attachment for the bot's global avatar. If omitted, Bixie uses the initial source in `bixieBranding.js`. |
| `BIXIE_PROFILE_BANNER_URL` | HTTPS URL to a GIF in a Discord CDN attachment for the bot's global banner. If omitted, Bixie uses the initial source in `bixieBranding.js`. |
| `BIXIE_HOME_GUILD_ID` | Official server ID, when using the OAuth flow that offers to add the user to that server. |
| `MATADOR_TOKEN` | Bot token for the separate Matator application. |
| `MATADOR_APP_ID` | Matator application ID. |
| `MATADOR_TEST_SERVER_ID` | Matador test-server ID used to scope development command registration. |
| `MATADOR_ALLOW_GLOBAL_COMMANDS` | Keep `false` while developing; global registration replaces the application's complete command list. |
| `MATADOR_LOG_LEVEL` | Matator log level: `DEBUG`, `INFO`, `WARNING`, `ERROR` or `CRITICAL`. |
| `MATATOR_HOME` | External working directory for the Matator repository; defaults to `/tmp/bixie-matator`. |
| `MATATOR_PYTHON` | Python interpreter used by the Matator process bridge; defaults to `python3`. |

Use your PostgreSQL provider's pooled URL when applicable and follow its SSL requirements. PostgreSQL is external to Altare; do not replace `DATABASE_URL` with the public website URL. Never store secrets in version-controlled files or include them in screenshots.

## 4. Public routes

- `/`: Bixie's public homepage.
- `/dashboard`: web dashboard and authorised-server selector.
- `/servers`: public Bixie Servers directory.
- `/help`: general Bixie documentation.
- `/matador`: Matador developer documentation, including a separate Bixie Matator implementation reference.
- `/auth/discord`: OAuth2 sign-in.
- `/auth/discord/callback`: OAuth2 callback.
- `/api/auth/status`: public OAuth diagnostics. It reports missing variable names, domain/callback consistency and PostgreSQL status; it never returns secret values.
- `/api/public-status`: version, build, bot status and storage availability, including the current Discord bot avatar URL.
- `/api/public-release`: release notes for the active version.
- `/health`: service status, version and connections.
- `/ready`: confirms whether Discord and PostgreSQL are ready for operation.

For production, `PUBLIC_BASE_URL` must be `https://bixie.go.altare.global` and `DISCORD_REDIRECT_URL` must be exactly `https://bixie.go.altare.global/auth/discord/callback`. The same callback URL must be listed under OAuth2 → Redirects in the Developer Portal. `WEB_SESSION_SECRET` must contain at least 32 characters, and `DATABASE_URL` must allow connections from the Altare instance.

## 5. Dashboard access and permissions

The administration dashboard is published at `/dashboard`; there is no separate `/panel` route. Public documentation and navigation links use the canonical route.

The dashboard lists servers authorised by Discord for the signed-in account and where Bixie is installed. Before each protected operation, the server fetches the member from Discord again and checks that the account is still the owner or has a supported management permission (Administrator, Manage Server, Manage Roles, Manage Messages or Moderate Members). Removing those permissions or removing the account from the server revokes access on the next request. User Install does not grant server-administration permissions.

Write operations require the session's CSRF token. Channels and roles submitted by the browser are resolved again inside the selected server; the interface must never be treated as an authorisation source. If a server that the user can manage does not appear, re-authorise Discord to refresh the OAuth2 server list.

Public Bixie Servers listings can be registered or edited only when the requirements displayed by the website are met and a valid server invite is maintained.

## 6. Web dashboard features and visual system

The web dashboard shares Bixie's server configuration and provides panels for the overview, community events, embed and button templates, forms, tickets, moderation and AutoMod, CAPTCHA, Honeypot, activity roles, auto-reactions, alliances, Bixie's bot profile and the public Bixie Servers listing.

A server must have Bixie installed before server actions can run. Public forms can be answered through the website when an administrator enables web mode or both web and server modes. Changes display the result or error returned by the API and are saved through the bot's configured storage.

The general website uses a solid deep-violet background with restrained violet accents. Layouts rely on spacing and subtle separators rather than stacked coloured blocks, heavy card backgrounds or filled button panels. The homepage and navigation display Bixie's live Discord profile image instead of relying on an expiring, hard-coded attachment URL. Babel Tower (`/babel`) keeps its own independent scene and palette.

### Global Bixie avatar and banner

Bixie can update the application's global avatar and banner from Discord using GIF files. The source URLs are defined in `bixieBranding.js` and can be overridden in Altare with `BIXIE_PROFILE_AVATAR_URL` and `BIXIE_PROFILE_BANNER_URL`.

The banner should be at least 680 × 240 pixels. Both files must be GIFs no larger than 10 MB and hosted in a `cdn.discordapp.com` attachment. After applying each asset, Bixie stores its fingerprint so it does not upload the same image on every restart. If a signed attachment URL expires before it is applied, replace it with a current URL using the relevant environment variable. The global avatar and banner are separate from the per-server custom bot profile managed by `/botprofile`.

### Per-server Discord bot profile

The Discord dashboard includes **Server → Bixie's profile**, and the native command is `/botprofile`. The feature is implemented in the Discord runtime with Discord.js `guild.members.editMe()`, which calls Discord's **Modify Current Member** route (`PATCH /guilds/{guild.id}/members/@me`). It changes Bixie's member profile only in the selected guild: nickname, avatar, banner and bio. The guild-member endpoint is distinct from the global application profile endpoint and from Matator's `PATCH /me`.

Use `/botprofile panel` to view the current profile and open the web editor. Use `/botprofile edit` with any combination of `nickname`, `bio`, `avatar` and `banner` attachments, or use the dashboard. `/botprofile reset` clears all four guild-specific customisations and falls back to the global profile. Command access requires Manage Server or Administrator; Discord's `CHANGE_NICKNAME` permission is additionally required when changing the bot's nickname.

The implementation accepts PNG, JPEG, GIF and WebP. A Slash attachment is limited to 8 MiB per image; the web editor limits the combined avatar and banner upload to 6 MiB. The CDN preview requests GIF for animated hashes instead of forcing a static PNG. The feature is server-scoped, uses the existing Discord bot token, and does not need Matator credentials or storage.

See [BOT_PROFILE.md](BOT_PROFILE.md) for the user guide. Official references: [Discord Modify Current Member](https://discord.com/developers/docs/resources/guild#modify-current-member) and [discord.js GuildMemberManager](https://discord.js.org/docs/packages/discord.js/14.25.0/GuildMemberManager%3AClass).

## 7. Official server structure and roles

The bulk creation and reorganisation of channels, categories and roles is managed manually. The legacy command `/bixie-setup` has been retired and is not part of the current Discord command catalogue.

The Developer role is assigned only to members in the verified `developers.json` allow-list. The Administrator role is not granted automatically. Moderator and Support are internal roles; Member and Bots are assigned according to the active join rules. Voluntary interest, colour and notification roles must not include administrative permissions.

The seven experience ranks are awarded at levels 10, 50, 100, 150, 200, 250 and 300. Booster is assigned while a member has an active server boost and removed when that boost ends.

Community, Rules Screening and Onboarding settings require the server owner to configure them in Discord's server settings. Welcome messages, CAPTCHA, tickets, AutoMod and role features are managed through Bixie's native modules and panels; they do not depend on a global command that rebuilds the server structure.

## 8. Bumps and deployment checks

Website and Discord bumps share Bixie's configured cooldown. A server must first be registered and listed in Bixie Servers. Confirmations from external services update reminders only when appropriate; they do not replace a bump on Bixie's own directory.

After updating the repositories, check that Altare uses the `main` branch, Node.js 22 and successfully completes `npm start`. After restart, verify:

- `/health` reports the expected version and the state of Discord and PostgreSQL.
- `/api/public-release` returns the active release title and description.
- The website installation button and `/invite` show the same installation link.
- The public documentation matches the deployed website version.

Do not mark a deployment successful until the service's real status and the Discord authorisation flow have been checked.

## 9. Dashboard server list

Discord sign-in requests the `identify` and `guilds` scopes. The session retains the account's server list and OAuth permissions. The `/api/dashboard/guilds` endpoint distinguishes servers where Bixie is already installed, servers where an invitation is possible, and servers where the user lacks management permissions.

Every management route still performs a live permission check. The `/auth/discord?next=dashboard` route re-authorises OAuth and refreshes the list.

The web selector uses compact text rows instead of large cards or buttons. It includes search, filters, sorting by recent activity, name or member count, and a tool finder with recent-access history.

## 10. Repository boundaries

The portal is split between the frontend and the controllers that need Discord access:

- **Independent frontend:** [`michuucrac-max/bixie-web`](/projects) contains `public/` (HTML, CSS, browser JavaScript, images and icons) and `docs/` (guides and published documentation).
- **Discord-side controllers:** `controllers/webPortal.js` contains Express routes, OAuth2, sessions, permission checks and API actions that access Discord modules.
- **Frontend loader:** `bixieWebRepositoryManager.js` clones or fast-forward updates the `main` branch of Bixie Web into `BIXIE_WEB_HOME` (default: `/tmp/bixie-web`). Express serves the checkout's `public/` directory.
- **Independent Matator bot:** [`michuucrac-max/bixie-matator`](/matador?doc=bixie) owns its runtime, commands, dependencies and Matador-specific operation.

The existing Altare application hosts Bixie Discord and serves the website; a second application is not required. A website update must not modify Discord commands, events or storage. Public paths, the domain and OAuth callback remain unchanged.

GitHub Actions checks out Bixie Web into a temporary `web/` folder only for integration tests. That folder is not part of the Discord repository and is not the production source of the website files.

## 11. Matator process operations

Bixie Matator runs as a separate child process next to the Node.js Discord bot inside the same Altare container. Its Python dependencies are installed in the Matator checkout's `.python-deps` folder. Python 3.11 or newer is required.

Verified Bixie developers can control the process through Discord:

- `b;ejecutar matator` prepares the checkout and starts Matator.
- `b;reload matator` stops it, fast-forward updates the `main` branch, refreshes isolated dependencies and starts it again.
- `b;apagar matator` stops only Matator. The Discord bot remains online.

The bridge checks the verified developer allow-list, prevents overlapping process operations and stops the child process during Bixie's graceful shutdown. Keep the Matador test-server ID configured until the full production command catalogue is ready. Since the SDK replaces the application's full command list at startup, global registration must remain disabled during development.

See [Bixie Matator implementation and operations](BIXIE_MATATOR.md) for the current command list, form limits, permission checks and exact process configuration.

## 12. Global avatar and banner diagnostics

At startup, Bixie downloads each GIF, applies it and checks the application's profile again to confirm Discord returned an avatar or banner. The state is stored with the source fingerprint; if an asset is missing or has changed, Bixie can retry.

Avatar and banner failures are logged independently with the message, code and HTTP status. If a signed Discord CDN URL has expired, replace it with a current URL using `BIXIE_PROFILE_BANNER_URL` or `BIXIE_PROFILE_AVATAR_URL`.
