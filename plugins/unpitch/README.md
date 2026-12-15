# Unpitch

**Make Claude and ChatGPT better at outreach.**

Catch AI slop and weak spots in your messages. Test drafts with personas modeled on your ideal
buyers, then use the feedback to improve your outreach in the same conversation.

To compare approaches, Unpitch can draft, save and test separate email variants in the selected
workspace without asking you to save each one. The original stays unchanged. You can ask for
a read-only discussion.

When you ask for outreach advice, Unpitch can use credits for multiple checks without
asking before each one. You can set a budget, ask for prices first or request free reads only.

## AI models used for evaluations

When you ask for a Quality Check or Persona Simulation, the plugin sends the selected draft and
relevant context to Unpitch. Unpitch's backend calls separate AI models to generate the evaluation
results that the plugin returns to Claude.

- **Quality Check** uses Google's Gemma 4 31B, fine-tuned and hosted by Unpitch.
- **Persona Simulation** uses Anthropic's Claude Opus 5.5 to simulate the reader's reaction and
  Anthropic's Claude Haiku 5.5 to analyze it. The Unpitch backend calls both models.

This package uses Dynamic Client Registration. Installing it adds the plugin and connector
definition; it does not prove that an Unpitch account is connected. Claude uses the plugin's connector settings. ChatGPT opens sign-in automatically during
installation. Complete that sign-in, choose one workspace, and verify with
`get_workspace_context` before using a write or evaluation tool.

This package's machine identity is `unpitch-hosted`; supported clients show **Unpitch**. All eleven MCP tools, including an explicitly approved Simulation, have been exercised through
Claude with a separate demo account. ChatGPT native account connection remains unverified.
Version 0.3.0 ships eleven commands and six skills; installation alone does not prove connection.

The public plugin package is licensed under MIT. Unpitch account access and hosted evaluations are
covered by the [Unpitch terms](https://unpitch.ai/terms) and
[privacy policy](https://unpitch.ai/privacy).
