"""Optional loading poster. Capture the actual initial frame without page controls."""
from base64 import b64decode
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = argv[1] if len(argv) > 1 else 'http://127.0.0.1:5173/'
with sync_playwright() as runtime:
    browser = runtime.chromium.launch(executable_path=which('chromium'), args=['--disable-gpu'])
    page = browser.new_page(viewport={'width': 864, 'height': 540})
    page.goto(url + '?cpu',wait_until='domcontentloaded')
    page.locator('#loading').wait_for(state='hidden',timeout=60000)
    encoded = page.locator('#campus').evaluate("canvas=>canvas.toDataURL('image/webp',0.82)")
    assert encoded.startswith('data:image/webp;base64,')
    content = b64decode(encoded.split(',')[1])
    assert len(content) > 20000
    (root/'public/poster.webp').write_bytes(content)
    print(len(content), 'bytes')
    browser.close()
