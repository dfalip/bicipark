"""Run with Python Playwright and Chromium. External network requests are blocked."""
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args):
        super().__init__(*args,directory=str(Path(__file__).resolve().parents[2]))
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    for w in [390,1366]:
        p=b.new_page(viewport=dict(width=w,height=850),has_touch=w==390)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.') else r.abort())
        p.goto(f'http://127.0.0.1:{server.server_port}/bike-bases/explore.html')
        p.locator('.bb-tracks').first.wait_for()
        def counts():
            return p.locator('.bb-result-card').count(),p.locator('.bb-tracks a').count()
        print(w,counts(),p.evaluate("document.documentElement.scrollWidth"),p.inner_text('#routeSummary'))
        assert counts()==(12,18)
        p.fill('#searchInput','martis')
        assert counts()==(1,1) and 'Martís' in p.inner_text('.bb-tracks')
        p.fill('#searchInput','')
        p.fill('#routeKm','25')
        p.fill('#routeGain','450')
        assert counts()==(2,3)
        p.select_option('#modeFilter','mtb')
        assert counts()==(1,1)
        p.click('#clearFiltersBtn')
        assert counts()==(12,18)
        p.select_option('#routeOnly','yes')
        assert counts()==(4,18)
        assert p.locator(".bb-tracks svg:visible").count()==9
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        links=p.locator('.bb-tracks a').evaluate_all("links=>links.map(a=>[a.href,a.firstChild.textContent])")
        for url,name in links:
            p.goto(url,wait_until='domcontentloaded')
            assert p.inner_text('#routeName',timeout=2000)==name, (url,name)
            if '/route.html?' in url: p.locator('#routeMap.leaflet-container').wait_for(timeout=2000)
            assert not errors, errors
        print(len(links),'detail links verified')
        p.close()
    b.close()
