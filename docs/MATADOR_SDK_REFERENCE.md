# Matador Python SDK reference

> The first Matador SDK reference was shared by **Theo**: [Matador SDK reference](https://matador.bjarnos.dev/). This is an external, community-maintained reference, not an official Matador publication. The `matador-chat` Python SDK is unofficial, is not made by, connected to, endorsed by or supported by Matador, and is not presented as an official Matador package. This guide is also independent and is not a complete API specification. A member's description of this library as official does not change that status.
>
> **Documentation contribution:** **XD thats Me :3** supplied the Matador permission table checked in the app, Python command-creation examples, and the `STAFF` / `SAFE` permission-policy masks explained below.

## External references

- [Python package on PyPI](https://pypi.org/project/matador-chat/)
- [Python library documentation](https://matador.bjarnos.dev/)
- [Library source](/matador?doc=sdk)
- [REST API documentation](https://matador.bjarnos.dev/api/)
- [OpenAPI specification](https://matador.bjarnos.dev/api/openapi.json)
- [Matador-hosted Python integration page](http://matador.chat/i/python)

For a consolidated explanation of these links and version-compatibility notes, see [MATADOR_EXTERNAL_REFERENCE.md](MATADOR_EXTERNAL_REFERENCE.md).

## 1. How to read this guide

The linked page documents the Python package imported as `matador`. Its main types include:

- `ApiError`: an exception returned by the API.
- `Bot`: a client for an application created in the developer portal.
- `Interaction`: the context for a command, button, menu, form or suggestion.
- `SelfBot`: a client that signs in as a normal user account.

The reference also lists resources inherited from `matador.core.Core`, including `messages`, `channels`, `threads`, `dms`, `voice`, `files`, `servers`, `members`, `roles`, `events`, `invites` and `hooks`.

A resource name is not a complete REST specification. Do not invent HTTP paths, parameters or response fields merely because they resemble Discord's API. Use the labels below:

- **Documented:** the method, property or behaviour appears in the shared SDK reference or source.
- **Example:** illustrative code showing how a documented SDK method may be used.
- **Needs live verification:** an API call that has not been confirmed with a bot application in a live Matador server.

## 2. Installation and credentials

The third-party project distributes the Python package `matador-chat`. Its current documentation is external to this guide; check the dependency version pinned by your application before using a newer method:

```bash
python -m pip install "matador-chat[examples]"
```

The `examples` extra installs dependencies used by the sample project, including `python-dotenv`. The examples target Python 3.11 or later.

Use a bot token created in the Matador developer portal. Keep it in a local environment file:

```env
MATADOR_TOKEN=your_bot_token
MATADOR_TEST_SERVER_ID=your_test_server_id
```

Never commit the environment file or paste a token into logs, screenshots or messages. A Discord token and a Matador token are separate credentials.

The documented constructor is:

```python
Bot(token, *, app=None, test_server=None, **options)
```

The `test_server` argument limits command registration to one server while developing. Use a test application or test server before publishing a complete command list to production.

## 3. The Bot class

A `Bot` instance exposes:

- `commands`: command registration resources.
- `interactions`: interaction response resources.
- `app`: the application associated with the bot.
- `test_server`: the configured test server.

The documented `me()` method obtains the application and the bot user:

```python
await bot.me()
```

### Command registration replaces the list

The `Bot.command` reference warns that starting a bot replaces the application's entire command list. It is not a series of independent additions.

Before production registration:

1. Declare the complete set of commands.
2. Test with `test_server="YOUR_TEST_SERVER_ID"`.
3. Inspect the list that Matador receives.
4. Publish globally only when the list is complete.
5. Do not start a partial test bot against the production application.

## 4. Commands and options

The documented decorator is:

```python
@bot.command(name, about=None, *, options=(), **fields)
```

Each option is a dictionary with these documented fields:

| Field | Purpose |
|---|---|
| `name` | Option identifier. |
| `about` | Short description. |
| `kind` | `text`, `number`, `flag`, `person`, `channel` or `role`. |
| `required` | Whether the option must be supplied. |
| `choices` | A list of allowed values. |
| `suggest` | Requests suggestions while the person types. |

An omitted option is passed to the handler as `None`, unless the handler provides a default value.

Example:

```python
@bot.command(
    "report",
    "Create a report for the team",
    options=[
        {"name": "title", "about": "Report title", "kind": "text", "required": True},
        {"name": "priority", "about": "Report priority", "kind": "number", "choices": [1, 2, 3]},
        {"name": "anonymous", "about": "Hide the author's name", "kind": "flag"}
    ]
)
async def report(interaction, title, priority=None, anonymous=None):
    priority = 2 if priority is None else priority
    anonymous = False if anonymous is None else anonymous
    await interaction.reply(
        f"Report received: {title}. Priority: {priority}. Anonymous: {anonymous}.",
        private=True
    )
```

The SDK also documents `kind="message"` and `kind="person"` for contextual commands. The complete target payload is not described in that section. Inspect a real interaction before building a handler that depends on the target object.

For ordinary commands, omit `kind`. Do not send `kind="chat"` by analogy with Discord.js.

## 5. Interaction responses

Commands, buttons, menus, forms and suggestion handlers receive an `Interaction` object. The gateway sends this as an `INTERACTION` event inside its usual `t` / `d` envelope.

### Interaction event and fields

The API reference describes these fields in the event payload. Fields such as `options`, `typing`, `values`, `message` and `target` depend on the interaction type; do not expect every field to be populated for every event.

| Payload field | Meaning |
|---|---|
| `id` | Unique interaction ID. |
| `token` | Credential used with the interaction response route. Treat it as a secret. |
| `app_id` | The application that received the interaction. |
| `kind` | Common event kinds: `command`, `button`, `menu`, `form` or `suggest`. |
| `name` | Command name, or the component ID for a button, menu or form. |
| `options` | Values supplied to a command or form. The API notes numbers remain numbers and other values are text. |
| `typing` | For suggestions, the name of the option currently being typed. |
| `values` | Selected menu values. |
| `user` | The `User` who invoked the interaction. |
| `permissions` | The invoking user's permission context. Its exact type and nullability are not fully specified. |
| `server_id`, `channel_id` | The server and channel context, where present. |
| `message` | The message containing the component, or the message from which a contextual command was invoked; it may be `null`. |
| `target` | The person targeted by a contextual person command; it may be `null`. |

The Python wrapper exposes `bot`, `data`, `id`, `token`, `kind`, `name`, `options`, `typing`, `values`, `user`, `server_id`, `message` and `target`. It also exposes `channel_id` and `argument` as convenience properties. The extra API fields `app_id` and `permissions` remain available in `interaction.data`; they are not separate top-level attributes on the current wrapper.

The SDK currently normalises `options` into a dictionary. Its implementation accepts the documented object form and also tolerates a list of named values. Treat that list support as SDK-side compatibility behaviour, not as a guarantee that every raw API client will receive both formats.

### Do not confuse event kind with command kind

The API's incoming `INTERACTION.kind` describes the event being handled. In the command registry, the optional `kind` field describes where a command appears:

| Command definition kind | Where it appears |
|---|---|
| Omitted / ordinary command | The typed command interface (`chat`). |
| `message` | The context menu of a message. Read the selected message from `interaction.message`. |
| `person` | The context menu of a person. Read the selected person from `interaction.target`. |

The Python SDK routes `button`, `menu`, `form` and `suggest` to their component handlers. Other incoming kinds are handled as commands. Do not infer the command's registered context-menu kind solely from the incoming event's `kind` field.

### Response methods

- `answer(**fields)`: low-level response using the interaction response fields.
- `reply(content=None, **fields)`: sends a new response.
- `wait(**fields)`: acknowledges that work is in progress.
- `update(content=None, **fields)`: changes the message that contained the component.
- `show_form(id, title, fields)`: opens a form.
- `suggest(choices)`: returns autocomplete choices.
- `edit(content=None, **fields)`: edits the bot's response, including the real answer after `wait()`.
- `delete()`: deletes the bot's response.

Use `private=True` for a response visible only to the person who invoked the interaction. A private response is not the same as a public message containing sensitive data.

### Response timing

The first response must be sent within **five seconds** of receiving the interaction. For longer work, call `wait()` before the deadline, then send the real result with `edit()` within **15 minutes** of the deferred response.

```python
import asyncio

@bot.command("status", "Check the service")
async def status(interaction):
    await interaction.wait(content="Checking the service…")
    await asyncio.sleep(1)  # Replace this with the actual asynchronous operation.
    await interaction.edit(content="The service is available.")
```

Do not start slow network work, database jobs or long processing before acknowledging the interaction. If the response window expires, the interaction token may no longer be usable.

### Raw REST response routes

The API reference also documents the underlying HTTP lifecycle. The Python SDK wraps these routes through `bot.interactions` and the `Interaction` helper methods.

| Method and route | Purpose | Documented body and result |
|---|---|---|
| `POST /interactions/{interaction_id}/{token}` | Send the initial response. | Accepts `content`, `cards`, `buttons`, `menus`, `private`, `wait`, `update`, `form` and `choices`. The reference reports HTTP 200 and a `Message` or `null` (null for forms and suggestions). |
| `PATCH /interactions/{interaction_id}/{token}` | Edit the response. | Accepts `content`, `cards`, `buttons` and `menus`; returns a `Message` (HTTP 200). |
| `DELETE /interactions/{interaction_id}/{token}` | Delete the response. | No request body; returns an empty response (HTTP 204). |
| `POST /interactions/{interaction_id}/form` | Submit the values from a form. | The route is listed, but the audit only observed an expired-form refusal. Its successful direct-call contract is not confirmed; let the SDK handle submitted form interactions. |

Important differences between the routes:

- `private`, `wait`, `update`, `form` and `choices` are initial-`POST` options. They are not documented as fields for the `PATCH` route.
- `wait: true` is the deferred acknowledgement; the later `PATCH` carries the real response.
- `update: true` changes the message the component is attached to instead of creating a separate response.
- `form` opens a form; `choices` is a list of text suggestions.
- The API audit says uploaded `files` are ignored in interaction responses. Do not assume the `files` argument accepted by ordinary message sending works here.
- The interaction ID and token are in the URL path. Never log or share the token, and redact the full path from request logs.

The current SDK methods map to the routes as follows: `answer()` and `reply()` use the initial `POST`; `wait()`, `update()`, `show_form()` and `suggest()` also use that initial-response route with their respective fields; `edit()` uses `PATCH`; and `delete()` uses `DELETE`.

Use `reply()` for a separate answer, `update()` to change the original component message, and `edit()` to change an answer already sent by the bot. These methods are not interchangeable.

The raw API contract is unofficial and is marked as last checked on 30 December 2026 by the upstream API audit. Treat unspecified fields, nullability and untested behaviour as unknown; verify them with a test application before depending on them.

## 6. Buttons

The documented decorator is:

```python
@bot.button("vote")
async def vote(interaction):
    choice = interaction.argument
    if choice not in {"yes", "no"}:
        await interaction.reply("Invalid option.", private=True)
        return
    await interaction.reply("Your answer: " + choice, private=True)
```

A handler registered for `"vote"` also receives IDs such as `"vote:yes"` and `"vote:no"`. The part after the colon is available as `interaction.argument`.

To edit the original component message, use `update()`:

```python
@bot.button("close")
async def close_panel(interaction):
    await interaction.update("Panel closed.")
```

Treat component IDs as stable internal identifiers. Validate the argument instead of relying on the visible button label.

### Waiting for an interaction directly

For a one-off flow, `bot.wait_for_interaction(id, check=..., timeout=...)` can wait for a matching button, menu or form interaction:

```python
press = await bot.wait_for_interaction(
    "confirm",
    check=lambda item: item.user["id"] == interaction.user["id"],
    timeout=60
)
await press.reply("You confirmed the action.", private=True)
```

A registered `wait_for_interaction()` waiter consumes the matching event; it is not also sent to the corresponding `@bot.button`, `@bot.menu` or `@bot.form` handler. The code that receives the waiter result must answer it. If the timeout expires, the SDK raises `TimeoutError`. Keep the predicate specific to the invoking user and relevant server.

## 7. Menus

The documented decorator is `@bot.menu(id)`. Selected items arrive in `interaction.values`.

```python
@bot.command("sections", "Choose a section")
async def sections(interaction):
    await interaction.reply(
        "Select a section:",
        menus=[{
            "id": "section-picker",
            "hint": "Choose a section",
            "choices": [
                {"value": "community", "label": "Community"},
                {"value": "security", "label": "Security"},
                {"value": "tools", "label": "Tools"}
            ]
        }]
    )

@bot.menu("section-picker")
async def section_selected(interaction):
    allowed = {"community", "security", "tools"}
    selected = [value for value in interaction.values if value in allowed]
    if not selected:
        await interaction.reply("Select a valid section.", private=True)
        return
    await interaction.reply("Selected: " + ", ".join(selected), private=True)
```

Validate every submitted value on the server. A selector is not an authorisation boundary.

## 8. Forms

The documented decorator is `@bot.form(id)`. Open a form with `interaction.show_form(id, title, fields)`. The reference shows fields with an `id`, `label` and optional `long` property; submitted values are available through `interaction.options`. The API interaction guide says every field in a form must be filled in; do not present a field as optional unless a later live test or updated reference confirms that behaviour.

```python
@bot.command("feedback", "Send feedback")
async def feedback(interaction):
    await interaction.show_form(
        "feedback-form",
        "Send feedback",
        [{"id": "comment", "label": "What would you like to tell us?", "long": True}]
    )

@bot.form("feedback-form")
async def receive_feedback(interaction):
    comment = str(interaction.options.get("comment") or "").strip()
    if not comment:
        await interaction.reply("The comment is empty.", private=True)
        return
    if len(comment) > 2000:
        await interaction.reply("The comment is too long.", private=True)
        return
    await interaction.reply("Your feedback has been received.", private=True)
```

Do not assume additional form properties are supported unless the installed SDK version or a live response confirms them.

## 9. Suggestions

The bot has a `suggest(command)` handler and an interaction has `suggest(choices)`. Enable suggestions on a text option with `"suggest": True`.

```python
@bot.command(
    "lookup",
    "Find a section",
    options=[{"name": "query", "about": "Section name", "kind": "text", "suggest": True}]
)
async def lookup(interaction, query):
    await interaction.reply("Searching for: " + str(query), private=True)

@bot.suggest("lookup")
async def lookup_suggestions(interaction):
    await interaction.suggest(["community", "security", "tickets", "tools"])
```

Suggestions improve the interface; they do not replace server-side validation.

## 10. Gateway events and lifecycle

The SDK's `Core.on` reference lists these member events:

- `MEMBER_JOIN`
- `MEMBER_LEAVE`
- `MEMBER_UPDATE`

It also lists message, reaction, user, channel, server, typing and voice events.

The documented member event shapes include:

| Event | Useful fields |
|---|---|
| `MEMBER_JOIN` | `server_id`, `member` |
| `MEMBER_UPDATE` | `server_id`, `member` |
| `MEMBER_LEAVE` | `server_id`, `user_id` |

For joins and updates, the member object contains the user information. A leave event may only provide the user ID. Preserve the previous member snapshot if the handler needs to send a farewell or compare state.

```python
@bot.on("MEMBER_JOIN")
async def member_joined(data):
    member = data.get("member") or {}
    user = member.get("user") or {}
    print("Member joined:", user.get("id"), "server:", data.get("server_id"))

@bot.on("MEMBER_LEAVE")
async def member_left(data):
    print("Member left:", data.get("user_id"), "server:", data.get("server_id"))
```

The reference also lists `dispatch`, `prepare`, `me`, `on`, `listen`, `start`, `cancel_handlers`, `run` and `close`. The SDK may call `prepare()` more than once during reconnects; make its work idempotent.

## 11. Direct messages

The Python SDK exposes a `dms` resource. Its documented method is:

```python
dm = await bot.dms.open(users=[user_id])
```

The resource source maps this to `POST /dms` with a `users` array. Send a message to the returned conversation using the messages resource.

**Live verification caveat:** the API audit referenced during preparation did not complete a successful bot-DM delivery test. Confirm this route with the actual application before relying on it for critical private content. Do not disclose private information in a public channel if DM delivery fails.

## 12. ApiError

The documented exception exposes:

| Field | Meaning |
|---|---|
| `status` | HTTP status, such as `403`. |
| `code` | Short API error code, such as `forbidden`, or `None`. |
| `message` | Human-readable explanation. |

Do not retry every error. A `403` generally requires a permission check. Respect rate-limit responses and do not log authorisation headers or tokens.

## 13. Resources inherited from Core

The reference lists these resource groups:

| Resource | Area |
|---|---|
| `messages` | Messages |
| `channels` | Channels |
| `threads` | Threads |
| `dms` | Direct messages |
| `voice` | Voice |
| `files` | Files and media |
| `servers` | Servers |
| `members` | Members |
| `roles` | Roles |
| `events` | Events |
| `invites` | Invites |
| `hooks` | Hooks |
| `http` | HTTP client |

The resource list is an inventory, not a promise that every operation is available to bots. For example, the API source documents `Dms.open`, but the bot DM flow still needs a live test. Inspect the installed package and confirm the operation before relying on it.

## 14. Permissions

Matador has its own permission bitfield. **Do not copy Discord's permission numbers or assume the two systems are compatible.**

The first column below is the **bit index**. The decimal value is the actual single-bit permission mask, calculated as `1 << bit_index`. For example, bit 11 is the mask `2048`; the number `11` by itself is not the permission mask.

The mapping below was supplied by **XD thats Me :3** and checked in the Matador app. Bit 12 is not assigned a confirmed permission name. Its mathematical mask is shown for reference only; do not treat it as a usable permission.

| Permission | Bit index | Decimal mask |
|---|---:|---:|
| Admin | 0 | 1 |
| Manage server | 1 | 2 |
| Manage roles | 2 | 4 |
| Manage channels | 3 | 8 |
| Create invites | 4 | 16 |
| Kick members | 5 | 32 |
| Ban members | 6 | 64 |
| Time out members | 7 | 128 |
| View audit log | 8 | 256 |
| Manage webhooks | 9 | 512 |
| View channel | 10 | 1,024 |
| Send messages | 11 | 2,048 |
| Unmapped — no confirmed name | 12 | 4,096 (unmapped) |
| Manage messages | 13 | 8,192 |
| Embed links | 14 | 16,384 |
| Attach files | 15 | 32,768 |
| Read history | 16 | 65,536 |
| Mention everyone | 17 | 131,072 |
| Add reactions | 18 | 262,144 |
| Use app commands | 19 | 524,288 |
| Connect | 20 | 1,048,576 |
| Speak | 21 | 2,097,152 |
| Share screen and camera | 22 | 4,194,304 |
| Mute members | 23 | 8,388,608 |
| Move members | 24 | 16,777,216 |
| Manage events | 25 | 33,554,432 |
| Manage nicknames | 26 | 67,108,864 |

### Python permission masks

This example preserves the permission groups shared by the contributor. The mapping dictionary is keyed by **bit index**, while the constants are **bit masks**.

```python
# Matador permission bit positions, checked in the app.
PERMISSIONS = {
    0: 'Admin', 1: 'Manage server', 2: 'Manage roles', 3: 'Manage channels', 4: 'Create invites',
    5: 'Kick members', 6: 'Ban members', 7: 'Time out members', 8: 'View audit log', 9: 'Manage webhooks',
    10: 'View channel', 11: 'Send messages', 13: 'Manage messages', 14: 'Embed links',
    15: 'Attach files', 16: 'Read history', 17: 'Mention everyone', 18: 'Add reactions',
    19: 'Use app commands', 20: 'Connect', 21: 'Speak', 22: 'Share screen and camera',
    23: 'Mute members', 24: 'Move members', 25: 'Manage events', 26: 'Manage nicknames',
}

ADMIN, SERVER, ROLES, CHANNELS = (1 << bit for bit in (0, 1, 2, 3))
KICK, BAN, TIMEOUT, AUDIT, WEBHOOKS = (1 << bit for bit in (5, 6, 7, 8, 9))
SEND, MESSAGES = 1 << 11, 1 << 13

# Local policy: members with any of these bits are treated as staff.
# This is a bot/community policy, not a built-in Matador 'staff' flag.
STAFF = (
    ADMIN | SERVER | ROLES | CHANNELS | KICK | BAN | TIMEOUT | AUDIT | WEBHOOKS | MESSAGES
    | (1 << 23) | (1 << 24)  # mute and move members in voice
)

# Only these permissions are allowed on roles the bot is permitted to grant.
# Unlisted bits, including future bits and unmapped bit 12, are rejected.
SAFE = sum(1 << bit for bit in (4, 10, 11, 14, 15, 16, 18, 19, 20, 21, 22))


def is_staff(permission_mask: int) -> bool:
    return bool(permission_mask & STAFF)


def contains_only_safe_permissions(permission_mask: int) -> bool:
    return (permission_mask & ~SAFE) == 0
```

Combine permissions with bitwise OR (`|`). Check whether a permission is present with bitwise AND (`&`). For a conservative role-assignment policy, reject a role whenever `contains_only_safe_permissions(mask)` returns `False`.

**Important:** `STAFF` and `SAFE` are community-supplied policy groupings, not native Matador permission categories. `STAFF` identifies permissions that this example treats as staff-level. `SAFE` is an allow-list for role permissions a bot may grant. It deliberately excludes unmapped and unlisted bits; update it only after a permission has been identified and checked. Do not silently add unknown bits to the allow-list.

Bit 12 remains unmapped in the supplied table. Do not invent a permission name for it or map it to a broader capability.
## 15. SelfBot and account safety

The SDK reference includes `SelfBot`, but also warns that automating a normal user account can violate Matador's terms and lead to a ban. Use `Bot` with an application token from the developer portal. Do not use a user account to avoid creating a bot application.

## 16. Adapting a Discord bot

| Discord concept | Matador approach | What to check |
|---|---|---|
| Slash command | `@bot.command(...)` | Map the command and its options. |
| String option | `kind="text"` | Validate length and content. |
| Integer or number | `kind="number"` | Validate ranges. |
| Boolean | `kind="flag"` | Handle `None` when omitted. |
| User option | `kind="person"` | Inspect the object or ID received. |
| Channel option | `kind="channel"` | Check the channel belongs to the current server. |
| Role option | `kind="role"` | Use Matador's own permission model. |
| Button | `@bot.button(id)` | Keep IDs stable and validate arguments. |
| Select menu | `@bot.menu(id)` | Validate selected values. |
| Modal | `@bot.form(id)` | Validate submitted fields. |
| Autocomplete | `@bot.suggest(command)` | Return only relevant options. |
| Private reply | `private=True` | Do not copy Discord flags. |
| Deferred response | `wait()` then `edit()` | Respect the response window. |

Business logic can be shared when the platform interface is explicit. Platform clients, events, components, command registries, permissions and API payloads must remain separate.

## 17. Multi-server design

For a multi-server bot:

1. Preserve the server ID from every event and interaction.
2. Store each server's configuration under its own server ID.
3. Check the caller's permissions in the server where the command was used.
4. Keep each server's channels, roles and members separate.
5. Treat missing data as unknown, not as permission.
6. Keep test registration separate from the global application catalogue.

Each Matador server has its own channels, roles and permission context. Do not assume that resource IDs or structures can be reused across communities.

## 18. Confirmed behaviour and open questions

| Area | Status |
|---|---|
| Python `Bot` and `Interaction` | Documented in the shared SDK reference. |
| Commands, buttons, menus, forms and suggestions | Documented. |
| Five-second initial interaction window | Documented. |
| Member lifecycle events | Documented: `MEMBER_JOIN`, `MEMBER_LEAVE`, `MEMBER_UPDATE`. |
| `dms.open(users=[...])` | Present in the SDK source; bot DM delivery still needs a live test. |
| Full REST endpoint list | Not provided by the SDK reference page. |
| Every response schema | Not exhaustively documented. |
| Discord permission equivalences | Not provided; use Matador's native bitfield. |
| Official JavaScript SDK | Not documented by this Python reference. |

## 19. Recommended tests before production

- [ ] Use a test bot application and test server.
- [ ] Confirm the complete command catalogue before global registration.
- [ ] Test a command with no options and each option type used by the project.
- [ ] Test optional values arriving as `None`.
- [ ] Test valid and invalid button arguments.
- [ ] Test menus with valid and invalid values.
- [ ] Open a form and validate its contents.
- [ ] Test suggestions and then execute the selected command.
- [ ] Test a private interaction response.
- [ ] Test `wait()` followed by `edit()`.
- [ ] Test `dms.open` with the actual bot application.
- [ ] Test `MEMBER_JOIN`, `MEMBER_LEAVE` and `MEMBER_UPDATE` in a test server.
- [ ] Reconnect the Gateway and check that `prepare()` does not duplicate work.
- [ ] Test role, channel and permission operations in a server where changes can be reverted.

Syntax checks do not prove that a token works, that a bot has permission or that every endpoint is available to the application.

## 20. Community credits

- **Theo** — shared the link to the first Matador SDK documentation page, which provided the starting reference for this guide.
- **XD thats Me :3** — supplied the app-checked Matador permission table, the Python command-creation examples, and the `STAFF` / `SAFE` policy masks reproduced and explained in this guide.

The contributors are credited only for the material they supplied. This guide is an independent community reference, not an official Matador publication. It summarises the documented SDK surface and community-checked notes; it does not replace the upstream library documentation or claim that the community-maintained Python package is an official Matador SDK.

## Further reading

- [Matador Python library documentation](https://matador.bjarnos.dev/)
- [Developer guide](MATADOR_DEVELOPERS.md)
- [Getting started](MATADOR_SETUP.md)
- [Python example](examples/matador/python-bot.py)
- [Node.js example](examples/matador/node-bot.mjs)
- [Python package](https://pypi.org/project/matador-chat/)
