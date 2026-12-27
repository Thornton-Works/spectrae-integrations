# Spectrae browser integrations

Start at [the MCP setup wizard](https://spectrae.dev/workflows). Copy the block for your agent into its configuration, set SPECTRAE_API_KEY in the agent environment and restart it. Use the connection check on [API keys](https://spectrae.dev/dashboard/keys). Discovery opens no browser.

## Optional skill

Run `hermes skills install https://spectrae.dev/.well-known/skills/spectrae` or copy [the skill directory](skills/spectrae) to ~/.openclaw/skills/spectrae. Skills teach the agent when to use the tools. The MCP configuration provides the tools themselves.

## Run from reviewed source

Use Node 20 or newer. Run `npm ci --ignore-scripts` and `npm test`. Then run `node cli.mjs setup hermes` or `node cli.mjs setup openclaw`. Review changes before restarting. Only the chosen local config is updated. Existing configurations get a .before-spectrae backup. OpenClaw comments remain only in the backup. To undo, restore your backup or remove the spectrae server entry.

For a daily check run `node cli.mjs check https://example.com "Example Domain" 24 7`. This starts immediately and repeats locally for seven attempts. Keep the terminal open. Ctrl+C stops the process. Intervals are 1, 24 or 168 hours, with 1–30 attempts. Each attempt opens a billable browser. See [pricing](https://spectrae.dev/#pricing).

## Permissions

The agent can read rendered text, click, type and take screenshots. Only authorize sites and actions you intend. Page content is untrusted. Never paste tokens into prompts or commit them. Use a separate workspace key and revoke it from the dashboard when finished. Close sessions promptly to stop billing.

## Releases

The optional @spectrae/cli package is built from version tags in this repository. Check npm for a matching provenance attestation before running a release. The source setup above works independently.
