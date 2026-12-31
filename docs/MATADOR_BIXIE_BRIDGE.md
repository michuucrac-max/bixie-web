# Bixie Bridge: complete usage and integration guide

> **Project status: 0.4.0 · Early alpha.** This guide is maintained inside the Bixie documentation so users can understand and operate Bixie Bridge without leaving the documentation site. Bixie Bridge is independent community software. It is not affiliated with, sponsored, approved, endorsed or supported by Discord or Matador.

## Start here: what Bridge does

Bixie Bridge is a standalone portability and compatibility toolkit for bot developers. It helps an existing bot move from one platform to another while keeping as much of its application logic as possible.

The intended workflow is:

1. Inspect an existing bot project and identify its SDKs and platform-specific features.
2. Review a compatibility report before changing anything.
3. Select a source API facade and a destination platform driver that actually exist.
4. Adapt the bot's unsupported features and connect the destination credentials.
5. Test the result in a disposable server before using it in production.

Bridge does not make two platforms identical. A familiar method name is not proof that the method has identical behaviour, permissions, events or limits on the destination.

## Two different Bridge features

The name Bridge is used for two related capabilities. They should not be confused.

| Feature | What it does | When to use it |
| --- | --- | --- |
| **Bot portability runtime** | Presents a supported source-SDK-shaped API and sends supported operations to a destination driver. | You want to run a bot on a different platform without rewriting every supported call. |
| **Event translation adapter** | Receives normalized events from one running client, maps them and delivers them through another running client. | You intentionally operate two clients and need selected events or data to cross between them. |

The event adapter is not a whole-bot migration system. Translating a message event successfully does not mean that commands, roles, permissions, databases, scheduled jobs or every other bot feature have been migrated.

Bixie Matator also has a separate message-relay command named `/bridge`. That command connects already-running Discord and Matator channels; it is not the Bixie Bridge toolkit. See the [Matator command examples](MATADOR_EXAMPLES.md) for the relay feature.

## How the portability runtime works

The portability runtime is divided into four layers:

1. **Existing bot application:** owns the bot's business rules, command logic, data model and application-specific storage.
2. **Source-compatible facade:** exposes only the supported subset of the original SDK API.
3. **Bridge runtime:** validates and normalizes requests, events and payloads, and reports unsupported features.
4. **Destination driver:** owns destination authentication, native API calls, Gateway events, rate limits, resource lookup and delivery.

A custom destination needs its own driver. A recognised source SDK does not automatically have a runnable facade, and a callback contract does not automatically provide a connection to every platform.

Keep the application's database and business logic in the application. Bridge should adapt platform operations; it should not silently merge databases, credentials or command registries.

## Current 0.4.0 capabilities

The current source release contains:

- A read-only migration scanner and preflight report.
- Recognition of 18 Discord SDKs across eight language families.
- A partial JavaScript facade for an initial subset of discord.js.
- An initial Python discord.py / Pycord-shaped facade for Matador.
- An early JavaScript Matador REST and Gateway driver.
- Basic message, card/embed, button/menu, channel, role, interaction and command-registration translations.
- Flat Python slash-command support and initial cogs, listeners and extension loading.
- A universal callback-driven connector runtime.
- A streaming attachment-transfer manager for integrations whose native connectors implement both downloads and uploads.
- A scaffold installer that creates a separate Bridge entry file and configuration manifest.
- Versioned event envelopes, explicit permission translators, identity mapping, duplicate detection, lifecycle helpers, diagnostics and keyed task queues.

**Important:** the Matador driver is still early alpha. Its automated tests use mocked transports; that is not live end-to-end verification with a real bot account. The built-in Matador driver does not currently upload files or attachments. The generic transfer manager needs a native source downloader and destination uploader supplied by the integration.

## Requirements and package availability

| Component | Requirement |
| --- | --- |
| JavaScript runtime | Node.js 22 or newer |
| Python runtime | Python 3.11 or newer |
| Python Matador facade | Optional Matador SDK dependency in the supported 0.5.x line |
| JavaScript Gateway transport | Optional WebSocket dependency |
| Destination access | A bot application and destination credentials for the selected platform |

The first public npm and PyPI registry releases have not been published in the current 0.4.0 project documentation. Do not assume that `npm install bixie-bridge`, `pip install bixie-bridge` or `npx bixie-bridge` can currently retrieve a registry release.

For local development, install from an already obtained Bixie Bridge package directory. The examples below assume that the bot folder and the Bridge folder are siblings.

### Install for Node.js

Run this from the bot project's directory:

~~~bash
npm install ../bixie-bridge
~~~

The Matador Gateway driver uses the optional `ws` dependency. A custom destination driver can be used instead.

### Install the Python Matador facade

Use the same virtual environment that starts the bot. The Bridge facade uses the familiar top-level `discord` import namespace, which conflicts with the original discord.py / Pycord distributions. Remove the conflicting distribution before installing the Bridge Matador extra:

~~~bash
python -m pip uninstall -y discord.py py-cord
python -m pip install "../bixie-bridge[matador]"
~~~

Do not install the facade into one Python environment and then start the bot with another. The optional Matador dependency is constrained to `matador-chat>=0.5.0,<0.6.0`.

## Command-line interface

The CLI has four commands: `install`, `inspect`, `migrate` and `doctor`. While working from a local source directory, call the JavaScript CLI directly:

~~~bash
node ../bixie-bridge/src/cli.js help
~~~

| Command | Purpose | Changes the inspected project? |
| --- | --- | --- |
| `install` | Creates a separate Bridge config and entry-file scaffold. | Creates new scaffold files; existing files are kept unless `--force` is supplied. |
| `inspect` | Scans source code and dependency manifests and prints a compatibility report. | No. |
| `migrate` | Runs a directional migration preflight. | No, unless the supported `--apply` mode is explicitly requested. |
| `doctor` | Checks local project files and basic environment configuration offline. | No. |

### Generate the separate Bridge files

~~~bash
node ../bixie-bridge/src/cli.js install . --from discord --to matador --language javascript
~~~

Use `--language python` or `--language both` when generating the corresponding entry files. The installer creates:

- `bixie-bridge.config.json`: source and destination platform names, transfer limits and MIME-filter settings.
- `bixie-bridge.js` or `bixie-bridge.py`: a separate entry point for the host application.

Existing files are not overwritten by default. Use `--force` only when you deliberately intend to replace generated files. The scaffold does not contain bot tokens and does not start either platform client.

### Inspect a project

~~~bash
node ../bixie-bridge/src/cli.js inspect .
node ../bixie-bridge/src/cli.js inspect . --json --report bridge-report.json
~~~

The scanner reads common source files and dependency manifests. It recognises common SDK names, imports and API patterns, then groups findings into compatibility categories. It does not execute scanned source code, contact a platform Gateway, install dependencies or prove that a bot can run.

### Run migration preflight

~~~bash
node ../bixie-bridge/src/cli.js migrate --from discord --to matador .
node ../bixie-bridge/src/cli.js migrate --from matador --to discord .
~~~

The default mode is read-only. The source and destination must be different supported platform identifiers. If the detected SDK does not match the requested source, review the report's warning before proceeding.

### Run the offline project doctor

~~~bash
node ../bixie-bridge/src/cli.js doctor .
node ../bixie-bridge/src/cli.js doctor . --json --report bridge-doctor.json
~~~

The doctor checks whether the selected directory exists, whether available project manifests can be read, the declared Node engine where applicable, and whether `BIXIE_BRIDGE_TARGET` is set in the CLI process. It does not inspect a running bot, verify a Gateway session, test live permissions or contact Matador.

### About automatic preparation

The opt-in `migrate --apply` mode currently supports one narrow path: a JavaScript project detected as discord.js migrating to Matador. It backs up changed source files and `package.json` under `.bixie-bridge-backups/`, rewrites recognised imports and may create `.env.bridge.example` if that file does not already exist.

It does **not** rewrite every API call, install packages, run the bot, modify the real `.env`, update lockfiles, migrate a database or translate business logic. The current preparer adds a source-hosted package dependency to the manifest; review that dependency and select the appropriate package distribution for your environment before installing. The operation is not a general-purpose migration engine.

## JavaScript compatibility facade

The JavaScript facade is exposed through `bixie-bridge/discord` and provides a partial discord.js-shaped API.

A local installation lets a basic bot import the facade:

~~~js
import { Client, GatewayIntentBits, SlashCommandBuilder } from "bixie-bridge/discord";

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
});

client.on("messageCreate", async message => {
  if (!message.author?.bot && message.content === "!ping") {
    await message.reply("Pong from Matador.");
  }
});

await client.login(process.env.MATADOR_BOT_TOKEN);
~~~

Select Matador with this environment setting:

~~~env
BIXIE_BRIDGE_TARGET=matador
MATADOR_BOT_TOKEN=store-this-in-your-secret-manager
~~~

The value passed to `client.login` must be a Matador bot token. Do not reuse a Discord token as though the credentials were interchangeable. The token variable's name in the original project may remain unchanged, but its secret value must belong to the destination application.

### JavaScript slash commands

The initial command builder supports a limited subset of slash-command definitions. A simple command can be registered like this:

~~~js
const ping = new SlashCommandBuilder()
  .setName("ping")
  .setDescription("Check whether the bot is online");

await client.application.commands.set([ping]);
~~~

The driver checks the existing command definitions before creating missing commands. Its normal server scope is per discovered server; it does not replace the entire command list or delete conflicting commands.

The facade preserves only the package entry points it implements. Imports from other Discord packages, voice libraries, REST helper packages or unimplemented SDK modules still require manual adaptation.

## Python discord.py / Pycord-shaped facade

The Python facade provides an initial subset of `discord.Client` and `commands.Bot`. The following example uses a prefix command and a simple embed:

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

@bot.command()
async def status(ctx):
    card = discord.Embed(
        title="Bixie Bridge",
        description="The Python compatibility facade is running.",
        color=0x7755CC,
    )
    await ctx.send(embed=card)

bot.run(os.environ["MATADOR_BOT_TOKEN"])
~~~

The familiar `discord.Intents` object preserves source-facing names; it does not configure Matador portal permissions. Enable the Matador Message Content setting for the bot if prefix commands need to read message text.

### Python flat slash commands

The initial `discord.app_commands` layer supports flat application commands, basic typed options, choices and interaction replies. Register commands in `setup_hook`:

~~~python
import os
import discord
from discord import app_commands
from discord.ext import commands

class ExampleBot(commands.Bot):
    async def setup_hook(self):
        # Bridge waits until Gateway READY, then discovers joined servers.
        await self.tree.sync()

bot = ExampleBot(
    command_prefix="!",
    intents=discord.Intents.default(),
)

@bot.tree.command(name="hello", description="Say hello")
@app_commands.describe(name="The person to greet")
async def hello(interaction: discord.Interaction, name: str):
    await interaction.response.send_message("Hello, " + name + "!")

bot.run(os.environ["MATADOR_BOT_TOKEN"])
~~~

The current facade does not implement nested command groups, context menus or autocomplete. More complex interaction flows need a destination-specific implementation.

### Cogs, listeners and extensions

The Python compatibility layer includes an initial implementation of basic cogs, listener methods and asynchronous extensions. A small cog can look like this:

~~~python
from discord.ext import commands

class UtilityCog(commands.Cog):
    @commands.command()
    async def hello(self, ctx):
        await ctx.send("Hello from a cog!")

    @commands.Cog.listener()
    async def on_ready(self):
        print("Utility cog ready")

async def setup(bot):
    await bot.add_cog(UtilityCog())
~~~

Basic extension loading and unloading are supported. Extension dependency management, background task loops and the complete discord.py extension lifecycle are not included.

### Persistent buttons and single-select menus

The initial UI facade supports persistent views with explicit IDs, basic buttons and single-select menus. A persistent view must use `timeout=None` and stable custom IDs. Re-register persistent callbacks when the bot restarts so that existing messages can still be handled.

Modals, multi-select menus, advanced component state, every button style and all Discord interaction semantics are not implemented.

## Multi-server operation and command safety

The Matador Gateway driver discovers the servers visible to the bot when the Gateway becomes ready. A normal multi-server installation does not require hard-coded server IDs.

- Existing joined servers are discovered from the connection's ready state.
- A server joined later is detected through its server-create event and receives supported command definitions.
- Command definitions are created individually within each server scope.
- Existing commands are checked before creation; Bridge does not use a whole-list replacement call to remove or overwrite a server's commands.
- Global command creation is not an automatic fallback.
- Development allow-lists can be set with `MATADOR_TEST_SERVER_IDS` or `MATADOR_TEST_SERVER_ID`. These are optional restrictions for testing, not normal production configuration.

The Python facade also forwards native Matador sharding. Run one process for each shard index with the same total shard count. Each shard owns its local server cache; only shard zero writes the shared application-command definitions to prevent duplicate registrations.

## Supported SDKs and actual runtime coverage

The scanner can recognise the following source SDK families. **Recognition means assessment only unless a runtime facade is explicitly listed.**

| Language | Recognised source SDKs | Runtime state |
| --- | --- | --- |
| JavaScript / TypeScript | discord.js, Eris, Discordeno | Partial discord.js facade; Eris and Discordeno are scan-only. |
| Python | discord.py, Pycord, Nextcord, Disnake, Hikari, Interactions.py | Partial discord.py / Pycord facade; the other SDKs are scan-only. |
| Java / Kotlin | JDA, Discord4J | Scan-only; no JVM facade. |
| C# | Discord.Net, DSharpPlus | Scan-only; no .NET facade. |
| Go | DiscordGo | Scan-only; no Go facade. |
| Rust | Serenity, Twilight | Scan-only; no Rust facade. |
| PHP | DiscordPHP | Scan-only; no PHP facade. |
| Lua | Discordia | Scan-only; no Lua facade. |

### Runtime feature matrix

| Feature | Current status | Notes |
| --- | --- | --- |
| Basic client lifecycle and ready events | Partial | Implemented through the available facades and destination driver. |
| Text message send, reply, edit and delete | Partial | Supported message operations and objects are not identical to the source SDK. |
| Simple embeds and cards | Partial | Titles, descriptions, colour and simple fields. |
| Basic buttons and single-select menus | Partial | Custom IDs and basic callbacks; not every component layout or state. |
| Channel and category operations | Partial | Basic kinds and fields; platform-specific settings and permission overwrites need review. |
| Role create, update and delete | Partial | Explicitly mapped fields and permissions only. |
| Member role add/remove | Partial | Depends on destination permissions and driver support. |
| Flat slash commands | Partial | Basic builders/options and safe per-server creation. |
| Interaction reply, defer, edit and delete | Partial | Public follow-up is sent as a separate channel message, not tied to the original interaction. |
| Private interaction follow-up | Unsupported | No verified equivalent in the current facade. |
| Attachments in the built-in Matador driver | Unsupported | The universal transfer manager requires custom native upload/download callbacks. |
| Voice, stage audio and voice connections | Unsupported | No general cross-platform voice runtime. |
| Webhooks and thread operations | Unsupported | Require dedicated destination implementations. |
| Full permission resolution and channel overwrites | Review required | A bit translator is not a replacement for native role hierarchy and overwrite resolution. |
| Context menus, nested command groups and autocomplete | Unsupported | Not in the current Python facade. |
| Modals, advanced views and complex component flows | Unsupported | Require manual adaptation. |
| Background task loops | Unsupported | Use the host application's own task system. |

The current source support is intentionally narrower than the scanner's catalogue. Always base a migration decision on the runtime matrix, not just on a detected package name.

## Universal connectors and custom platforms

The universal runtime lets an integration connect native clients through explicit callbacks. It does not automatically connect to every platform.

The generated entry point uses `createBridge()` with a source connector and a target connector:

~~~js
import { createBridge } from "bixie-bridge";
import { sourceDriver, targetDriver } from "./platform-drivers.js";

const bridge = createBridge({
  source: sourceDriver,
  target: targetDriver
});

await bridge.connect();

// During controlled shutdown:
await bridge.disconnect();
~~~

The source connector is responsible for connecting to its native SDK, forwarding normalized events and downloading source attachments when enabled. The target connector is responsible for connecting to the destination, resolving destination resources, translating payloads, delivering events and uploading attachments when enabled.

The connector contract uses these operations:

| Source connector | Target connector |
| --- | --- |
| `connect({ onEvent })` | `connect()` |
| `disconnect()` | `disconnect()` |
| `downloadAttachment(attachment, context)` | `resolveTarget(sourceRef, event)` |
| — | `translate(event, targetRef)` |
| — | `deliver(context)` |
| — | `uploadAttachment(details)` |

When attachment transfer is enabled, both native download and upload callbacks are required. If the destination platform has no verified uploader in the current driver, the integration must supply one or disable attachment transfer.

## Event translation adapter

The SDK-neutral adapter is useful when two native clients already exist and an application wants to forward selected events between them.

Its shared building blocks include:

- A versioned JSON event envelope.
- Role, channel, permission and message translators.
- An identity map for platform resource IDs that do not match.
- A duplicate-event guard with a configurable time-to-live.
- A callback-driven adapter that validates, maps, translates and delivers events.
- Lifecycle helpers for server changes, member joins/updates/leaves and reaction add/remove events.

A typical flow is:

1. The source native client receives an event.
2. The host serializes only the fields required by the destination.
3. Bridge validates the protocol envelope and checks for duplicates.
4. The host resolves the matching destination server/channel/resource.
5. A translator maps supported data and returns warnings for fields that cannot be preserved.
6. The target connector delivers the translated payload.

The event router's connection state is not the same as the native Gateway state; the router does not own the platform clients.

### Minimal JavaScript event-router example

This example demonstrates the adapter contract. Replace the delivery callback with the host application's real destination API call:

~~~js
import {
  BridgeAdapter,
  serverLifecycleEvent,
  KeyedTaskQueue
} from "bixie-bridge";

const queue = new KeyedTaskQueue({
  minIntervalMs: 50,
  maxPendingPerKey: 100,
  maxPendingTotal: 1000
});

const bridge = new BridgeAdapter({
  sourcePlatform: "discord",
  targetPlatform: "matador",
  queue,
  resolveTarget: async () => ({
    platform: "matador",
    server_id: "destination-server",
    resource_type: "server",
    resource_id: "destination-server"
  }),
  translate: async event => ({
    payload: { server: event.payload.server },
    warnings: []
  }),
  deliver: async context => {
    await sendToMatador(context.target.server_id, context.translation.payload);
    return { accepted: true };
  }
});

const event = serverLifecycleEvent("discord", "server.updated", {
  id: "source-server",
  name: "Example community"
});

const result = await bridge.handle(event);
console.log(result, bridge.diagnostics());
~~~

The example's §sendToMatador§ callback belongs to the host application; Bridge does not invent or supply a destination credential or transport for a custom integration.

### Minimal Python event-router example

~~~python
import asyncio
from bixie_bridge import BridgeAdapter, KeyedTaskQueue, server_lifecycle_event

async def main():
    queue = KeyedTaskQueue(
        min_interval_seconds=0.05,
        max_pending_per_key=100,
        max_pending_total=1000,
    )

    async def resolve_target(source, event):
        return {
            "platform": "matador",
            "server_id": "destination-server",
            "resource_type": "server",
            "resource_id": "destination-server",
        }

    async def translate(event, target):
        return {
            "payload": {"server": event["payload"]["server"]},
            "warnings": [],
        }

    async def deliver(context):
        # Replace this with the host application's authenticated API call.
        print("Would deliver", context["event"]["event_type"])
        return {"accepted": True}

    bridge = BridgeAdapter(
        source_platform="discord",
        target_platform="matador",
        resolve_target=resolve_target,
        translate=translate,
        deliver=deliver,
        queue=queue,
    )

    event = server_lifecycle_event(
        "discord",
        "server.updated",
        {"id": "source-server", "name": "Example community"},
    )
    print(await bridge.handle(event))
    print(bridge.diagnostics())

asyncio.run(main())
~~~

These examples show event routing, not a complete portable bot. The host still owns native client connections, resource mapping, storage and actual delivery.

## File and attachment transfer

Version 0.4.0 includes a generic streaming transfer manager. Native connectors still own authenticated downloads and uploads.

Default safety limits:

| Limit | Default |
| --- | ---: |
| Maximum size of one file | 25 MiB |
| Maximum total per message | 50 MiB |
| Maximum files per message | 10 |
| Retry count | 1 |
| Initial retry delay | 250 ms |

The transfer manager validates filenames, MIME types and declared sizes. It can apply an allowed-MIME filter, stream data instead of requiring the complete file in memory, calculate SHA-256 checksums and use idempotency information to avoid accidental duplicate transfers. The limits can be configured within validated bounds.

Retries are limited to transient/retryable failures. Do not blindly retry every failed upload: the remote platform may have accepted a request even when the client did not receive its response.

**Matador driver limitation:** the current built-in Matador REST/Gateway driver explicitly rejects file and attachment payloads. The generic transfer layer is available to custom connectors; it does not mean built-in Matador uploads are already working.

## Diagnostics, logs and queues

### Live driver diagnostics

The JavaScript Matador driver exposes a credential-safe diagnostic snapshot:

~~~js
const report = driver.diagnostics();

console.log(report.connection.status);
console.log(report.servers.count);
console.log(report.channels.count);
console.log(report.queue);
~~~

The report includes connection state, discovered server/channel counts, recent event and log labels, command-sync status, retry counters and API queue depth. It deliberately excludes tokens, authorization headers and message contents.

The Python package provides matching diagnostic helpers. A diagnostic snapshot is not a live health check unless it is built from a live driver/client state.

### Python logging

~~~python
from bixie_bridge import configure_logging

configure_logging("INFO")
# Use "DEBUG" temporarily when investigating a development issue.
~~~

The Python facade uses the `bixie_bridge` logger. Callback failures are logged; one failing event listener should not prevent unrelated listeners from running.

### Keyed task queues

A keyed task queue serializes work for the same destination key, commonly a server, while allowing different keys to progress independently. It supports FIFO ordering at equal priority, priority handling, pacing and bounded pending work.

~~~js
import { KeyedTaskQueue } from "bixie-bridge";

const queue = new KeyedTaskQueue({
  minIntervalMs: 100,
  maxPendingPerKey: 500,
  maxPendingTotal: 10000
});

await queue.run("destination-server-id", async () => {
  await deliverMessage();
});

console.log(queue.snapshot());
~~~

These queues are in-memory, not durable job storage. Pending work is lost when the process exits. Use a persistent queue in the host application for work that must survive restarts, then call Bridge when a job is claimed.

### Rate limits and reconnects

The JavaScript Matador driver sends periodic Gateway heartbeats and attempts reconnects after unexpected disconnects, using bounded backoff. Transient startup failures are retried; invalid credentials are surfaced rather than hidden.

The HTTP driver honours `Retry-After` on rate-limit responses. Transient GET failures and GET server errors can be retried within configured limits. A rate-limit response can be retried for any method; other write-method server errors are not blindly retried because the remote operation may already have succeeded.

## Permission mapping

Permission numbers are not portable between platforms. Bridge uses explicit known mappings and reports permissions that do not have a verified equivalent.

For permission evaluation, pass an **effective permission bitfield already resolved by the native platform SDK**:

~~~js
import { evaluatePermissions } from "bixie-bridge";

const result = evaluatePermissions(
  "discord",
  effectiveMemberPermissions,
  requiredPermissionMask
);

if (!result.allowed) {
  console.log("Missing capabilities:", result.missing);
}
~~~

The helper does not calculate role hierarchy, administrator shortcuts, channel overwrites, membership inheritance or provider-specific permission resolution. Do not pass a raw role permission mask and treat it as the member's final effective permissions. Unsupported bits must remain visible and must never be silently converted into broader access.

## Security, credentials and data ownership

- Store destination tokens in environment variables or a secret manager.
- Never place tokens in the generated Bridge configuration, event envelopes, source files, migration reports or logs.
- Keep source and destination credentials separate.
- The scanner reads project source and dependency manifests; it does not execute the inspected bot.
- The default inspection and migration-preflight operations are read-only.
- Review every proposed migration change and keep a restorable backup.
- Test in a disposable server before connecting a migrated bot to a production community.
- Do not let a compatibility layer silently change the application's primary database, storage ownership or command registry.
- Review permissions in the destination platform; similarly named permissions are not automatically equivalent.

Bridge diagnostics are designed to omit credentials and message contents, but host callbacks and application logging remain the host developer's responsibility.

## Troubleshooting

| Symptom | Likely reason | What to check |
| --- | --- | --- |
| The package cannot be installed by name | The public npm/PyPI release is not published in the current 0.4.0 documentation. | Use the local package directory supplied for development; do not assume a registry package exists. |
| Python imports the wrong `discord` package | discord.py or Pycord is still installed in the active environment. | Remove the conflicting distribution and reinstall the Bridge Matador extra in the bot's virtual environment. |
| Gateway authentication fails | The token belongs to the wrong platform, is invalid or lacks destination access. | Use the Matador bot token and inspect the redacted connection error. |
| Prefix commands do not receive message text | The destination portal setting is disabled or the bot lacks access. | Enable Matador Message Content where the platform requires it. |
| Slash commands do not appear | Gateway READY has not arrived, the bot is not in the expected server, or command sync is restricted by a test allow-list. | Check diagnostics and command-sync logs; verify the server is discovered. |
| An existing command is reported as a conflict | The destination already has a command with a conflicting definition. | Review the command manually; Bridge does not delete or replace it automatically. |
| A feature is detected but fails at runtime | The scanner recognises the source pattern but the relevant runtime facade is partial or absent. | Consult the runtime matrix and implement a destination-specific adapter. |
| An attachment is rejected | The built-in Matador driver has no verified uploader, or a custom transfer limit/filter was reached. | Supply native connector callbacks or disable that transfer path. |
| A queue stops after a restart | The queue is in-memory and not persistent. | Store durable jobs in the host application and re-enqueue them after restart. |
| A permission conversion fails | The requested bit has no verified mapping. | Review destination permissions; do not substitute a broader permission. |

## Recommended migration checklist

- [ ] Identify the bot's actual SDK and versions from its manifests.
- [ ] Run `inspect` and save the report.
- [ ] Separate scan-only detections from implemented runtime facades.
- [ ] List features that need manual replacement: voice, webhooks, attachments, advanced components, permissions and provider-specific APIs.
- [ ] Obtain the correct Bridge package distribution and install it in the bot's runtime environment.
- [ ] Configure destination credentials outside source control.
- [ ] Review command registration and test-server scope before syncing.
- [ ] Test messages, commands, roles, channels and event callbacks in a disposable server.
- [ ] Verify logs, reconnection and queue behaviour.
- [ ] Keep the original bot, database and configuration available for rollback.

## Version and dependency reference

| Item | Current source requirement |
| --- | --- |
| Bixie Bridge package | 0.4.0 · Early alpha |
| Node.js | 22 or newer |
| Python | 3.11 or newer |
| JavaScript WebSocket transport | Optional `ws` 8.x dependency |
| Python Matador SDK | `matador-chat>=0.5.0,<0.6.0` |
| Tested Node.js CI lines | 22, 24 and 26 |
| Tested Python CI lines | 3.11, 3.12, 3.13 and 3.14 |

A source version number is not proof that a registry package has been published. Keep the package version, runtime requirement and installed distribution aligned.

## Attribution and licence

Bixie Bridge is released under the MIT License. Preserve its copyright and licence notices when redistributing it. The project attribution is **credits to nachikiu and ellie**. This is a public contributor acknowledgement, not a hidden runtime dependency.

This guide describes the current community implementation. It is not an official Discord or Matador publication, a guarantee of full SDK compatibility or legal advice.