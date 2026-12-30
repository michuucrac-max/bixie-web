# General Matador Python SDK example.
# Community credits: Theo shared the first SDK reference link.
# XD thats Me :3 contributed the app-checked permission mapping
# and Python command-creation examples used as a basis for this guide.
import os

from dotenv import load_dotenv
from matador import ApiError, Bot

load_dotenv()

# Use a bot application created in the developer portal.
token = (os.getenv("MATADOR_TOKEN") or os.getenv("BOT_TOKEN") or "").strip()
if not token:
    raise SystemExit("Set MATADOR_TOKEN or BOT_TOKEN in your .env file.")

# Never test a partial command catalogue against the production application:
# starting this instance replaces the application's full command list.
test_server = os.getenv("MATADOR_TEST_SERVER_ID", "").strip()
if not test_server:
    raise SystemExit("Set MATADOR_TEST_SERVER_ID to a test server ID.")

app_id = os.getenv("MATADOR_APP_ID", "").strip() or None
bot = Bot(token, app=app_id, test_server=test_server, retries=3)


@bot.on("READY")
async def on_ready(data):
    # Do not assume READY contains every channel or member in the server.
    print("Matador sent READY.")
    print("Received fields:", ", ".join(sorted(data.keys())))


@bot.on("MESSAGE_CREATE")
async def on_message(message):
    # This example only observes the event. To send ordinary messages,
    # inspect the signature of the operation available through bot.messages.
    print(
        "Message:",
        message.get("id"),
        "| channel:",
        message.get("channel_id")
    )


@bot.command("ping", "Check that the bot responds")
async def ping(interaction):
    await interaction.reply("Pong from Python.", private=True)


@bot.command(
    "report",
    "Create a report with options",
    options=[
        {
            "name": "title",
            "about": "Report title",
            "kind": "text",
            "required": True
        },
        {
            "name": "priority",
            "about": "Report priority",
            "kind": "number",
            "choices": [1, 2, 3]
        },
        {
            "name": "anonymous",
            "about": "Publish without showing the author",
            "kind": "flag"
        }
    ]
)
async def report(interaction, title, priority=None, anonymous=None):
    # Matador supplies None when an optional option is omitted.
    priority = 2 if priority is None else priority
    anonymous = False if anonymous is None else anonymous

    await interaction.reply(
        f"Report: {title}. Priority: {priority}. Anonymous: {anonymous}.",
        private=True
    )


@bot.command(
    "poll",
    "Publish a question with buttons",
    options=[
        {
            "name": "question",
            "about": "Question to display",
            "kind": "text",
            "required": True
        }
    ]
)
async def poll(interaction, question):
    await interaction.reply(
        cards=[{"title": question}],
        buttons=[
            {"id": "vote:yes", "label": "Yes", "main": True},
            {"id": "vote:no", "label": "No"}
        ]
    )


@bot.button("vote")
async def on_vote(interaction):
    # The handler "vote" also receives IDs such as "vote:yes".
    # The text after the colon is exposed as argument.
    choice = interaction.argument

    if choice not in {"yes", "no"}:
        await interaction.reply("Invalid vote.", private=True)
        return

    await interaction.reply(
        "Your vote was: " + choice,
        private=True
    )


@bot.command("choose", "Show a selection menu")
async def choose(interaction):
    await interaction.reply(
        "Choose a section:",
        menus=[
            {
                "id": "section-picker",
                "hint": "Choose a section",
                "choices": [
                    {"value": "community", "label": "Community"},
                    {"value": "security", "label": "Security"},
                    {"value": "tools", "label": "Tools"}
                ]
            }
        ]
    )


@bot.menu("section-picker")
async def on_section_selected(interaction):
    allowed = {"community", "security", "tools"}
    selected = [
        value for value in interaction.values
        if value in allowed
    ]

    if not selected:
        await interaction.reply(
            "You did not select a valid option.",
            private=True
        )
        return

    await interaction.reply(
        "You selected: " + ", ".join(selected),
        private=True
    )


@bot.command("feedback", "Open a form")
async def feedback(interaction):
    await interaction.show_form(
        "feedback-form",
        "Send feedback",
        [
            {
                "id": "comment",
                "label": "What would you like to say?",
                "long": True
            }
        ]
    )


@bot.form("feedback-form")
async def on_feedback(interaction):
    comment = str(interaction.options.get("comment") or "").strip()

    if not comment:
        await interaction.reply("The comment is empty.", private=True)
        return

    if len(comment) > 2000:
        await interaction.reply("The comment is too long.", private=True)
        return

    # Save the content to your application storage before
    # confirming that it has been recorded.
    await interaction.reply("Thank you for your feedback.", private=True)


@bot.command(
    "lookup",
    "Search for a section",
    options=[
        {
            "name": "query",
            "about": "Name or part of the name",
            "kind": "text",
            "suggest": True
        }
    ]
)
async def lookup(interaction, query):
    await interaction.reply(
        f"Searching for section: {query}",
        private=True
    )


@bot.suggest("lookup")
async def lookup_suggestions(interaction):
    await interaction.suggest([
        "community",
        "security",
        "tickets",
        "tools"
    ])


@bot.command("status", "An example of a task that may take longer")
async def status(interaction):
    # The initial response must be sent within five seconds.
    await interaction.wait(content="Checking the service status…")

    # Replace this example result with a real query.
    result = "The service is available."

    # Send the final response by editing the waiting message.
    await interaction.edit(content=result)


if __name__ == "__main__":
    try:
        bot.run()
    except ApiError as error:
        print("Matador rejected an operation.")
        print("HTTP:", error.status)
        print("Code:", error.code)
        print("Message:", error.message)
        raise
