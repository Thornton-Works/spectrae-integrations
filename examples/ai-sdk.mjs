import { createMCPClient } from '@ai-sdk/mcp';

const key = process.env.SPECTRAE_API_KEY;
if (!key) throw new Error('Set SPECTRAE_API_KEY');
const client = await createMCPClient({
  transport: {
    type: 'http',
    url: 'https://browser.spectrae.dev/mcp',
    headers: { Authorization: 'Bearer ' + key },
  },
});
try {
  const tools = await client.tools();
  console.log(Object.keys(tools).sort());
} finally {
  await client.close();
}
