"""Local Chromium smoke. Requires Python Playwright and a locally installed Chromium."""
import shutil
import subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BASE = '84b3bfedf7295914d8e4b23a9bbccb102824bc32'


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=str(ROOT))

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == '/sw.js' and self.server.old_worker:
            self.send_response(200)
            self.send_header('Content-Type', 'text/javascript')
            self.end_headers()
            self.wfile.write(self.server.old_worker)
        else:
            super().do_GET()


def exercise(browser, server, mobile):
    server.old_worker = subprocess.check_output(['git', 'show', BASE + ':sw.js'], cwd=ROOT)
    origin = f'http://127.0.0.1:{server.server_port}'
    size = (390, 844) if mobile else (1366, 768)
    context = browser.new_context(viewport=dict(zip(('width', 'height'), size)),
                                  is_mobile=mobile, has_touch=mobile)
    page = context.new_page()
    page.goto(origin + '/offline.html')
    page.evaluate("navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'})")
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    page.evaluate("caches.open('unrelated')")
    server.old_worker = None
    page.evaluate("navigator.serviceWorker.ready.then(r => r.update())")
    page.evaluate("""async () => {
        const reg = await navigator.serviceWorker.ready;
        for (let i = 0; i < 100; i++) {
            if (reg.waiting?.state === 'installed') return;
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        throw Error('No waiting worker');
    }""")
    # Activation must wait for the last controlled tab to close.
    page.close()
    errors = []
    # A tab opened during activation may still be controlled by the old worker.
    for _ in range(10):
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(origin + '/offline.html')
        keys = page.evaluate('caches.keys()')
        if not any(k.startswith('bicipark-v28-') for k in keys):
            break
        page.close()
    if 'bicipark-v29-shell' not in keys or 'unrelated' not in keys or any(
            k.startswith('bicipark-v28-') for k in keys):
        raise RuntimeError(keys)
    context.set_offline(True)
    for game in ('cosmic-pedal', 'bike-adventure', 'pedal-convoy'):
        response = page.goto(f'{origin}/{game}/?source=play')
        if not response.from_service_worker or not response.ok:
            raise RuntimeError(f'{game}: missing worker response')
        expect(page.locator('canvas:visible').first).to_be_visible()
        if page.evaluate('document.documentElement.scrollWidth > innerWidth'):
            raise RuntimeError(f'{game}: horizontal overflow')
        for selector in ('#start', '#pause'):
            button = page.locator(selector)
            expect(button).to_be_enabled()
            button.tap() if mobile else button.click()
        if game == 'bike-adventure':
            expect(page.locator('#pauseDialog')).to_be_visible()
        else:
            label = '▶' if game == 'cosmic-pedal' else 'Continua'
            expect(page.locator('#pause')).to_contain_text(label)
        if errors:
            raise RuntimeError(errors)
        print(size, game, 'offline start and pause', page.locator('#pause').inner_text())
    context.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
            for mobile in (False, True):
                exercise(browser, server, mobile)
            browser.close()
        finally:
            server.shutdown()
