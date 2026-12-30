# Bixie Bridge: installation, migration and use

> **Independent project notice.** Bixie Bridge is an open-source community toolkit maintained separately from Bixie Matator. It is not affiliated with, sponsored, approved, endorsed or supported by Discord or Matador. Their names identify compatible platforms only.

## First, distinguish the two Bridge features

- **Bixie Bridge toolkit** — the standalone library and CLI in the [bixie-bridge repository](https://github.com/michuucrac-max/bixie-bridge). It helps developers inspect a bot and run supported Discord-shaped code against Matador using compatibility facades and a destination driver.
- **Bixie Relay (/bridge)** — the message relay command inside Bixie Matator. It links a running Discord channel to a running Matator channel. It does not migrate a bot's source code.

This guide is about the standalone toolkit. For the Matator message relay, use the [Matator command examples](EXAMPLES.md).

## Project links

| Resource | Link |
| --- | --- |
| Source repository | [michuucrac-max/bixie-bridge](https://github.com/michuucrac-max/bixie-bridge) |
| Main guide | [README](https://github.com/michuucrac-max/bixie-bridge#readme) |
| Integration and installation | [INTEGRATION.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/docs/INTEGRATION.md) |
| Migration workflow | [MIGRATION.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/docs/MIGRATION.md) |
| Compatibility matrix | [COMPATIBILITY.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/docs/COMPATIBILITY.md) |
| Supported framework detection | [FRAMEWORKS.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/docs/FRAMEWORKS.md) |
| Operations, logs and queues | [OPERATIONS.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/docs/OPERATIONS.md) |
| Licence and attribution | [MIT License](https://github.com/michuucrac-max/bixie-bridge/blob/main/LICENSE) · [Credits](https://github.com/michuucrac-max/bixie-bridge/blob/main/CREDITS.md) |

## Current capabilities and limits

The current source version is **0.3.0 (early alpha)**. It includes a read-only scanner and migration preflight, recognition of 18 Discord SDKs across eight language families, a partial JavaScript facade for a subset of discord.js, an initial Python discord.py / Pycord-shaped facade for Matador, and an early JavaScript Matador REST/Gateway driver.

Selected message, simple card/embed, channel, role, button/menu, interaction and command-registration paths have initial translations. Framework detection is for assessment only unless the compatibility matrix explicitly lists a runtime facade.

Bridge is **not** a complete drop-in replacement for discord.js or discord.py. The Matador driver has mocked-transport tests; live end-to-end validation against a real bot account is still outstanding. Voice, attachments, webhooks, advanced components, full permission-resolution parity and several SDK runtimes are not implemented. Always check the compatibility matrix before planning a migration.

## Requirements and installation

- Node.js 22 or newer for the JavaScript CLI/facade.
- Python 3.11 or newer for the Python facade.
- A Matador bot application and its own Matador bot token when using Matador as the destination.

The npm and PyPI registry releases are not published in the current source documentation. Install from the GitHub checkout instead of assuming that a registry package is available.

### Clone the repository

~~~bash
git clone https://github.com/michuucrac-max/bixie-bridge.git
cd bixie-bridge
npm install
npm test
~~~

### Install into an existing Node.js bot

From the bot project's directory, install the local checkout. The example assumes the Bridge folder sits next to the bot folder:

~~~bash
npm install ../bixie-bridge
~~~

### Install the Python Matador facade

Use the same virtual environment that runs the bot. The compatibility package shares the top-level discord import namespace with discord.py and Pycord, so remove the conflicting distribution before installing the Bridge facade:

~~~bash
python -m pip uninstall -y discord.py py-cord
cd ../bixie-bridge
python -m pip install ".[matador]"
~~~

Return to the bot project before starting it. Do not install Bridge into a different Python environment from the one that runs the bot.

## JavaScript: run a discord.js-shaped bot on Matador

The initial facade is imported from the bixie-bridge/discord entry point. Select Matador as the destination and provide a **Matador bot token**, not a Discord token:

~~~env
BIXIE_BRIDGE_TARGET=matador
MATADOR_BOT_TOKEN=replace_with_your_matador_token
~~~

~~~js
import { Client, GatewayIntentBits } from "bixie-bridge/discord";

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

client.on("messageCreate", message => {
  if (!message.author?.bot && message.content === "!ping") {
    message.reply("Pong from Matador!");
  }
});

await client.login(process.env.MATADOR_BOT_TOKEN);
~~~

This example uses only the initial supported surface. Check [COMPATIBILITY.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/docs/COMPATIBILITY.md) before relying on other discord.js classes or methods.

## Python: run a discord.py-shaped bot on Matador

Install the optional Matador dependency from the Bridge checkout, then use the compatibility imports:

~~~python
import os
import discord
from discord.ext import commands

bot = commands.Bot(
    command_prefix="!",
    intents=discord.Intents.default(),
)

@bot.event
async def on_ready():
    print("Connected as", bot.user.name)

@bot.command()
async def ping(ctx):
    await ctx.reply("Pong from Matador!")

bot.run(os.environ["MATADOR_BOT_TOKEN"])
~~~

Enable the Matador Message Content setting in the developer portal if the bot needs prefix commands that read message text. The intents object is a compatibility surface; it does not change portal-side Matador permissions.

For slash commands, see the maintained [Python app-command example](https://github.com/michuucrac-max/bixie-bridge/blob/main/examples/discordpy-app-commands.py).

## Inspect a bot before changing it

Run the CLI against the existing bot project. When the npm release is not available, call the CLI script from the local checkout:

~~~bash
node ../bixie-bridge/src/cli.js inspect .
node ../bixie-bridge/src/cli.js inspect . --json --report bridge-report.json
node ../bixie-bridge/src/cli.js migrate --from discord --to matador .
~~~

The normal scan and migration preflight are **read-only**. They report detected SDKs and classify features as partial, requiring manual review, or unsupported. Detection does not prove that a runtime adapter exists.

An opt-in preparation mode currently supports the JavaScript Discord.js-to-Matador path:

~~~bash
node ../bixie-bridge/src/cli.js migrate --from discord --to matador . --apply
~~~

Review the report and keep a backup before using --apply. The current codemod backs up changed files, updates supported imports and package metadata, and creates an example environment file when needed. It does not install dependencies, run the bot, edit the real .env, or update lockfiles. It is not a general API rewrite.

## Multi-server behaviour and testing

The Matador Gateway driver discovers servers visible to the bot when the Gateway becomes ready. Normal multi-server operation does not require hard-coded server IDs. Optional test-server allow-lists remain available for controlled development runs. A server joined later is detected and receives supported command registrations.

Start in a disposable test server and review the full command set before production. Bridge creates supported command definitions individually; it does not replace the application's entire command list. Keep the original source project and a rollback copy.

## Security and operations

- Keep the Matador token in an environment variable or secret manager. Never commit it, print it, or paste it into logs.
- Keep Discord credentials and Matador credentials separate. A bot migrated to Matador must authenticate with a Matador token.
- The scanner reads source and dependency manifests; it does not execute scanned source files.
- Review all proposed changes before using --apply.
- Unsupported operations should fail visibly. A successful scan is not proof of a successful migration.
- Check permission conversions carefully; platform permission bitfields are not interchangeable.
- Logs and diagnostics are designed to omit credentials and message contents, but review your own callbacks and host logging too.

## Attribution and licence

Bixie Bridge is released under the **MIT License**. Keep the copyright and licence notices when redistributing it. The project credits Nachikiu and Ellie in [CREDITS.md](https://github.com/michuucrac-max/bixie-bridge/blob/main/CREDITS.md). That credit is an attribution notice, not a hidden runtime dependency.

This is project documentation, not legal advice or a guarantee of compatibility with every bot or platform version.