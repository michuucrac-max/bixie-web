# Getting started with Matador bots

This is the official Matador setup guide for creating and testing bot applications. It documents the recommended first-run process and safe test-server registration. The examples use a community-maintained Python SDK; official publication of this guide does not make that SDK an official Matador package.

**Documentation credits:** Theo shared the link to the first Matador SDK reference. **XD thats Me :3** contributed the app-checked permission table, Python command-creation examples and the `STAFF` / `SAFE` policy masks described in the SDK reference.

## 1. Create a bot application

Create an application in the Matador developer portal, open its bot settings and generate a bot token. Keep the token private: anyone who obtains it can control the application.

Do not use a normal user account as a substitute for a bot application. The SDK documentation warns that automating a user account may violate Matador's terms.

## 2. Install the Python SDK

The documented SDK is distributed as `matador-chat`. Python 3.11 or later is required.

~~~bash
python -m pip install "matador-chat[examples]"
~~~

The `examples` extra installs dependencies used by the sample scripts.

## 3. Configure local credentials

Create a local `.env` file and keep it out of version control:

~~~env
MATADOR_TOKEN=your_bot_token
MATADOR_APP_ID=your_application_id
MATADOR_TEST_SERVER_ID=your_test_server_id
~~~

The application ID and test-server ID are optional constructor settings in the Python SDK. Keep production and test credentials separate.

## 4. Start with a small command

~~~python
from matador import Bot

bot = Bot.from_env()

@bot.command("ping", "Check whether the bot responds")
async def ping(ctx):
    await ctx.reply("Pong.")

bot.run()
~~~

The SDK's `Bot.from_env()` reads `BOT_TOKEN` by default. To use the variable name shown above, pass the token explicitly:

~~~python
import os
from matador import Bot

bot = Bot(os.environ["MATADOR_TOKEN"])
~~~

## 5. Use a test server first

The SDK accepts a `test_server` argument:

~~~python
bot = Bot(
    os.environ["MATADOR_TOKEN"],
    app=os.getenv("MATADOR_APP_ID"),
    test_server=os.getenv("MATADOR_TEST_SERVER_ID")
)
~~~

**Important:** starting a bot that has commands replaces the application's complete command list. A test application or a dedicated test server is safer than publishing an incomplete command set to a production application.

Matador supports up to 100 application commands. Build and review the complete list before registering it.

## 6. Understand interaction timing

The initial interaction response must be sent within the documented response window. For work that may take longer, acknowledge it with `wait()` and then edit the response with `edit()`.

Use the native helpers for each component type:

- `@bot.button(id)` for buttons.
- `@bot.menu(id)` for select menus.
- `@bot.form(id)` for forms.
- `@bot.suggest(command)` for autocomplete suggestions.

Validate every submitted value on the server. A visible selector is not an authorisation boundary.

## 7. Keep servers and permissions isolated

Use the server ID supplied by each event or interaction. Store configuration per server, resolve roles and channels inside that server, and check the caller's permissions in the same context. Never infer permission from missing data.

Matador has its own permission bitfield. Do not copy Discord permission numbers into Matador. See the [SDK reference](MATADOR_SDK_REFERENCE.md) for the app-checked mapping and the contributed `STAFF` / `SAFE` example policies.

## 8. Deployment checklist

- Keep tokens in a secret manager or protected environment variables.
- Register the complete command list, not a partial feature group.
- Test buttons, menus, forms and private responses on a test application.
- Test permissions and role hierarchy in a server where changes can be reverted.
- Log HTTP status and error codes, but never log tokens or interaction secrets.
- Respect rate limits and retry only when the API indicates that a retry is appropriate.


## 9. Bixie Matator reference implementation

This section describes **Bixie Matator**, the independent bot implementation in [the Bixie Matator repository](https://github.com/michuucrac-max/bixie-matator). It is a project-specific example, not a list of built-in Matador platform commands.

### Implemented commands

| Command | Purpose | Important behaviour |
| --- | --- | --- |
| `/ping` | Check that the bot responds. | Private reply. |
| `/about` | Explain this Matator instance. | Identifies the Matator implementation as separate from Discord. |
| `/help` | List the available commands. | The list is maintained with the registered catalogue. |
| `/status` | Show runtime status. | Reports process uptime without exposing host details. |
| `/embed` | Open the embed-card editor. | Uses a native Matador form and publishes a Matador card in the channel where the form was opened. |
| `/role-create` | Create a role. | Starts with no permissions; optional permissions must pass the Matator safe allow-list. |
| `/role-rename` | Rename a role. | Uses a native role selector. |
| `/role-delete` | Delete a role. | Requires the explicit `confirm=true` option. |
| `/role-assign` | Assign a role to a member. | Uses native member and role selectors. |
| `/role-remove` | Remove a role from a member. | Uses native member and role selectors. |

The command catalogue is assembled through `commands/registry.py`. Feature modules are registered centrally, and each registered command must have a working handler and tests. Do not treat commands mentioned in a roadmap or another platform's catalogue as implemented Matator commands.

### Embed-card validation

The Bixie `/embed` form accepts a title, description, hexadecimal colour, and one optional name/value field. Its current validation rules are:

- Title: required, up to 256 characters.
- Description: optional, up to 4,000 characters.
- Colour: optional six-digit hexadecimal value; defaults to `#8b5cf6`.
- Field name: up to 256 characters.
- Field value: up to 1,000 characters.
- A field name and value must either both be supplied or both be empty.
- At least a description or one complete field is required in addition to the title.

The publisher uses Matador's `cards` payload with `title`, `text`, `color` and `fields`. It does not use Discord embed builders or Discord message payloads.

### Role permissions and safety

Matator permission bits are not Discord permission bits. In the checked Matator mapping, the two permissions used to authorise Bixie's role-management commands are:

| Permission | Bit index | Decimal mask |
| --- | ---: | ---: |
| Admin | 0 | 1 |
| Manage roles | 2 | 4 |

Role commands require Admin or Manage roles in the interaction context. The handler reads the server ID and caller permission mask from the raw interaction data. If either value is missing or cannot be parsed, the command fails closed and makes no change. The pinned community SDK does not formally guarantee these raw context field names, so verify the payload in the configured test server before production use.

New roles receive no permissions by default. When an optional permission mask is supplied, every enabled bit must be in this conservative allow-list:

| Bit indexes allowed for new roles | Decimal mask |
| --- | ---: |
| 4, 10, 11, 14, 15, 16, 18, 19, 20, 21, 22 | 8,244,240 |

Admin, Manage server, Manage roles, unmapped bit 12 and every unlisted bit are rejected. Matador's API remains responsible for enforcing the bot's own permissions and role hierarchy.

### Running Bixie Matator inside the existing Altare application

Bixie Discord and Bixie Matator run as separate processes in the same existing Altare application. Matator has its own repository, Python runtime, dependency folder and command registry; it does not import Discord modules or use Discord storage. A second Altare application is not required.

The verified-developer-only Discord control commands are separate from Matator's application commands:

| Discord control command | Action |
| --- | --- |
| `b;ejecutar matator` | Clone or fast-forward update the Matator repository from `main`, prepare its isolated Python dependencies and start the process. |
| `b;reload matator` | Stop Matator, update from `main`, refresh its dependencies and restart it. |
| `b;apagar matator` | Stop only the Matator process; the Discord bot remains online. |

The bridge also stops Matator during Bixie's graceful shutdown. These controls are available only to IDs in Bixie's verified developer allow-list.

Use the following protected Altare environment variables:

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

Keep `MATADOR_TEST_SERVER_ID` configured while developing. The SDK replaces the application's complete command list when it starts; global registration must remain disabled until the full production catalogue has been reviewed and is ready to replace the live list. Both processes share the Altare container's CPU, memory and filesystem limits.

For command-by-command implementation notes, see [Bixie Matator's command reference](https://github.com/michuucrac-max/bixie-matator/blob/main/docs/COMMANDS.md).

## Further reading

- [Matador Python SDK reference](MATADOR_SDK_REFERENCE.md)
- [Developer guide](MATADOR_DEVELOPERS.md)
- [Python package on PyPI](https://pypi.org/project/matador-chat/)
- [Original SDK reference](https://matador.bjarnos.dev/matador.html)
