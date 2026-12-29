import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

export default defineComponent({
  async run() {
    const key = process.env.SPECTRAE_API_KEY;
    if (!key) throw new Error('Set SPECTRAE_API_KEY');
    const client = new Client({ name: 'spectrae-discovery', version: '1.0.0' });
    const transport = new StreamableHTTPClientTransport(
      new URL('https://browser.spectrae.dev/mcp'),
      { requestInit: { headers: { Authorization: 'Bearer ' + key } } }
    );
    try {
      await client.connect(transport);
      const { tools } = await client.listTools();
      return tools.map(tool => tool.name).sort();
    } finally {
      await client.close();
    }
  },
});
