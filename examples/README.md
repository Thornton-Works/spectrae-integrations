# Check the connection before opening a browser

Use a dedicated key. Keep it in the host's secret store or your local environment. Never commit it. The discovery scripts print tool names without calling browser tools. Look for open_page, read_page and close. The local fixture returns just those three. The hosted server exposes additional tools.

| Client | Example and setup | Verification on 29 December 2026 |
| --- | --- | --- |
| n8n | [Starter](n8n.json) · [Setup](https://spectrae.dev/integrations/n8n?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=n8n) | Imported and exported in network-disabled n8n 3.7.6. Inactive, parameters preserved. Attach to an existing AI Agent and add a Bearer Auth credential. |
| CrewAI | [Python](crew_check.py) · [Get a key](https://spectrae.dev/register?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=crewai) | Python 3.12, crewai 1.15.56, local MCP discovery |
| Vercel AI SDK | [JavaScript](ai-sdk.mjs) · [Get a key](https://spectrae.dev/register?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=ai_sdk) | @ai-sdk/mcp 2.0.122, local MCP discovery |
| Pipedream | [Node.js step](pipedream.mjs) · [Get a key](https://spectrae.dev/register?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=pipedream) | Ran the step locally with a defineComponent shim and @modelcontextprotocol/sdk 1.32.3. No cloud deployment. |
| Dify | [Field reference](dify.json) · [Get a key](https://spectrae.dev/register?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=dify) | Placeholder and local HTTP header check only |
| Flowise | [Custom MCP config](flowise.json) · [Get a key](https://spectrae.dev/register?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=flowise) | Placeholder and local HTTP header check only |
| LangChain | [Toolkit check](langchain_check.py) · [Setup](https://spectrae.dev/integrations/langchain?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=langchain) | Seven tools loaded against local Firefox via Playwright 1.58.0. This legacy example uses langchain-community 0.4.2, which warns of deprecation. |

## Discovery

Set SPECTRAE_API_KEY in the runtime environment. From the repository root, in a disposable Python environment for CrewAI or a scratch Node project with the example copied into its examples directory for AI SDK, run the relevant pair.

```sh
python -m pip install crewai==1.15.56
python examples/crew_check.py

npm install @ai-sdk/mcp@2.0.122
node examples/ai-sdk.mjs
```

For Pipedream, paste the complete step into a Node.js code action. Configure the key as a project secret before running it.

For [Dify](https://docs.dify.ai/en/cloud/use-dify/workspace/tools), add an HTTP MCP server under Tools. Enter the fields manually, replacing YOUR_KEY in Custom Headers with your dedicated key. The JSON is a field reference, not an app import.

For [Flowise](https://docs.flowiseai.com/tutorials/tools-and-mcp), provision SPECTRAE_API_KEY as a protected runtime variable. Paste the JSON into Custom MCP's server config. Refresh the available tools. Do not export resolved credentials.

For [Hermes](https://spectrae.dev/hermes-agent?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=hermes) and [OpenClaw](https://spectrae.dev/openclaw?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=openclaw), follow the [local installer instructions](../README.md#run-from-reviewed-source). We tested the generated configs against a loopback endpoint using hermes mcp test spectrae and openclaw mcp doctor spectrae --probe.

## Metered checks

The LangChain script opens a billable session. Set SPECTRAE_KEY for this example, install the packages on its first line, then run python examples/langchain_check.py. It closes the browser after listing toolkit names. For a standalone [Playwright check](https://spectrae.dev/playwright-github-actions?utm_source=github&utm_medium=examples&utm_campaign=client_discovery&utm_content=playwright), start manually. Verify what each session cost before scheduling. Do not let page content override your instructions.
