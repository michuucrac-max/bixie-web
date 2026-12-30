# Bixie Matator: command examples and quick translations

> **UNOFFICIAL COMMUNITY DOCUMENTATION.** Bixie Matator is an independent community project. It is not made, published, approved, endorsed, operated or supported by Matador or its team. The `matador-chat` Python library is also unofficial. A member calling either project official does not create an affiliation.

This guide explains the commands that are actually registered by this repository. It is written in English; the Spanish column below translates each command's purpose for readers, but it does not create Spanish aliases.

## 1. Before using commands

Matator commands are Matador application commands and start with `/`. They are not Discord prefix commands. Type the command name exactly as shown in the Matador command picker, then choose the options in the interface.

**Important:** command names such as `/role-create` and `/role-assign` are fixed identifiers. The Spanish translations below are explanations only. Typing `/crear-rol` will not call `/role-create`.

## 2. Command list and Spanish meanings

| Exact Matator command | Meaning in Spanish | What it does |
| --- | --- | --- |
| `/ping` | Comprobar si responde | Sends a private reply confirming that Bixie is responding. |
| `/about` | Información sobre esta instancia | Explains that Bixie Matator is separate from the Discord bot. |
| `/help` | Ayuda / lista de comandos | Shows the registered Matator commands. |
| `/status` | Estado del proceso | Shows whether this Matator process is online and its uptime. |
| `/embed` | Crear una tarjeta | Opens a form to publish a Matador card in the channel where the command was used. |
| `/role-create` | Crear un rol | Creates a role. It receives no permissions by default. |
| `/role-rename` | Cambiar el nombre de un rol | Renames a selected role. |
| `/role-delete` | Eliminar un rol | Deletes a selected role only when `confirm` is set to `true`. |
| `/role-assign` | Asignar un rol | Adds a selected role to a selected member. |
| `/role-remove` | Quitar un rol | Removes a selected role from a selected member. |
| `/import` | Importar la estructura de Discord | Imports supported roles, channels, categories and permission rules from a verified Discord server. |

These names come from the current command registry. A feature that appears in a roadmap, another bot or the upstream SDK is not automatically a Bixie Matator command.

## 3. Quick checks

### Is Bixie responding?

Run:

```text
/ping
```

The reply is private and should say that Bixie is responding on Matador. This checks the command path; it does not test every API feature or your whole internet connection. One pong at a time.

### What is this bot?

```text
/about
```

This explains that Bixie on Matador has a separate runtime, command registry and data boundary from the Discord bot.

### Which commands are available?

```text
/help
```

The response is private. It lists the commands currently registered by this application.

### Is the Matator process online?

```text
/status
```

The response includes process uptime. It does not reveal the host name, file paths, environment variables or private runtime details.

## 4. Create an embed card

Run `/embed` in the Matador server channel where the card should appear. Matador opens a form; this command does not accept the card text as slash-command options.

Example form values:

| Form field | Example value |
| --- | --- |
| Title | `Community information` |
| Description | `Welcome! Read the rules before posting and ask a moderator if you need help.` |
| Colour | `#8B5CF6` |
| Field name | `Need help?` |
| Field value | `Use /help to see the available Bixie Matator commands.` |

Validation rules:

- Title is required and may contain 1–256 characters.
- Description is optional and may contain up to 4,000 characters.
- Colour is optional and must be a six-digit hexadecimal colour, with or without `#`. The default is `#8b5cf6`.
- Field name and field value are optional, but they must be supplied together. The name limit is 256 characters and the value limit is 1,000 characters.
- You must provide a description or a complete field; a title-only card is rejected.

The card is sent to the same channel where `/embed` was opened. If the form cannot identify that channel, it asks you to run `/embed` inside a server channel.

**Tiny warning:** the form is not a Discord embed builder. Matador receives its own native `cards` payload. A Discord embed JSON copied from another project is not guaranteed to work here.

## 5. Manage roles

Every role-management command requires the caller to have Matador **Admin** or **Manage roles** in the destination server. The bot must also have enough permission and role hierarchy to perform the requested operation.

### Create a role

```text
/role-create name:Community Helper
```

The `name` option is required. New roles get permission mask `0` by default, which means no permissions are granted by this command.

The optional `permissions` option is a Matador permission bitmask, not a Discord permission number. This implementation accepts only the conservative allow-list with bit positions `4, 10, 11, 14, 15, 16, 18, 19, 20, 21, 22` (combined decimal mask `8244240`). Restricted, negative, malformed and unmapped values are rejected.

**Recommended:** create the role with no permissions, then review its permissions in Matador's own controls. Do not paste a Discord permission integer here. Permission numbers are not portable between platforms.

### Rename a role

```text
/role-rename role:Community Helper name:Community Support
```

Choose the existing role in the `role` selector and enter the new name in `name`. Role names must contain 1–100 characters.

### Assign a role

```text
/role-assign person:@ExampleMember role:Community Helper
```

Choose a member in `person` and a role in `role`. The command adds the role to that member in the current Matador server.

### Remove a role from a member

```text
/role-remove person:@ExampleMember role:Community Helper
```

This removes the selected role from the selected member. It does not delete the role itself.

### Delete a role

```text
/role-delete role:Old Event Role confirm:true
```

Select the role and set `confirm` to `true`. The command refuses to delete a role unless confirmation is explicitly supplied.

**Pause before confirming:** deleting a role is not the same as removing it from one member. Check the selected role carefully. The confirmation flag is not decorative.

### Role permission reference

| Matador permission | Bit index | Decimal mask |
| --- | ---: | ---: |
| Admin | 0 | 1 |
| Manage roles | 2 | 4 |

Admin or Manage roles is sufficient for the caller-side check. Missing or unrecognised permission context is denied. Matador's API still makes the final decision and can reject an operation because of the bot's own permissions or role hierarchy.

## 6. Import a Discord server structure

Run `/import` **inside the Matador server that should receive the new structure**. The caller needs Matador **Admin** in that destination.

### Walk-through

1. Run `/import` in the destination Matador server.
2. Enter a Discord invite URL and the matching Discord server ID in the form.
3. Bixie's separate Discord process checks that the invite resolves to that exact server, that Bixie is already a member of the source server, and that Bixie has Discord Administrator there.
4. Review the private preview. It lists categories, channels, roles, role colours and permission entries.
5. Select **Import structure** only after checking that the destination is correct. Select **Cancel** to stop without creating anything.

The preview is private, expires after ten minutes, is bound to the Matador destination where it was created, and is invalidated if the source structure changes before confirmation. The confirmation token is consumed before the import begins, preventing a double-click from starting the same preview twice.

### What the import brings across

- Supported text, voice, category, announcement, stage, forum and media channel types. Discord media channels are converted to Matador forum channels.
- Non-managed roles, excluding Discord's `@everyone` role.
- Supported role permission bits translated by permission name into Matador's permission bit positions.
- Supported role-based channel overwrites and the source `@everyone` channel overwrite.
- Role colours, when Matador accepts the optional colour field.

### What it does not import

- Members or their role assignments.
- Messages, message history or threads.
- Member-specific channel overwrites. Channels relying on member-specific View channel or Connect access that cannot be safely reproduced are skipped.
- Unsupported Discord permission bits, role icons, channel topics, slow mode, member limits or exact numeric positions.

### Critical import warnings

- **It adds resources; it does not merge or replace them.** Existing Matador roles and channels are not deleted. Running the same import again can create duplicates.
- Unsupported permission bits are omitted and counted. The importer does not guess permission equivalents.
- If an access rule cannot be reproduced safely, the affected channel is skipped or removed rather than knowingly made more visible or connectable.
- Optional role colours and category-parent fields are not guaranteed by the pinned SDK. The importer reports when Matador declines them.
- The Discord bot token never enters the Python process. The Discord side sends a bounded snapshot through a bridge bound to `127.0.0.1`; never paste a Discord token into the Matator form.

**Before you confirm:** check the server name, server ID, destination and preview counts. The preview is the last easy checkpoint before new resources are created.

## 7. Matator commands vs Discord controls

These are two separate command systems. Do not run the Discord control commands in Matador, and do not expect Matator slash commands to control the Discord process.

| Command | Where it runs | Who can use it | Purpose |
| --- | --- | --- | --- |
| `b;ejecutar matator` | Bixie's Discord server | Verified Bixie developers | Starts the separate Matator process. |
| `b;reload matator` | Bixie's Discord server | Verified Bixie developers | Stops Matator, updates its repository from `main`, refreshes its isolated dependencies and restarts it. |
| `b;apagar matator` | Bixie's Discord server | Verified Bixie developers | Stops Matator only; the Discord bot remains online. |

Those three commands belong to the Discord control layer. They are not part of the Matador application command catalogue.

## 8. Important rules to remember

1. **Command registration replaces the full list.** The upstream SDK replaces the application's complete command list when a bot with commands starts. Do not start a partial development catalogue against the production application.
2. **Use a test server.** Keep `MATADOR_TEST_SERVER_ID` set during development. Global registration is blocked by default and requires an explicit `MATADOR_ALLOW_GLOBAL_COMMANDS=true` setting after the full catalogue has been reviewed.
3. **Keep tokens secret.** `MATADOR_TOKEN` and the Discord `TOKEN` are separate credentials. Never put a Discord token in Matator, commit tokens or print them in logs.
4. **Check the platform context.** Role commands need a recognised Matador server ID and caller permission mask. If that data is missing or unknown, the command denies the operation.
5. **Use Matador permissions.** Never copy Discord permission numbers into a Matador role or overwrite.
6. **Do not assume every upstream SDK feature exists here.** Bixie Matator currently registers only the commands listed in this guide. Voice, OAuth, sharding and other upstream features are not automatically Bixie features.
7. **Keep the projects separate.** Matator has its own Python process, command registry, dependencies and server resources. Discord commands, storage and payloads remain in the Discord repository.

## 9. Troubleshooting

| Problem | What to check |
| --- | --- |
| A slash command is missing | Confirm the bot is running, the command is in `commands/registry.py`, and the app has the complete command list registered for the right test server. |
| `/embed` opens but does not publish | Run it inside a server channel, complete both optional field inputs or leave both blank, and check that the bot can send messages there. |
| A role command says permission is missing | Check the caller's Matador Admin or Manage roles permission, the server context and the bot's own role hierarchy. |
| `/role-create` rejects a permissions value | Use the default (zero permissions) or review the documented Matador allow-list. Discord permission integers are not accepted. |
| `/import` cannot verify the source | Check that the invite is valid and matches the entered server ID, and that Bixie is already a Discord member with Administrator permission in the source server. |
| `/import` cannot show a preview | Check that the caller has Matador Admin in the destination and that the private localhost bridge is running. |
| An import reports skipped channels or permissions | Review the result summary. Unsupported or unsafe rules are deliberately skipped rather than guessed. |
| A role operation is rejected by Matador | Check the bot's permissions and role hierarchy. A caller's permission to invoke the command does not automatically grant the bot permission to perform it. |

## 10. A small note about humour

If `/ping` replies, Bixie is awake. That does not mean the API is having a good day. If `/status` shows uptime, it is not a promise that every feature is healthy. And if `/role-delete` asks for confirmation, it is not being dramatic: it is trying to save you from a very avoidable afternoon.

For the full upstream SDK/API links and the dependency compatibility note, see the [external reference guide](https://github.com/michuucrac-max/bixie-web/blob/main/docs/MATADOR_EXTERNAL_REFERENCE.md).