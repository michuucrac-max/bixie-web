# Building bots for Matador

This is an independent, community-maintained reference for building Matador integrations. It is not an official Matador publication and it is not written, published, endorsed, operated or supported by Matador or its team. The `matador-chat` Python SDK is a separate third-party project and explicitly describes itself as unofficial. A member's claim that this guide is official does not establish any affiliation.

**Documentation credits:** Theo shared the link to the first Matador documentation page. **XD thats Me :3** contributed the app-checked permission table, Python command-creation examples and the `STAFF` / `SAFE` permission-policy masks.

For installation and first-run steps, see [MATADOR_SETUP.md](MATADOR_SETUP.md). For SDK classes, methods and permission details, see [MATADOR_SDK_REFERENCE.md](MATADOR_SDK_REFERENCE.md). For the latest external package, REST API, OpenAPI and integration-page links, see [MATADOR_EXTERNAL_REFERENCE.md](MATADOR_EXTERNAL_REFERENCE.md).

## Status and external references

Use the [Python package on PyPI](https://pypi.org/project/matador-chat/), the [Python library documentation](https://matador.bjarnos.dev/), its [source repository](/matador?doc=sdk), the [REST API documentation](https://matador.bjarnos.dev/api/) and the [OpenAPI specification](https://matador.bjarnos.dev/api/openapi.json) as external references. The Matador-hosted [Python integration page](http://matador.chat/i/python) is a platform page, not evidence that any third-party SDK or integration is endorsed.

These notes are maintained independently. The PyPI release history currently lists `matador-chat 0.6.0` (31 December 2026). Its REST/OpenAPI reference is also community-maintained: it is generated from an endpoint audit and is not an official Matador contract. The audit labels incomplete, inferred, refused and untested information; verify the live reference before relying on a route or payload.

## 1. Choose an interface

There are two distinct ways to build an application:

1. The **Python SDK** documented at [matador.bjarnos.dev/matador.html](https://matador.bjarnos.dev/matador.html). It provides a `Bot` class, decorators and resource helpers.
2. The **HTTP API and Gateway**, which an application can use directly with an HTTP client and a WebSocket connection.

The shared SDK reference documents Python. It does not define an official JavaScript SDK or promise compatibility with Discord.js classes. Do not copy Python decorators into JavaScript or assume that Discord endpoints and permissions exist unchanged on Matador.

## 2. Create an application and protect its token

Create a bot application in the Matador developer portal and use the token issued for that application.

For local development, keep credentials in an environment file that is not committed:

~~~env
MATADOR_TOKEN=your_matador_bot_token
MATADOR_APP_ID=your_application_id
MATADOR_TEST_SERVER_ID=your_test_server_id
~~~

Never expose bot tokens, interaction tokens or Authorization headers in logs, screenshots or issue reports.

## 3. Organise a multi-server bot

A useful application structure separates platform transport, feature logic and storage:

~~~text
src/
  transport/
    http-client.js
    gateway.js
    dispatcher.js
  features/
    moderation.js
    community.js
    profiles.js
  storage/
    servers.js
~~~

Keep feature rules separate from raw HTTP and Gateway payloads. Each event or interaction should retain its own server ID.

For every operation:

1. Resolve the current server ID from the event or interaction.
2. Resolve the relevant member, channel or role inside that server.
3. Check the caller's permissions in that same server.
4. Validate the requested action and resource hierarchy.
5. Update only the configuration and cache belonging to that server.

Missing data must be treated as unknown, not as permission. Do not reuse one server's roles or channels as a template for another community.

## 4. Make an authenticated HTTP request

The API uses a bot token in the Authorization header. A basic identity request can be tested with:

~~~bash
curl https://matador.chat/api/v1/bot \
  -H "Authorization: Bot $MATADOR_TOKEN" \
  -H "Accept: application/json"
~~~

A successful identity response confirms HTTP authentication. It does not prove that the Gateway is connected, commands are registered or every resource is available to the application.

The community REST guide uses `https://matador.chat/api/v1` as its base address and documents `Authorization: Bot <token>` for bot requests. Most requests and responses are JSON, but some errors can be plain text, so check `Content-Type` before parsing an error. The documented rate limits include 1,000 bot requests per 20 seconds and 10 messages per 8 seconds in each channel. On HTTP 429, wait for the `Retry-After` value. A webhook has a separate limit of 30 posts per minute.

## 5. Node.js without an official JavaScript SDK

A minimal Node.js client needs:

- an authenticated HTTP client;
- a WebSocket connection to the Gateway;
- a dispatcher that routes events to application handlers.

A small structural example is available in the JavaScript example tab. It illustrates transport separation only; it is not an official Matador package or a complete production client. Add bounded reconnection, rate-limit handling, input validation and structured error handling before using a custom client in production.

## 6. Python SDK commands

The documented decorator is:

~~~python
@bot.command(name, about=None, *, options=(), **fields)
~~~

The SDK documents option types such as text, number, flag, person, channel and role. Optional values may arrive as `None`; handlers should validate both the value and its expected type.

Matador supports up to 100 application commands. Registration replaces the application's command list, so always build and review the complete catalogue before publishing it. Test changes with a separate application or a dedicated test server.

## 7. Messages and components

Do not assume that a payload built for another chat platform can be sent unchanged to Matador. Use the native SDK or API shapes.

The Python SDK documents:

- `@bot.button(id)` and `interaction.argument` for button IDs with suffixes;
- `@bot.menu(id)` and `interaction.values` for selected menu values;
- `@bot.form(id)` and `interaction.options` for submitted form values;
- `@bot.suggest(command)` for autocomplete choices.

Keep component IDs stable, separate them from visible labels, and validate all received arguments server-side.

Use `interaction.update()` when the original component message should change. Use `reply()` when a separate response is required.

The full [interaction API reference](https://matador.bjarnos.dev/api/#/interactions) describes the incoming `INTERACTION` payload and raw response routes. The SDK reference in this guide expands those fields and distinguishes the incoming event kind from a command definition's `chat`, `message` or `person` context.

## 8. Private and long-running responses

Use the SDK's `private=True` field for a private response. Send the initial response within **five seconds**. For longer work, call `wait()` before that deadline and use `edit()` to provide the result within **15 minutes** of the deferred response. The raw API uses `POST /interactions/{interaction_id}/{token}` for the first response, `PATCH` to edit it and `DELETE` to remove it. The `PATCH` route does not accept the initial-only fields `private`, `wait`, `update`, `form` or `choices`.

Do not reveal verification codes, private application data or moderation details in a public channel if a private delivery method fails. Return a safe error instead.

## 9. Gateway events

The SDK reference documents events including:

- `READY`
- `MESSAGE_CREATE` and `MESSAGE_UPDATE`
- `MEMBER_JOIN`, `MEMBER_LEAVE` and `MEMBER_UPDATE`
- `USER_UPDATE`
- `CHANNEL_CREATE` and `CHANNEL_DELETE`
- `SERVER_CREATE`, `SERVER_UPDATE` and `SERVER_DELETE`
- `REACTION_ADD` and `REACTION_REMOVE`
- `VOICE`, `VOICE_END` and `VOICE_MOVE`

The Gateway is documented at `wss://matador.chat/api/v1/gateway`. Each event arrives as JSON with its event name in `t` and its payload in `d`. The initial `READY` event is sent again after reconnecting. The API guide says missed events are not replayed, so the next `READY` is the current snapshot the bot is allowed to see.

Event names in the SDK include messages (`MESSAGE_CREATE`, `MESSAGE_UPDATE`, `MESSAGE_DELETE`, reactions and typing), server/channel changes, member lifecycle, presence, DMs, voice calls and app interactions. The upstream API guide distinguishes events tested with a bot from events only seen in the web client or not tested; do not assume all listed events will be delivered.

Treat `READY` as the initial snapshot supplied by Matador, not as a complete database. It may not contain every member, role or channel. Merge later partial updates without discarding unrelated cached fields.

A leave event may contain only a user ID. If a feature needs the previous member details, retain a suitable snapshot and scope it to the relevant server.

With `matador-chat 0.6.0`, a handler may declare a second parameter named `before` to receive the previous cache value for `SERVER_UPDATE`, `SERVER_DELETE`, `CHANNEL_CREATE`, `CHANNEL_DELETE`, `MEMBER_UPDATE`, `MEMBER_LEAVE`, `USER_UPDATE`, `ME_UPDATE`, `VOICE` or `VOICE_END`. It is `None` when no earlier cache value exists; for other event types it is always `None`. Before using this feature, confirm that the installed dependency is 0.6.0 or newer and run the integration tests.

## 10. Direct messages

The SDK exposes `bot.dms.open(users=[user_id])`, which maps to `POST /dms`. The returned conversation can then be used as the channel for sending a message.

The API audit referenced in this documentation did not complete a successful bot-DM delivery test. Treat the route as requiring live verification with the actual application before depending on it for critical private content.

## 11. Channels, roles and permissions

The SDK exposes resources for channels, roles, members and servers, but a resource name alone does not specify every method or response shape. Confirm an operation before depending on it.

Matador permissions use a native bitfield. Never reuse Discord permission numbers or infer unknown bits. The app-checked mapping and the community-contributed `STAFF` / `SAFE` example policies are in [MATADOR_SDK_REFERENCE.md](MATADOR_SDK_REFERENCE.md).

For private channels and role assignment, verify the full permission mapping and hierarchy. Reject unknown permissions rather than treating them as broader access.

## 12. Media and files

The SDK documents media upload separately from sending a message. A successful upload does not, by itself, publish the media to a channel. Confirm the returned URL and the message payload format before relying on uploaded images or attachments.

## 13. Errors and diagnostics

The documented `ApiError` exposes `status`, `code` and `message`. Log those fields with the route and server ID where appropriate.

Do not log bot tokens, interaction tokens, Authorization headers or private message content. A 403 normally requires a permissions review; repeating the same request will not grant access. Respect rate-limit responses and back off rather than creating repeated requests.

## 14. Test before production

- Use a test application or server.
- Test authentication and the Gateway READY event.
- Test a fast command and a private response.
- Test one button, menu and form.
- Test role and channel operations where changes can be reverted.
- Simulate an expired interaction and a rate-limit response.
- Confirm that command registration does not overwrite the production catalogue with a partial list.

## Community credits

- **Theo** — shared the link to the first Matador SDK documentation page.
- **XD thats Me :3** — supplied the app-checked permission mapping, Python command-creation examples and conservative `STAFF` / `SAFE` role-policy masks.

## Further reading

- [Matador Python SDK reference](MATADOR_SDK_REFERENCE.md)
- [Getting started](MATADOR_SETUP.md)
- [External SDK and API reference](MATADOR_EXTERNAL_REFERENCE.md)
- [Python library documentation](https://matador.bjarnos.dev/)
- [REST API documentation](https://matador.bjarnos.dev/api/)
- [OpenAPI specification](https://matador.bjarnos.dev/api/openapi.json)
- [Matador-hosted Python integration page](http://matador.chat/i/python)
- [Python package](https://pypi.org/project/matador-chat/)
- [SDK source repository](/matador?doc=sdk)
- [Matador-hosted Python integration page](http://matador.chat/i/python)
