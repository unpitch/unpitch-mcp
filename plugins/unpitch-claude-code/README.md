# Unpitch for Claude Code

**Make Claude Code better at outreach.**

Catch AI slop and weak spots in your messages. Test drafts with personas modeled on your ideal
buyers. Use the feedback to improve your draft with Claude Code, in the same conversation.

Unpitch identifies who needs to act on your message. If a relevant buyer is missing, an
authorised assistant can spend credits to create a Standard Persona in the selected workspace
and continue the analysis. It cannot edit existing Personas or start Persona Research.

To compare approaches, Unpitch can draft, save and test separate email variants in the selected
workspace without asking you to save each one. The original stays unchanged. You can ask for
a read-only discussion.

When you ask for outreach advice, Unpitch can use credits for multiple checks without
asking before each one. You can set a budget, ask for prices first or request free reads only.

Install Unpitch from the marketplace and let Claude Code complete the connection setup:

1. Open **Settings > Integrations** in Unpitch and choose **Set up** beside Claude Code.
2. Copy the setup instructions and paste them into Claude Code.
3. Follow the sign-in prompt, choose your workspace, and ask Claude to confirm the connection.

This package preserves the shipped `unpitch@unpitch` identity and the four `/unpitch` commands.
The setup instructions reuse the existing `unpitch` connection when it is already configured.
The package declares no second MCP server, so an update does not replace or duplicate that
connection. You do not need to enter an API key or client secret.

Use the main **Unpitch** package for hosted Claude and ChatGPT. Hosted account connection remains
subject to the server release and native verification described in the marketplace repository.
