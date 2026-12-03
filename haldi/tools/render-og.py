"""
Render haldi/og-image.jpg (1200x630) from tools/og-template.html.

  1. Serve the repo root:   python3 -m http.server 8765
  2. Run:                   python3 haldi/tools/render-og.py
     (needs: pip install playwright pillow && python -m playwright install chromium)

The script captures the real jharokha from the live page (so the share image
always matches the design), drops it into the template, and saves a JPEG.
"""
import asyncio
import base64
import io
import os

from PIL import Image
from playwright.async_api import async_playwright

BASE = os.environ.get("HALDI_BASE", "http://127.0.0.1:8765/haldi/")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "og-image.jpg")


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()

        # 1. the jharokha, on a transparent background
        page = await browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        await page.goto(BASE, wait_until="networkidle")
        await page.evaluate("document.fonts.ready")
        await page.add_style_tag(content="""
            html, body, .js .gate { background: transparent !important; }
            .gate__wall, .gate__spill, .gate__hint, .grain, .ambient { display: none !important; }
            .gate__jharokha { --w: 340px !important; }
        """)
        await page.wait_for_timeout(400)
        await page.evaluate("window.dispatchEvent(new Event('resize'))")
        await page.wait_for_timeout(600)
        el = await page.query_selector(".gate__jharokha")
        png = await el.screenshot(omit_background=True)
        await page.close()

        # 2. the card
        page = await browser.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
        await page.goto(BASE + "tools/og-template.html", wait_until="networkidle")
        data = "data:image/png;base64," + base64.b64encode(png).decode()
        await page.evaluate("src => new Promise(r => { const i = document.getElementById('jharokha'); i.onload = r; i.src = src; })", data)
        await page.evaluate("document.fonts.ready")
        await page.wait_for_timeout(300)
        shot = await page.screenshot(type="png")
        await browser.close()

    Image.open(io.BytesIO(shot)).convert("RGB").save(OUT, "JPEG", quality=86, optimize=True, progressive=True)
    print("wrote", os.path.normpath(OUT), os.path.getsize(OUT), "bytes")


asyncio.run(main())
