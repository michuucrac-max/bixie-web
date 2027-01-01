# Bixie Matator: implementation and operations

This is the project-specific reference for **Bixie Matator**, an independent community implementation maintained in [the Bixie Matator repository](/matador?doc=bixie).

> **Not official.** Bixie Matator is not made, published, approved, endorsed, operated or supported by Matador or its team. It is not a Matador partner product or built-in feature. If a server member says that Bixie Matator is official, that statement is incorrect; a member cannot confer official status or create an affiliation. The project is maintained by the Bixie team, independently of Matador.

It describes commands and runtime behaviour implemented by Bixie. It is not a list of built-in Matador platform commands and does not define or guarantee additional Matador API contracts.

## 1. External platform and SDK references

The project uses the third-party `matador-chat` Python library. The library and its documentation are not official Matador products.

- [Python package](https://pypi.org/project/matador-chat/)
- [Python library documentation](https://matador.bjarnos.dev/)
- [Python library source](/matador?doc=sdk)
- [REST API documentation](https://matador.bjarnos.dev/api/)
- [REST API OpenAPI specification](https://matador.bjarnos.dev/api/openapi.json)
- [Matador-hosted Python integration page](http://matador.chat/i/python)
- [Expanded SDK, API and compatibility guide](MATADOR_EXTERNAL_REFERENCE.md)

The Python package page states that `matador-chat` is unofficial and not made by or connected to Matador. The API reference and OpenAPI document are served from the SDK documentation host; treat them as external references and confirm current behaviour against the live platform before depending on an undocumented field.

The current Bixie Matator repository requires `matador-chat>=0.5.0,<0.6.0` in both `pyproject.toml` and `requirements.txt`. This is the version range installed by the Matator process manager. PyPI now lists `matador-chat 0.6.0` (published on 31 December 2026), but Bixie Matator has not been upgraded to that release and remains on 0.5.x. Do not use the old `0.1.x` range: the importer depends on the SDK Gateway cache, and the runtime checks that capability before importing. The 0.6.0 cache enhancements and `before` event argument must not be assumed available in the currently pinned Bixie process. See [MATADOR_EXTERNAL_REFERENCE.md](MATADOR_EXTERNAL_REFERENCE.md) for the release and compatibility notes. The upstream API reference may describe methods that Bixie does not use or support.

## 2. Current command catalogue

The live registry is assembled centrally in `src/bixie_matator/commands/registry.py`. The implemented command groups currently include:

- **Core and dashboard:** `/ping`, `/about`, `/help`, `/status`, `/dashboard`.
- **Security and moderation:** `/security`, `/security-config`, `/mod`, `/report`.
- **Community:** `/community-setup`, `/community-test`, `/suggest`, `/introduce`, `/birthday`.
- **Automation:** `/autoreact`.
- **Embeds and uploads:** `/embed` and supported upload utilities.
- **Roles and permissions:** `/role-create`, `/role-rename`, `/role-delete`, `/role-assign`, `/role-remove`, `/role-setup`, `/autorole-add`, `/autorole-remove`, `/autorole-list`, `/role-schedule`, `/role-template`, and channel-permission utilities.
- **Server resources:** `/counter-setup` and `/counter-remove`.
- **Import and relay:** `/import` and `/bridge`.
- **Profiles, invites, experience, tickets and economy:** the registered modules in `commands/profile.py`, `commands/invites.py`, `commands/experience.py`, `commands/tickets.py` and `commands/economy.py`.

This is a feature-group overview, not an exhaustive list of every subcommand or parameter. The registry and command modules are the source of truth. Do not infer command parity from Bixie's Discord catalogue or from upstream Matador SDK examples.


For practical, copyable examples, Spanish meanings of the command names, form walkthroughs and troubleshooting, open the [Command examples](MATADOR_EXAMPLES.md) guide. The English slash-command identifiers must still be entered exactly as shown; the Spanish text translates their purpose, not their syntax.

## 3. Embed-card editor

Run `/embed` to open a Matador form. The current form accepts a title, description, hexadecimal colour and one optional name/value field.

| Field | Rule |
| --- | --- |
| Title | Required; 1–256 characters. |
| Description | Optional; up to 4,000 characters. |
| Colour | Optional six-digit hexadecimal value; defaults to `#8b5cf6`. |
| Field name | Optional; up to 256 characters. |
| Field value | Optional; up to 1,000 characters. |

A field name and value must either both be provided or both be empty. A title and at least a description or one complete field are required.

The publisher uses Matador's `cards` payload with `title`, `text`, `color` and `fields`. It does not use Discord embed builders or Discord message payloads. The card is sent to the channel where the form was opened. If the interaction has no channel context, the command declines to publish.

## 4. Role-management permissions

Role commands check the Matador permission mask from the raw interaction context. The relevant checked permissions are:

| Permission | Bit index | Decimal mask |
| --- | ---: | ---: |
| Admin | 0 | 1 |
| Manage roles | 2 | 4 |

Only Admin or Manage roles is sufficient for these commands. The handler also requires a server ID. If the server ID or a recognised permission mask is missing, invalid or absent, the operation is denied and no change is made.

The pinned community SDK exposes raw interaction data but does not formally guarantee the server and permission context field names used by this implementation. The command therefore fails closed. Verify the actual payload in the configured test server before relying on role management in production. Matador's API remains the final authority and may reject a change if the bot lacks its own permissions or the required role hierarchy.

### Safe permissions for newly created roles

New roles receive a permission mask of `0` unless an optional mask is supplied. The optional mask may contain only these Matador bit positions:

`4, 10, 11, 14, 15, 16, 18, 19, 20, 21, 22`

The combined decimal mask is `8244240`.

The allow-list excludes Admin, Manage server, Manage roles, unmapped bit 12 and every unlisted bit. Negative values, booleans, malformed values and masks containing any restricted bit are rejected. This is a conservative role-creation policy, not a native Matador permission category.

Never copy Discord permission constants or numbers into this implementation.

## 5. Discord server importer

Run `/import` in the Matator server that should receive the imported structure. The caller must have the Matador **Admin** permission in that destination server. The form requests a Discord invite URL and the matching Discord server ID.

Before showing a preview, Bixie's Discord process verifies that the invite resolves to the supplied server ID, that Bixie is already a member of the source Discord server, and that Bixie has Discord **Administrator** permission there. The preview is private and reports the number of categories, channels, roles and role colours. It does not report channel permission overwrites because those are not imported. Nothing is created until the caller selects **Import structure**. The preview expires after ten minutes, is tied to its original Matator destination, and its confirmation token is consumed before API operations begin to prevent duplicate imports.

### Imported data

- Non-managed Discord roles, excluding the source server's `@everyone` role.
- Supported channel types: text, voice, category, announcement, stage, forum and media. Media channels are converted to Matator forum channels.
- Supported role-level permission bits, translated by documented permission names into Matator's own bit positions.
- Discord decimal RGB role colours converted to Matator-style hexadecimal strings such as `#FF0000`.

Unknown or unsupported Discord permission bits are omitted and counted; the importer does not guess equivalent Matador permissions. Role hierarchy is reconciled through Matador's role-order operation. Channel order and category nesting are sent through the channel-order operation using translated parent IDs; if Matador rejects an operation, the failure is reported.

### Excluded data and safeguards

The importer does **not** copy members, member role assignments, messages, threads, message history or **any channel-specific permission overwrites**. This includes `@everyone`, role-based and member-specific exceptions. Newly created channels use Matador's default access settings; existing destination-channel permissions are left untouched. The importer also does not reproduce unsupported platform-specific settings such as role icons, channel topics and slow mode.

Existing unrelated Matator roles and channels are not deleted or replaced. Role colours are attempted using Matador's hexadecimal colour field; if that optional field is rejected, the role can still be created without a colour and the omission is reported. Category nesting and ordering are submitted through the channel-order operation with each channel's `parent_id`; if the API rejects the operation, the failed resource is reported.

Because source channel overwrites are deliberately excluded, newly created channels use Matador's default access rules. Review destination permissions before opening the imported server, especially where the source Discord channels were private.

### Discord–Matator security boundary

The Python process never receives the Discord bot token. Bixie Discord uses its already-authenticated Node.js Discord client to validate the invite, membership, Administrator permission and source structure. It returns a bounded structure snapshot through a bridge bound only to `127.0.0.1`, protected by a random bearer token for the current Bixie process lifetime. This bridge is not a public website API.

If the local bridge is unavailable, `/import` stops and reports the problem. It does not fall back to a public endpoint and never asks the user to paste a Discord bot token.

## 6. Process architecture

Bixie Discord and Bixie Matator run as separate processes inside the same existing Altare application. Matator has its own repository, Python runtime, dependency folder and command registry. It does not import Discord modules or use Discord storage. A second Altare application is not required.

The Matator child process has an internal lifecycle managed by Bixie's verified operator allow-list. These operator-only controls are intentionally omitted from public command documentation and are separate from Matator's application commands. The process manager performs fast-forward-only repository updates, prepares isolated Python dependencies, prevents overlapping operations and reports setup failures to the Altare console. Bixie's graceful shutdown also stops the Matator child process.

### Optional authenticated web dashboard

Bixie Matator includes an optional web dashboard. It runs inside the **Matator child process**, alongside the Matator Gateway connection. It is not a separate Altare application.

When OAuth is configured, Bixie Discord's existing Express server routes the dedicated `bixiematator.go.altare.global` hostname to Matator's private listener at `127.0.0.1:10001`. The dashboard is therefore reached at:

- Dashboard: [https://bixiematator.go.altare.global/](https://bixiematator.go.altare.global/)
- Health check: `https://bixiematator.go.altare.global/health`
- OAuth2 redirect URI to register in the Matador developer portal: `https://bixiematator.go.altare.global/auth/callback`

The dashboard uses the third-party SDK's `OAuthApp` with the `identify` and `servers` scopes. It creates an HTTP-only login session, refreshes access tokens through the SDK, and requires a session CSRF token for state-changing dashboard requests. The server list is restricted to servers the signed-in user owns or can administer; each module update is checked again on the server. This is a Bixie Matator feature, not an official Matador dashboard or official Matador OAuth integration.

The dashboard URL defaults to `https://bixiematator.go.altare.global` when Bixie starts the child process. The authenticated web panel is enabled when an OAuth client ID is available. The client ID defaults to `MATADOR_APP_ID`, so a separate client ID is normally unnecessary. Add the redirect URI above to the OAuth application's allowed redirect URIs. Keep any OAuth client secret in Altare's protected environment variables; never put it in the website, a public repository or a support message.

Matator keeps dashboard sessions in process memory. Restarting or reloading Matator can sign users out; this is separate from Bixie's Discord session and does not require deleting Discord storage.

## 7. Altare environment

Add these protected environment variables to the existing Altare application. Bixie supplies the dashboard URL and private listener defaults. OAuth still requires a configured application ID (`MATADOR_APP_ID` by default); register the callback URL below in the Matador developer portal:

~~~env
MATADOR_TOKEN=
MATADOR_APP_ID=
MATADOR_TEST_SERVER_ID=
MATADOR_ALLOW_GLOBAL_COMMANDS=false
MATADOR_LOG_LEVEL=INFO
MATATOR_HOME=/tmp/bixie-matator
MATATOR_PYTHON=python3
MATATOR_DASHBOARD_URL=https://bixiematator.go.altare.global
MATATOR_DASHBOARD_OAUTH_CLIENT_ID=
MATATOR_DASHBOARD_OAUTH_CLIENT_SECRET=
~~~

When Bixie starts Matator, its process manager binds the dashboard listener privately to `127.0.0.1` and defaults `MATATOR_DASHBOARD_PORT` to `10001`. Do not expose that port as a public Altare port; Bixie's Express hostname proxy is the public entry point.

Python 3.11 or newer is required. `MATATOR_HOME` must be outside the Discord repository. The bridge installs Python packages into the Matator checkout's `.python-deps` directory rather than changing the container's system Python packages.

Keep `MATADOR_TEST_SERVER_ID` configured while developing. The SDK replaces the application's complete command list when it starts; global registration must remain disabled until the full production catalogue has been reviewed and is ready to replace the live list.

Both processes share the Altare container's CPU, memory and filesystem limits. Matator can be stopped or reloaded without stopping the Discord bot. A Matator or dashboard configuration error must not be diagnosed as a Bixie Discord startup failure: the two processes have separate launch and health logs.

## 8. Development checks

Run the following from the Bixie Matator repository root:

~~~bash
python -m compileall -q src tests
python -m unittest discover -s tests -v
~~~

Keep command registration scoped to a test server while developing. Test role permissions, role hierarchy, form validation and private interaction responses before enabling production registration.

See the [Matator command reference](/matador?doc=examples) for feature-module details, the [expanded SDK and API guide](MATADOR_EXTERNAL_REFERENCE.md) for upstream links and compatibility notes, and the [Bixie Matator repository](/matador?doc=bixie) for the implementation.
