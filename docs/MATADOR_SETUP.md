# Getting started with Matador bots

This is an independent, community-maintained setup guide for creating and testing Matador bot applications. It is not an official Matador publication and is not endorsed or supported by Matador. The examples use the third-party `matador-chat` Python SDK, which explicitly describes itself as unofficial. A member's claim that this guide is official does not establish an affiliation.

**Documentation credits:** Theo shared the link to the first Matador SDK reference. **XD thats Me :3** contributed the app-checked permission table, Python command-creation examples and the `STAFF` / `SAFE` policy masks described in the SDK reference.

## External references

- [Python package on PyPI](https://pypi.org/project/matador-chat/)
- [Python library documentation](https://matador.bjarnos.dev/)
- [Library source](/matador?doc=sdk)
- [REST API documentation](https://matador.bjarnos.dev/api/)
- [OpenAPI specification](https://matador.bjarnos.dev/api/openapi.json)
- [Matador-hosted Python integration page](http://matador.chat/i/python)

The package is maintained outside this guide. Its current PyPI release and the online documentation may be newer than the dependency version pinned by an application. See [MATADOR_EXTERNAL_REFERENCE.md](MATADOR_EXTERNAL_REFERENCE.md) for the compatibility note.

## 1. Create a bot application

Create an application in the Matador developer portal, open its bot settings and generate a bot token. Keep the token private: anyone who obtains it can control the application.

Do not use a normal user account as a substitute for a bot application. The SDK documentation warns that automating a user account may violate Matador's terms.

## 2. Install the Python SDK

The documented SDK is distributed as `matador-chat`. PyPI currently lists version **0.6.0**, published on 31 December 2026. Python 3.11 or later is required.

~~~bash
python -m pip install matador-chat
~~~

The base package declares `aiohttp>=3.9`. Optional extras are `examples` (adds `python-dotenv`) and `voice` (adds `aiortc>=1.10`). Install `matador-chat[examples]` only when running examples that load a local `.env` file. An existing application may pin a different version range; inspect its dependency file and run its tests before changing that pin.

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

The SDK's `Bot.from_env()` reads `BOT_TOKEN` first and falls back to `MATADOR_TOKEN`. To use the variable name shown above, pass the token explicitly if you need a different variable:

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



## Further reading

- [Matador Python SDK reference](MATADOR_SDK_REFERENCE.md)
- [Developer guide](MATADOR_DEVELOPERS.md)
- [Python package on PyPI](https://pypi.org/project/matador-chat/)
- [Original SDK reference](https://matador.bjarnos.dev/matador.html)
- [REST API and OpenAPI compatibility notes](MATADOR_EXTERNAL_REFERENCE.md)
