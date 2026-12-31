# External Matador references and integration guide

> **Unofficial community documentation.** This guide and Bixie Matator are independent projects. They are not created, published, endorsed, operated or supported by Matador or its team. A member describing Bixie Matator as official does not make that statement true and does not establish an affiliation.

## External links

| Resource | Link | What it is |
| --- | --- | --- |
| Python package | [matador-chat on PyPI](https://pypi.org/project/matador-chat/) | Distribution and release metadata for the third-party async Python library. |
| Python library documentation | [matador.bjarnos.dev](https://matador.bjarnos.dev/) | API reference for the `matador-chat` package, maintained outside Bixie. |
| Library source | [Bjarnos/matador-chat](/matador?doc=sdk) | Source code, examples and release workflow for the community-maintained package. |
| REST API documentation | [Matador REST API reference](https://matador.bjarnos.dev/api/) | External reference for HTTP routes and payloads. |
| Interaction reference | [Interactions section](https://matador.bjarnos.dev/api/#/interactions) | Gateway interaction fields, response timing and the raw POST, PATCH and DELETE response routes. |
| REST API specification | [OpenAPI JSON](https://matador.bjarnos.dev/api/openapi.json) | Machine-readable API description for tools that support OpenAPI. |
| Matador-hosted integration page | [matador.chat/i/python](http://matador.chat/i/python) | The platform-hosted page supplied for this Python integration. A hosted page is not proof that Bixie or the SDK is endorsed by Matador. |

The PyPI project page and upstream source explicitly describe `matador-chat` as unofficial and not made by or connected to Matador. The Python documentation and REST reference are hosted on the SDK maintainer's documentation domain, not on Bixie's website.

The [interactions reference](https://matador.bjarnos.dev/api/#/interactions) documents the `INTERACTION` event, its context fields, the five-second initial-response deadline, the deferred-response window and the raw response routes. Its companion API audit is unofficial and marks the endpoint list as last checked on 30 December 2026; unknown or untested behaviour must remain labelled as such.

## Keep the three layers separate

1. **Matador platform:** the chat service, its developer portal, bot applications, HTTP API and Gateway.
2. **`matador-chat`:** a third-party Python client library that wraps parts of the platform API and Gateway. It is not an official Matador SDK.
3. **Bixie Matator:** Bixie's own independent application, commands, process controls and Discord-to-Matador importer. It uses the third-party library; it is not a built-in Matador feature.

Do not describe Bixie Matator as an official Matador bot, official integration, partner product or platform-supported tool. Do not use a server member's claim, nickname, role, badge or message as evidence of endorsement. Only a verifiable statement from Matador itself could establish an official relationship.

## Installing the Python library

The package requires Python 3.11 or newer. The basic installation command is:

```bash
python -m pip install matador-chat
```

The upstream project also documents optional extras such as `examples` and `voice`. Bixie Matator does not currently enable the voice extra, and an upstream feature must not be presented as a Bixie feature unless it is implemented and tested here.

Create a bot application and generate its bot token through the Matador developer portal. Keep the token in an environment variable or secret manager; never commit it, print it in logs or paste it into a support request.

## Minimal SDK pattern

The upstream library exposes a `Bot` client, decorators for commands and events, resource groups, and interaction helpers. A small illustrative pattern is:

```python
from matador import Bot

bot = Bot(
    token="YOUR_MATADOR_BOT_TOKEN",
    test_server="YOUR_TEST_SERVER_ID",
)

@bot.command("ping", "Check whether the bot responds")
async def ping(interaction):
    await interaction.reply("Pong.", private=True)

@bot.on("MESSAGE_CREATE")
async def on_message(message):
    if message.get("content") == "ping":
        await message.reply("pong")

bot.run()
```

This is an upstream SDK example, not a copy of Bixie Matator's application entry point. Bixie reads its own configuration and registers its command catalogue in `src/bixie_matator/`; do not paste a standalone example over that code.

## Command registration: important behaviour

The upstream SDK documents that starting a bot with command definitions replaces the application's entire command list. It does not simply append one command. Use `test_server="..."` or a separate test application while developing. Before global registration, review the complete catalogue and ensure it is ready to replace the existing list.

For message events, the upstream project notes that reading messages which do not mention the bot may require enabling the Message content setting in the developer portal. Only enable the intent when the feature genuinely needs it.

Keep interaction handlers responsive. The SDK reference documents a short initial response window; acknowledge longer work with `interaction.wait()` and then complete it with `interaction.edit()`. Validate every submitted option, button ID, menu value and form field on the server.

## SDK surface and what it means

The upstream package listing describes the following helpers and features:

| SDK area | Capabilities described upstream | Implementation note |
| --- | --- | --- |
| Messages | Send, edit, delete, react, list and search. | Check the selected channel, permissions and message payload before using a write operation. |
| Channels and threads | Create, edit, delete, typing indicators and pinning. | Channel and thread identifiers must belong to the current server or conversation. |
| Members and roles | Add, kick, ban, add roles and create roles. | These are separate Matador permissions; never copy Discord permission constants. |
| Servers, invites and events | Edit, create and list resources. | Check the exact operation and server context in the API documentation. |
| Webhooks and files | Create/send/edit webhook messages and upload files. | An upload is not the same as sending a message that contains the uploaded file. |
| Bot account and cache | Edit the bot's name, picture and status; read cached server/channel/role/member data. | Cached data may be incomplete or stale; do not treat cache presence as proof of permission. |
| Components | Cards, buttons, menus, forms and command suggestions. | Validate component IDs, option values and submitted form fields on the server. |
| Contextual commands | Person and message commands exposed from the Matador Apps menu. | These handlers receive different target data from ordinary slash commands; inspect the real interaction before relying on it. |
| Gateway helpers | Event listeners and wait-for helpers for messages and interactions. | Reconnect behaviour and event payloads should be tested against the bot's own application. |

The upstream project documents optional capabilities; some are used by Bixie Matator and others are not:

- **Voice:** the package provides a voice extra (install with `pip install "matador-chat[voice]"`) for connecting and playing audio. This is an upstream capability, not a Bixie Matator feature.
- **Sharding:** larger bots can run multiple processes/connections. The upstream guide notes that only shard zero registers the command list. Bixie Matator currently runs as one separately managed process.
- **Normal-user account automation:** the package exposes a `SelfBot` class, but the upstream project warns that bot accounts should be created in the developer portal and that automating a normal user account can result in a ban. Bixie Matator is a bot application and does not use `SelfBot`.

**OAuth is implemented by Bixie Matator for its optional web dashboard.** The dashboard uses the SDK's `OAuthApp` with the `identify` and `servers` scopes. It runs inside the Matator child process on a private localhost listener and is exposed through Bixie's existing web route at `/matator/`. It validates the OAuth state and verifier, uses HTTP-only cookies, refreshes access tokens, limits the visible server list to servers the signed-in user owns or can administer, and requires a CSRF token for changes. This is a project-specific implementation of the SDK OAuth flow; it does not make Bixie Matator an official Matador integration or imply that every upstream OAuth feature is implemented. See [Bixie Matator implementation and operations](BIXIE_MATATOR.md) for its Altare variables and exact callback URL.

These are library capabilities, not a promise that every method is available to every bot or that Bixie currently implements every capability. The platform may reject an operation because the bot lacks access, permissions, hierarchy or a supported payload field. The version pinned by a project can also lag behind the live upstream documentation.

An SDK helper name is not a REST route. Check the REST API documentation or OpenAPI specification for the actual HTTP path, method, parameters, request body and response schema. Do not infer route names from helper names or copy Discord endpoint shapes.

Where the SDK does not expose a documented operation, its source describes a low-level request helper. Use it only after confirming the route and payload in the API reference:

```python
result = await bot.request(
    "GET",
    "/channels/{}/pins",
    channel_id,
)
```

## REST API and Gateway

The upstream Python client uses the Matador API base under `https://matador.chat/api/v1` and connects to the platform Gateway. A direct HTTP integration must use the authentication scheme and request shapes documented by the REST API reference; do not reuse Discord tokens or headers.

The SDK's `ApiError` exposes an HTTP status, an optional error code and a human-readable message. Treat `401` and `403` as authentication or permission failures, validate the bot's server access and role hierarchy, and do not repeat a rejected action blindly. Respect rate-limit responses and their retry information.

A successful HTTP identity request does not by itself prove that the Gateway is connected, commands are registered or all features are permitted. Verify each layer independently.

## Current Bixie Matator compatibility

The Bixie Matator repository currently declares `matador-chat>=0.5.0,<0.6.0` in `pyproject.toml` and `requirements.txt`. This is its current integration range, not a guarantee that every newer or older SDK release is compatible. The online reference may describe methods outside the version pinned by Bixie Matator. Do not assume that a method documented by the latest upstream page exists in the version pinned by Bixie.

Before changing the dependency range, check the upstream release notes and source, update the integration deliberately, and run the full Bixie Matator test suite against the proposed version. This documentation update does not upgrade the dependency or claim compatibility with every current SDK release.

### Commands currently registered by Bixie Matator

| Command | Current purpose |
| --- | --- |
| `/ping` | Private response confirming the bot is responding. |
| `/about` | Identifies this independent Bixie Matator instance. |
| `/help` | Lists the registered Bixie Matator commands. |
| `/status` | Reports process status and uptime without exposing host details. |
| `/embed` | Opens the native Matador card form and publishes the validated result. |
| `/role-create` | Creates a role with no permissions by default and a restricted allow-list for optional bits. |
| `/role-rename` | Renames a selected role after a permission check. |
| `/role-delete` | Deletes a selected role only after explicit confirmation and a permission check. |
| `/role-assign` | Assigns a selected role after a permission check. |
| `/role-remove` | Removes a selected role after a permission check. |
| `/import` | Imports supported Discord roles, channels and permission mappings after a private preview and confirmation. |

This table describes the Bixie repository's current registered commands, not every Matador command or SDK capability. See [Bixie Matator implementation and operations](BIXIE_MATATOR.md) and the [Bixie Matator command source](/matador?doc=examples) for implementation-specific details.

## Security and account rules

- Use a bot application and bot token created in the Matador developer portal.
- Do not use a normal user account as a substitute for a bot. The upstream project warns that automating normal accounts can lead to account restrictions under Matador's terms.
- Keep Matador and Discord tokens separate. The Matador Python process must never receive the Discord bot token.
- Keep credentials in protected environment variables and redact tokens, interaction tokens and Authorization headers from logs.
- Keep command registration limited to a test server during development.
- Treat unknown permission bits, unverified interaction fields and undocumented payload properties as unsupported. Fail closed and test on a disposable server.
- Do not present the SDK's optional `SelfBot`, voice or sharding features as Bixie functionality unless Bixie explicitly implements and tests them.

## Where to report a problem

- **Bixie Matator command, deployment or importer issue:** report it to the Bixie project maintainers in the [Bixie Matator repository](/matador?doc=bixie).
- **`matador-chat` installation, wrapper or library bug:** check the [upstream source repository](/matador?doc=sdk) and its issue tracker.
- **Matador platform account, service, API permission or policy issue:** use Matador's own support or developer channels. Bixie cannot speak for Matador or promise platform support.

## References and last verification

The links above are external resources maintained outside Bixie. Check the upstream pages before relying on version-specific details. PyPI and the upstream source were reviewed on 30 December 2026.