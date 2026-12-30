# Bixie Matator: implementation and operations

This is the project-specific reference for **Bixie Matator**, an independent community implementation maintained in [the Bixie Matator repository](https://github.com/michuucrac-max/bixie-matator).

> **Not official.** Bixie Matator is not made, published, approved, endorsed, operated or supported by Matador or its team. It is not a Matador partner product or built-in feature. If a server member says that Bixie Matator is official, that statement is incorrect; a member cannot confer official status or create an affiliation. The project is maintained by the Bixie team, independently of Matador.

It describes commands and runtime behaviour implemented by Bixie. It is not a list of built-in Matador platform commands and does not define or guarantee additional Matador API contracts.

## 1. External platform and SDK references

The project uses the third-party `matador-chat` Python library. The library and its documentation are not official Matador products.

- [Python package](https://pypi.org/project/matador-chat/)
- [Python library documentation](https://matador.bjarnos.dev/)
- [Python library source](https://github.com/Bjarnos/matador-chat/)
- [REST API documentation](https://matador.bjarnos.dev/api/)
- [REST API OpenAPI specification](https://matador.bjarnos.dev/api/openapi.json)
- [Matador-hosted Python integration page](http://matador.chat/i/python)
- [Expanded SDK, API and compatibility guide](MATADOR_EXTERNAL_REFERENCE.md)

The Python package page states that `matador-chat` is unofficial and not made by or connected to Matador. The API reference and OpenAPI document are served from the SDK documentation host; treat them as external references and confirm current behaviour against the live platform before depending on an undocumented field.

The Bixie Matator dependency is currently constrained in `pyproject.toml` to `matador-chat>=0.1.1,<0.2.0`. The online upstream docs may describe a newer release. Do not assume every current SDK method is present in Bixie's pinned version or upgrade the dependency without compatibility tests.

## 2. Current command catalogue

| Command | Purpose | Important behaviour |
| --- | --- | --- |
| `/ping` | Check that the bot responds. | Private reply. |
| `/about` | Explain this Matator instance. | Identifies the Matator runtime as separate from Discord. |
| `/help` | List available commands. | Generated from the registered command catalogue. |
| `/status` | Show runtime status. | Reports process uptime without exposing host details. |
| `/embed` | Open the embed-card editor. | Uses a native Matador form and publishes a Matador card in the channel where the form was opened. |
| `/role-create` | Create a role. | Starts with no permissions; optional permissions must pass the Matator safe allow-list. |
| `/role-rename` | Rename a role. | Uses a native role selector. |
| `/role-delete` | Delete a role. | Requires the explicit `confirm=true` option. |
| `/role-assign` | Assign a role to a member. | Uses native member and role selectors. |
| `/role-remove` | Remove a role from a member. | Uses native member and role selectors. |
| `/import` | Import supported roles, channels, categories and permissions from a Discord server. | Requires Matador Admin in the destination; a private preview must be explicitly confirmed. |

The catalogue is assembled centrally through `commands/registry.py`. A feature module is included only when it has working handlers and tests. Commands described in a roadmap or another platform's catalogue must not be presented as implemented Matator commands.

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

Before showing a preview, Bixie's Discord process verifies that the invite resolves to the supplied server ID, that Bixie is already a member of the source Discord server, and that Bixie has Discord **Administrator** permission there. The preview is private and reports the number of categories, channels, roles, role colours and channel-permission entries. Nothing is created until the caller selects **Import structure**. The preview expires after ten minutes, is tied to its original Matator destination, and its confirmation token is consumed before API operations begin to prevent duplicate imports.

### Imported data

- Non-managed Discord roles, excluding the source server's `@everyone` role.
- Supported channel types: text, voice, category, announcement, stage, forum and media. Media channels are converted to Matator forum channels.
- Supported role-level permission bits, translated by documented permission names into Matator's own bit positions.
- Supported role-based channel overwrites and the source `@everyone` channel overwrite.
- Discord decimal RGB role colours converted to Matator-style hexadecimal strings such as `#FF0000`.

Unknown or unsupported Discord permission bits are omitted and counted; the importer does not guess equivalent Matator permissions. Source resources are created in source order, but exact Discord role and channel positions are not reproduced.

### Excluded data and safeguards

The importer does **not** copy members, member role assignments, messages, threads, message history or member-specific channel overwrites. It also does not reproduce unsupported platform-specific settings such as role icons, channel topics and slow mode.

Existing Matator roles and channels are not deleted or replaced. Optional role-colour and category-parent fields are attempted, but the pinned Matator SDK does not formally document these fields; Matador's API may reject them. The importer reports omissions rather than pretending the optional setting was applied.

The source `@everyone` channel privacy overwrite is processed first. If Matador rejects that default-role privacy rule, the newly created channel is deleted rather than knowingly left potentially visible. If deletion also fails, the import result reports the resource for manual review.

### Discord–Matator security boundary

The Python process never receives the Discord bot token. Bixie Discord uses its already-authenticated Node.js Discord client to validate the invite, membership, Administrator permission and source structure. It returns a bounded structure snapshot through a bridge bound only to `127.0.0.1`, protected by a random bearer token for the current Bixie process lifetime. This bridge is not a public website API.

If the local bridge is unavailable, `/import` stops and reports the problem. It does not fall back to a public endpoint and never asks the user to paste a Discord bot token.

## 6. Process architecture

Bixie Discord and Bixie Matator run as separate processes inside the same existing Altare application. Matator has its own repository, Python runtime, dependency folder and command registry. It does not import Discord modules or use Discord storage. A second Altare application is not required.

The verified-developer-only Discord control commands are separate from Matator's application commands:

| Discord control command | Action |
| --- | --- |
| `b;ejecutar matator` | Clone or fast-forward update the Matator repository from `main`, prepare isolated Python dependencies and start the process. |
| `b;reload matator` | Stop Matator, update from `main`, refresh its dependencies and restart it. |
| `b;apagar matator` | Stop only Matator; the Discord bot remains online. |

The bridge checks Bixie's verified developer allow-list, prevents overlapping operations, and reports setup failures to the Altare console. Bixie's graceful shutdown also stops the Matator child process.

## 7. Altare environment

Add these protected environment variables to the existing Altare application:

~~~env
MATADOR_TOKEN=
MATADOR_APP_ID=
MATADOR_TEST_SERVER_ID=
MATADOR_ALLOW_GLOBAL_COMMANDS=false
MATADOR_LOG_LEVEL=INFO
MATATOR_HOME=/tmp/bixie-matator
MATATOR_PYTHON=python3
~~~

Python 3.11 or newer is required. `MATATOR_HOME` must be outside the Discord repository. The bridge installs Python packages into the Matator checkout's `.python-deps` directory rather than changing the container's system Python packages.

Keep `MATADOR_TEST_SERVER_ID` configured while developing. The SDK replaces the application's complete command list when it starts; global registration must remain disabled until the full production catalogue has been reviewed and is ready to replace the live list.

Both processes share the Altare container's CPU, memory and filesystem limits. Matator can be stopped or reloaded without stopping the Discord bot.

## 8. Development checks

Run the following from the Bixie Matator repository root:

~~~bash
python -m compileall -q src tests
python -m unittest discover -s tests -v
~~~

Keep command registration scoped to a test server while developing. Test role permissions, role hierarchy, form validation and private interaction responses before enabling production registration.

See the [Matator command reference](https://github.com/michuucrac-max/bixie-matator/blob/main/docs/COMMANDS.md) for feature-module details, the [expanded SDK and API guide](MATADOR_EXTERNAL_REFERENCE.md) for upstream links and compatibility notes, and the [Bixie Matator repository](https://github.com/michuucrac-max/bixie-matator) for the implementation.
