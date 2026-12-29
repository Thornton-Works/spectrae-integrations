"""Discover Spectrae tools without an LLM or browser session."""
import asyncio
import os
from crewai.mcp.client import MCPClient
from crewai.mcp.transports.http import HTTPTransport


async def main():
    transport = HTTPTransport(
        url="https://browser.spectrae.dev/mcp",
        headers={"Authorization": "Bearer " + os.environ["SPECTRAE_API_KEY"]},
    )
    async with MCPClient(transport) as client:
        tools = await client.list_tools()
        print(sorted(tool["name"] for tool in tools))


if __name__ == "__main__":
    asyncio.run(main())
