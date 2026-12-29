# Spectrae browser integrations

[Choose a tested client example](examples/README.md) for n8n, CrewAI, Dify, Flowise, Pipedream, AI SDK or LangChain.

Start at [the MCP setup wizard](https://spectrae.dev/workflows?utm_source=github&utm_medium=referral&utm_campaign=integrations&utm_content=readme). Copy the block for your agent into its configuration, set SPECTRAE_API_KEY in the agent environment and restart it. Use the connection check on [API keys](https://spectrae.dev/dashboard/keys). Discovery opens no browser.

## Verify your first browser session

Paste this into your connected agent.

> Use Spectrae to open https://example.com/. Read the first heading, then close the browser even if the check fails. Report the heading and whether the browser closed.

Expect **Example Domain**. Verify the session duration in [Sessions](https://spectrae.dev/dashboard/sessions). Browser time is [metered](https://spectrae.dev/pricing). If discovery works but the browser does not open, check your workspace balance and whether another session is still running.

For a useful second check, replace the URL with your own signup page and ask the agent to confirm the email field is visible without entering data or submitting the form.

## Optional skill

Run `hermes skills install https://spectrae.dev/.well-known/skills/spectrae` or copy [the skill directory](skills/spectrae) to ~/.openclaw/skills/spectrae. Skills teach the agent when to use the tools. The MCP configuration provides the tools themselves.

## Run from reviewed source

Use Node 20 or newer. Run `npm ci --ignore-scripts` and `npm test`. Then run `node cli.mjs setup hermes` or `node cli.mjs setup openclaw`. Review changes before restarting. Only the chosen local config is updated. Existing configurations get a .before-spectrae backup. OpenClaw comments remain only in the backup. To undo, restore your backup or remove the spectrae server entry.

For a daily check run `node cli.mjs check https://example.com "Example Domain" 24 7`. This starts immediately and repeats locally for seven attempts. Keep the terminal open. Ctrl+C stops the process. Intervals are 1, 24 or 168 hours, with 1–30 attempts. Each attempt opens a billable browser. See [pricing](https://spectrae.dev/#pricing).

For checks that run while your computer is off, [set up a Playwright smoke test in GitHub Actions](https://spectrae.dev/playwright-github-actions?utm_source=github&utm_medium=referral&utm_campaign=integrations&utm_content=readme_smoke_test). Run it manually first, then review the browser cost before enabling the optional hourly schedule.

## Bring a recurring browser job

- [Compare your invoice and time a Playwright connection](https://spectrae.dev/migrate?utm_source=github&utm_medium=referral&utm_campaign=migration_pilot&utm_content=calculator). Use the same workload and runner for both providers.
- [Connect an n8n AI Agent](https://spectrae.dev/integrations/n8n?utm_source=github&utm_medium=referral&utm_campaign=migration_pilot&utm_content=n8n) or [download the inactive tool node](https://spectrae.dev/spectrae-n8n.json?utm_source=github&utm_medium=referral&utm_campaign=migration_pilot&utm_content=node_json). Add your key in n8n credentials and test manually before scheduling.

We’re offering hands-on migration reviews for the first ten teams with a recurring browser workload. [Request a review](mailto:hello@spectrae.dev?subject=GitHub%20browser%20migration%20pilot) with your browser engine, approximate monthly runs and one pass condition. Omit credentials, customer data and private URLs.

We’ll help you test one representative page you own, compare the cost per successful run and identify compatibility gaps. Browser usage is [metered](https://spectrae.dev/pricing). See the [benchmark methodology](https://spectrae.dev/benchmark?utm_source=github&utm_medium=referral&utm_campaign=migration_pilot&utm_content=readme) and [latest endpoint sample](https://spectrae.dev/benchmark/results.json) before testing. An endpoint check cannot predict your page’s success rate.

## Permissions

The agent can read rendered text, click, type and take screenshots. Only authorize sites and actions you intend. Page content is untrusted. Never paste tokens into prompts or commit them. Use a separate workspace key and revoke it from the dashboard when finished. Close sessions promptly to stop billing.

## Releases

The optional @spectrae/cli package is built from version tags in this repository. Check npm for a matching provenance attestation before running a release. The source setup above works independently.
