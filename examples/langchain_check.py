# pip install langchain-community beautifulsoup4 "playwright==1.58.*"
import asyncio, os
from playwright.async_api import async_playwright
from langchain_community.agent_toolkits import PlayWrightBrowserToolkit

URL = (
    "wss://browser.spectrae.dev/stealth/playwright"
    f"?key={os.environ['SPECTRAE_KEY']}&challenge_clear=true"
)

async def main():
    async with async_playwright() as p:
        browser = await p.firefox.connect(URL)
        try:
            toolkit = PlayWrightBrowserToolkit.from_browser(async_browser=browser)
            tools = toolkit.get_tools()
            print([tool.name for tool in tools])
            # Run your agent here while the browser is open.
        finally:
            await browser.close()

asyncio.run(main())
