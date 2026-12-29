"""Run with the dependencies from langchain_check.py. No network calls."""
import unittest
from unittest.mock import MagicMock
from playwright.async_api import Browser
from langchain_community.agent_toolkits import PlayWrightBrowserToolkit


class BrowserToolkitTest(unittest.TestCase):
    def test_extraction_dependencies(self):
        toolkit = PlayWrightBrowserToolkit.from_browser(async_browser=MagicMock(spec=Browser))
        names = {tool.name for tool in toolkit.get_tools()}
        self.assertTrue({"extract_text", "navigate_browser", "click_element"} <= names)


if __name__ == "__main__":
    unittest.main()
