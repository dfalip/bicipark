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
            return p.locator('.bb-result-card').count(),p.locator('.bb-tracks a:not(.bb-route-source)').count()
        print(w,counts(),p.evaluate("document.documentElement.scrollWidth"),p.inner_text('#routeSummary'))
        assert counts()==(12,18)
        p.select_option("#sortFilter","services")
        services=p.locator(".bb-result-services").evaluate_all("rows=>rows.map(row=>row.children.length)")
        print("services",services)
        assert services==sorted(services,reverse=True) and len(set(services))>1
        assert [int(t.split()[0]) for t in p.locator(".bb-service-total").all_text_contents()]==services
        assert counts()==(12,18) and p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        p.select_option("#sortFilter","score")
        panels=p.locator(".bb-places")
        assert panels.count()==18
        print("catalogue place mentions",panels.locator("li").count())
        options=p.locator("#routePlace option").all_text_contents()[1:]
        assert set(options)==set(panels.locator("li").all_text_contents()) and len(options)==len(set(options))
        print("distinct place labels",len(options))
        def filter_place(name,field):
            button=p.get_by_role("button",name="Filtra les rutes per "+name,include_hidden=True,exact=True).first
            button.locator("xpath=ancestor::details").evaluate_all("nodes=>nodes.forEach(n=>n.open=true)")
            button.click()
            assert p.input_value(field)==name and p.locator(field).evaluate("e=>e===document.activeElement")
        filter_place("Pont de Martís","#routePlace")
        assert counts()==(1,2),counts()
        filter_place("Briolf","#routeSecondPlace")
        assert counts()==(1,1)
        p.reload()
        p.locator(".bb-tracks").first.wait_for()
        assert counts()==(1,1) and p.input_value("#routePlace")=="Pont de Martís"
        assert p.input_value("#routeSecondPlace")=="Briolf"
        p.select_option("#routePlace","Briolf")
        assert not p.input_value("#routeSecondPlace")
        p.fill("#searchInput","Izarpe")
        assert counts()==(0,0)
        p.click("#clearFiltersBtn")
        assert counts()==(12,18) and not p.input_value("#routePlace")
        assert p.is_disabled("#routeSecondPlace")
        for query,n in [("BTT",5),("mtb",5),("carretera",7),("gravel",6),("Izarpe gravel BTT",6)]:
            p.fill("#searchInput",query)
            assert counts()[1]==n,(query,counts())
        p.select_option("#modeFilter","mtb")
        assert counts()==(1,3)
        p.select_option("#modeFilter","road")
        assert counts()==(0,0)
        p.click("#clearFiltersBtn")
        assert p.locator(".bb-track-access").count()==9
        for radius,expected in [("127",0),("128",9),("10000",9),("-1",0)]:
            p.fill("#routeRadius",radius)
            assert counts()==(int(expected>0),expected)
        p.fill("#routeRadius","128")
        p.fill("#routeGrade","8")
        assert counts()==(1,3)
        p.click("#clearFiltersBtn")
        assert counts()==(12,18) and not p.input_value("#routeRadius")
        for grade,expected in [("0",0),("5.1",1),("8",3),("13.4",8),("18",9)]:
            p.fill("#routeGrade",grade)
            assert counts()==(int(expected>0),expected)
            assert p.locator(".bb-common-scale").count()==expected
        p.fill("#routeGrade","-1")
        assert counts()==(0,0) and "pendent" in p.inner_text("#routeSummary")
        p.fill("#routeGrade","8")
        p.reload()
        p.locator(".bb-tracks").first.wait_for()
        assert counts()==(1,3) and p.input_value("#routeGrade")=="8"
        p.click("#clearFiltersBtn")
        assert counts()==(12,18) and not p.input_value("#routeGrade")
        import re
        p.select_option("#routeOrder","density")
        ratios=[]
        for group in p.locator(".bb-tracks").all():
            values=[float(re.search(r"([0-9,]+) m\+/km",t)[1].replace(",","."))
                    for t in group.locator("a small:first-of-type").all_text_contents() if " m+/km" in t]
            assert values==sorted(values)
            ratios.extend(values)
        print("m+/km",len(ratios),sum(v<=10 for v in ratios))
        assert len(ratios)>0
        p.fill("#routeDensity","10")
        assert counts()[1]==sum(v<=10 for v in ratios)
        p.fill("#routeDensity","-1")
        assert counts()==(0,0)
        p.click("#clearFiltersBtn")
        assert not p.input_value("#routeDensity")
        p.select_option("#routeOrder","time")
        assert counts()==(0,0) and "Indica una velocitat" in p.inner_text("body")
        p.fill("#rideSpeed","15")
        for penalty in ("0","10"):
            p.fill("#rideClimb",penalty)
            for group in p.locator(".bb-tracks").all():
                times=[int(h)*60+int(m) for h,m in re.findall(
                    r"Temps estimat · (\d+) h (\d+) min",group.inner_text())]
                assert len(times)>=2 and times==sorted(times),times
            assert counts()[1]>0
        p.reload()
        p.locator(".bb-tracks").first.wait_for()
        assert p.input_value("#routeOrder")=="time"
        if p.is_visible("#rideSpeed"): p.click(".bb-time summary")
        p.click("#clearFiltersBtn")
        for order in ("long","flat","climb",""):
            p.select_option("#routeOrder",order)
            assert counts()==(12,18)
            for group in p.locator(".bb-tracks").all():
                metrics=group.locator("a small:first-of-type").all_text_contents()
                pattern=r"(\d+) m\+" if order in ("flat","climb") else r"([\d,]+) km"
                values=[float(m[1].replace(",",".")) for t in metrics if (m:=re.search(pattern,t))]
                assert len(values)>=2 and values==sorted(values,reverse=order in ("long","climb")),metrics
        p.select_option("#routeOrder","flat")
        p.select_option("#minMatches","3")
        assert counts()==(4,18)
        p.select_option("#minMatches","4")
        assert counts()==(1,9)
        p.select_option("#minMatches","1")
        p.fill("#routeMinKm","40")
        p.fill("#routeKm","50")
        p.select_option("#sortFilter","matches")
        assert counts()==(2,4)
        assert p.locator(".bb-match-count").all_text_contents()==["3 fitxes coincidents","1 fitxa coincident"]
        p.select_option("#minMatches","2")
        assert counts()==(1,3)
        boxes=p.locator(".bb-plan input")
        boxes.nth(0).check()
        boxes.nth(1).check()
        overview=p.locator("#planSummary")
        assert "2/2" in overview.inner_text()
        jump=p.locator("#planLinks button")
        boxes.first.evaluate("el => el.closest('details').open=false")
        jump.click()
        assert boxes.first.is_visible() and boxes.first.evaluate("el => el===document.activeElement")
        p.fill("#searchInput","absent-test-000")
        assert jump.count()==0
        assert counts()==(0,0) and "0/2" in overview.inner_text() and "TXT" in overview.inner_text()
        p.fill("#searchInput","")
        total=p.locator(".bb-plan-total")
        assert "· 2 ·" in total.inner_text() and " m+" in total.inner_text()
        assert "90 km · 899 m+" in total.inner_text()
        assert "Temps estimat total" not in total.inner_text()
        p.click(".bb-time summary")
        p.fill("#rideSpeed","15")
        assert "Temps estimat total: 6 h 0 min" in total.inner_text()
        p.fill("#rideStops","10")
        assert "6 h 20 min (parades per sortida incloses)" in total.inner_text()
        p.fill("#rideStart","21:00")
        p.fill("#rideDeadline","03:20")
        assert "03:20 (l’endemà)" in total.inner_text() and "Marge del conjunt: 0 min" in total.inner_text()
        slots=p.locator("ol[aria-label='Horari estimat del pla'] li")
        assert slots.count()==2 and "Sortida estimada · 21:00" in slots.first.inner_text()
        assert "Arribada estimada · 03:20 (l’endemà)" in slots.last.inner_text()
        p.fill("#rideTransfer","15")
        assert "6 h 35 min" in total.inner_text() and "supera el límit en 15 min" in total.inner_text()
        assert "03:35 (l’endemà)" in slots.last.inner_text()
        with p.expect_download() as timetable:
            p.get_by_role("button",name="Descarrega el pla (.txt)").click()
        exported=timetable.value.path().read_text(encoding="utf-8")
        assert all(line in exported for line in slots.all_text_contents())
        assert "15 min entre sortides" in exported
        assert "Sense dades dels extrems GPX" in exported
        p.fill("#rideTransfer","")
        latest="Última sortida estimada per arribar a temps · "
        assert latest+"21:00" in total.inner_text()
        assert "Marge estimat de la ruta · 182 min" in p.inner_text(".bb-tracks")
        p.fill("#rideLimit","360")
        assert "Marge estimat de la ruta · 162 min" in p.inner_text(".bb-tracks")
        assert "El conjunt supera el límit en 20 min" in total.inner_text()
        assert latest not in total.inner_text()
        p.fill("#routeMinKm","45")
        assert slots.count()==0
        assert "00:18 (l’endemà)" in total.inner_text() and "Marge del conjunt: 162 min" in total.inner_text()
        save=p.get_by_role("button",name="Descarrega el pla (.txt)")
        with p.expect_download() as event:
            save.click()
        plan=event.value.path().read_text(encoding="utf-8")
        assert "Arribada límit 03:20 (l’endemà)" in plan and "Durada màxima 360 min" in plan
        assert "Marge estimat de la ruta · 162 min" in plan
        assert latest+"00:02 (l’endemà)" in plan
        assert "00:18 (l’endemà)" in plan and "198 min" in plan
        assert plan.count("Llocs destacats de la fitxa · ")==1
        assert sum("?id=" in line for line in plan.splitlines() if not line.startswith("Fitxa de la base"))==1 and "47 km" in plan and "43 km" not in plan
        for field in ("rideLimit","rideDeadline","rideStart"):
            p.fill("#"+field,"")
        assert "3 h 18 min" in total.inner_text()
        p.fill("#rideStops","")
        p.fill("#rideSpeed","")
        p.click(".bb-time summary")
        assert "47 km · 829 m+" in total.inner_text() and "fora del filtre i del total: 1" in total.inner_text().lower()
        p.fill("#routeMinKm","40")
        assert "90 km · 899 m+" in total.inner_text()
        p.reload()
        p.locator(".bb-tracks a:not(.bb-route-source)").first.wait_for(timeout=4000)
        assert p.input_value("#routeOrder")=="flat"
        assert p.locator(".bb-plan input:checked").count()==2
        p.locator(".bb-plan-total + button").click()
        assert overview.is_hidden()
        assert save.count()==0
        assert p.locator(".bb-plan input:checked").count()==0
        assert counts()==(1,3) and p.input_value("#sortFilter")=="matches"
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        p.click("#clearFiltersBtn")
        assert p.input_value("#routeOrder")==""
        assert counts()==(12,18)
        p.click(".bb-time summary")
        p.fill("#rideLimit","100")
        assert counts()==(0,0) and "velocitat" in p.inner_text("#routeSummary")
        p.fill("#rideSpeed","15")
        assert counts()==(2,4)
        p.fill("#rideStops","10")
        assert counts()==(2,3)
        assert "Temps estimat · 1 h 40 min" in p.inner_text("#bikeBaseList")
        assert "Catàleg · 45 min" in p.inner_text("#bikeBaseList")
        p.fill("#rideClimb","2")
        assert counts()==(1,1)
        assert "Temps estimat · 0 h 58 min" in p.inner_text("#bikeBaseList")
        assert "+0,74 min" in p.inner_text("#bikeBaseList")
        p.fill("#rideStart","09:05")
        assert "Arribada estimada · 10:03" in p.inner_text("#bikeBaseList")
        p.fill("#rideStart","23:02")
        assert "00:00 (l’endemà)" in p.inner_text("#bikeBaseList")
        p.fill("#rideDeadline","23:59")
        assert counts()==(0,0)
        p.fill("#rideDeadline","00:00")
        assert counts()==(1,1)
        p.fill("#rideDeadline","23:02")
        assert "hores diferents" in p.inner_text("#routeSummary")
        p.fill("#rideStart","")
        assert "hora de sortida" in p.inner_text("#routeSummary")
        p.fill("#rideStart","09:05")
        p.fill("#rideDeadline","10:02")
        assert counts()==(0,0)
        p.fill("#rideDeadline","10:03")
        assert counts()==(1,1)
        p.fill("#rideDeadline","")
        p.fill("#rideStart","23:02")
        finder=p.url
        p.check('[value="tourGuide"]')
        p.fill("#searchInput","martis")
        assert p.url==finder
        p.locator(".bb-tracks a:not(.bb-route-source)").first.click()
        p.locator("#routeName").wait_for(timeout=4000)
        p.go_back()
        p.locator(".bb-tracks a:not(.bb-route-source)").first.wait_for(timeout=3000)
        assert counts()==(1,1) and p.input_value("#searchInput")=="martis"
        assert p.is_checked('[value="tourGuide"]') and p.is_visible("#rideStart")
        assert "00:00 (l’endemà)" in p.inner_text("#bikeBaseList")
        p.reload()
        p.locator(".bb-tracks a:not(.bb-route-source)").first.wait_for(timeout=3000)
        assert counts()==(1,1) and p.input_value("#rideClimb")=="2"
        p.uncheck('[value="tourGuide"]')
        p.fill("#searchInput","")
        p.fill("#rideClimb","-1")
        assert counts()==(0,0) and "marge" in p.inner_text("#routeSummary")
        p.fill("#rideClimb","0")
        assert counts()==(2,3)
        p.fill("#rideLimit","99")
        assert counts()==(2,2)
        p.fill("#rideStops","99")
        assert counts()==(0,0) and "pauses" in p.inner_text("#routeSummary")
        p.click("#clearFiltersBtn")
        assert counts()==(12,18) and not p.input_value("#rideSpeed") and not p.input_value("#rideClimb")
        p.reload()
        p.locator(".bb-tracks").first.wait_for(state="attached")
        assert not p.input_value("#rideStart") and counts()==(12,18)
        for key,expected in [("ebikeRental",(2,9)),("ebikeCharging",(2,3)),
                             ("earlyBreakfast",(2,3)),("tourGuide",(3,3)),
                             ("restaurant",(4,18)),("supermarket",(2,12)),
                             ("pool",(4,15)),("cyclingArea",(1,0)),
                             ("freshWater",(1,3)),("sportMassage",(2,3))]:
            option=p.locator(f'.serviceFilter[value="{key}"]')
            badge=option.locator('..').locator('.bb-service-count')
            assert tuple(map(int,re.findall(r"\d+",badge.inner_text())))==expected
            option.check()
            assert counts()==expected,(key,counts())
            option.uncheck()
        p.fill("#searchInput","aigua fresca")
        assert counts()==(1,3)
        assert p.locator('[value="freshWater"] + .bb-service-count').inner_text()=="1 base · 3 rutes"
        p.fill("#searchInput","supermercat aiguamolls")
        assert p.locator('[value="supermarket"] + .bb-service-count').inner_text()=="1 base · 1 ruta"
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert counts()==(1,1)
        p.locator(".bb-plan input").check()
        with p.expect_download() as event:
            p.get_by_role("button",name="Descarrega el pla (.txt)").click()
        plan=event.value.path().read_text(encoding="utf-8")
        assert "Supermercat" in next(line for line in plan.splitlines() if line.startswith("Serveis de la base"))
        p.locator(".bb-plan input").uncheck()
        p.fill("#searchInput","")
        p.check('[value="supermarket"]')
        p.fill('#searchInput','aiguamolls')
        assert counts()==(1,1) and "Supermercat" in p.inner_text(".bb-result-services")
        p.click("#clearFiltersBtn")
        assert counts()==(12,18)
        p.check('[value="ebikeCharging"]')
        p.check('[value="tourGuide"]')
        assert counts()==(1,0) and 'Monells' in p.inner_text('#bikeBaseList')
        p.select_option('#routeOnly','yes')
        assert counts()==(0,0)
        for key in ("ebikeCharging","tourGuide"):
            checkbox=p.locator(f'.serviceFilter[value="{key}"]')
            hint=checkbox.locator("..").locator(".bb-service-count").inner_text()
            assert hint.startswith("Si el desmarques")
            checkbox.uncheck()
            assert counts()==tuple(map(int,re.findall(r"\d+",hint)))
            assert p.locator(".serviceFilter:checked").count()==1
            assert p.input_value("#routeOnly")=="yes"
            checkbox.check()
            assert counts()==(0,0)
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        recovery=p.inner_text("#clearServicesBtn")
        p.click("#clearServicesBtn")
        assert counts()==tuple(map(int,re.findall(r"\d+",recovery))) and counts()[1]==18
        assert p.input_value("#routeOnly")=="yes" and p.is_hidden("#clearServicesBtn")
        assert p.locator(".serviceFilter:checked").count()==0
        p.click('#clearFiltersBtn')
        assert counts()==(12,18)
        p.fill("#routeMinKm","40")
        p.fill("#routeKm","60")
        p.fill("#routeMinGain","700")
        p.fill("#routeGain","900")
        assert counts()==(3,4), counts()
        p.fill("#routeMinKm","61")
        assert counts()==(0,0) and "mínim" in p.inner_text("#routeSummary")
        p.fill("#routeMinKm","59.1")
        p.fill("#routeKm","59.1")
        assert counts()==(1,1)
        p.click("#clearFiltersBtn")
        p.fill('#searchInput','martis')
        assert counts()==(1,3) and 'Pont de Martís' in p.inner_text('.bb-tracks')
        p.fill('#searchInput','  Ihaben   IZARPE basaburua  ')
        assert counts()==(1,1) and 'Ihaben / Cia' in p.inner_text('.bb-tracks')
        p.click(".bb-places summary")
        assert "Ultzama" in p.inner_text(".bb-places ul")
        assert p.evaluate("document.documentElement.scrollWidth")<=w
        p.fill('#searchInput','pelegri briolf banyoles serinya volta')
        assert counts()==(0,0)
        p.fill('#searchInput','irurtzun')
        assert counts()==(1,2)
        p.fill('#searchInput',"salata aiguamolls castello")
        assert counts()==(1,1) and "Castelló d’Empúries" in p.inner_text('.bb-tracks')
        p.fill('#searchInput',"castello d'empuries")
        assert counts()==(1,1) and "Castelló d’Empúries" in p.inner_text('.bb-tracks')
        p.fill('#routeKm','40')
        assert counts()==(0,0)
        p.click('#clearFiltersBtn')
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
        assert p.locator("#trackAuthor option").count()==6
        p.select_option("#trackAuthor","VISIT ROSES")
        assert counts()==(1,3)
        p.fill("#searchInput","Izarpe")
        assert counts()==(0,0)
        p.fill("#searchInput","")
        p.reload()
        p.locator(".bb-wikiloc").first.wait_for()
        assert counts()==(1,3) and p.input_value("#trackAuthor")=="VISIT ROSES"
        p.click("#clearFiltersBtn")
        assert counts()==(12,18) and not p.input_value("#trackAuthor")
        p.select_option("#routeOnly","yes")
        for author,n in [("Visit Roses",3),("Turisme Pla",3),("anphos",1),("jordi_espi",1),("Julius Peracaula",1)]:
            p.fill("#searchInput","autor:"+author)
            assert counts()==(1,n),(author,counts())
            credits=p.locator(".bb-wikiloc").all_text_contents()
            assert len(credits)==n and all(author.lower() in c.lower() for c in credits)
        p.fill("#searchInput","autor:anphos peracaula")
        assert counts()==(0,0)
        p.fill("#searchInput","")
        for kind,expected in [("wikiloc",(3,9)),("tourism",(2,6)),("hotel",(1,3))]:
            p.select_option("#routeOnly",kind)
            assert counts()==expected,counts()
            assert p.locator(".bb-wikiloc:visible").count()==expected[1]
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        p.select_option('#routeOnly','profile')
        assert counts()==(1,9)
        p.select_option("#routeOrder","grade")
        slopes=p.locator(".bb-steepest").all_text_contents()
        gains=[int(re.search(r"[+](\d+) m",s)[1]) for s in slopes]
        assert gains==[51,64,72,82,96,116,134,134,174],gains
        box=p.locator(".bb-plan input").first
        box.check()
        last=p.locator(".bb-plan input").last
        last.check()
        assert "(2/2 amb GPX) · 17,4 %" in p.inner_text(".bb-plan-total")
        joins=p.locator("ul[aria-label='Separació entre recorreguts'] li")
        assert joins.count()==1 and "2 m en línia recta" in joins.inner_text()
        assert "Connexió pedalable sense verificar" in joins.inner_text()
        original=joins.inner_text()
        p.select_option("#planOrder","selected")
        box.uncheck()
        box.check()
        reversed_join=joins.inner_text()
        assert reversed_join!=original and "0 m en línia recta" in reversed_join
        with p.expect_download() as ordered:
            p.get_by_role("button",name="Descarrega el pla (.txt)").click()
        assert reversed_join in ordered.value.path().read_text(encoding="utf-8")
        p.select_option("#planOrder","")
        assert joins.inner_text()==original
        last.uncheck()
        assert joins.count()==0
        assert "(1/1 amb GPX) · 5,1 %" in p.inner_text(".bb-plan-total")
        with p.expect_download() as download:
            p.get_by_role("button",name="Descarrega el pla (.txt)").click()
        saved=download.value.path().read_text(encoding="utf-8")
        base_url=p.locator(".bb-result-footer a").first.evaluate("a=>a.href")
        assert "Fitxa de la base · "+base_url in saved and "Ubicació de la base · " in saved
        assert "(1/1 amb GPX) · 5,1 %" in saved
        assert slopes[0] in saved and slopes[-1] not in saved
        box.uncheck()
        p.select_option("#routeOrder","")
        access=p.locator(".bb-track-access").all_text_contents()
        assert len(access)==9 and all(re.search(r"Inici GPX \d+ m · Final GPX \d+ m",a) for a in access)
        print([a.split("Inici GPX ")[1] for a in access])
        assert p.locator(".bb-steepest:visible").count()==9
        bands=p.locator(".bb-common-scale rect").evaluate_all(
            "nodes=>nodes.map(n=>[n.x.baseVal.value,n.width.baseVal.value])")
        assert len(bands)==9 and all(0<=x and x+w<=300 and w==bands[0][1] for x,w in bands)
        lines=p.locator('.bb-common-scale polyline').evaluate_all(
            "nodes=>nodes.map(n=>n.points.getItem(n.points.length-1).x)")
        assert len(lines)==9 and 63 < min(lines) < 64 and 282 < max(lines) < 284
        p.fill('#routeKm','25')
        assert counts()==(1,2)
        assert p.locator('.bb-common-scale polyline').first.evaluate(
            "n=>n.points.getItem(n.points.length-1).x")==min(lines)
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        p.click('#clearFiltersBtn')
        p.select_option('#routeOnly','yes')
        links=p.locator('.bb-tracks a:not(.bb-route-source)').evaluate_all("links=>links.map(a=>[a.href,a.firstChild.textContent])")
        assert len(links)==18
        sources=p.locator(".bb-route-source:not(.bb-wikiloc)").evaluate_all("""nodes=>nodes.map(a=>({
            url:a.href, safe:a.protocol==='https:' && a.target==='_blank' &&
            a.relList.contains('noreferrer') && a.relList.contains('noopener') &&
            a.getAttribute('aria-label').includes(a.previousElementSibling.firstChild.textContent)
        }))""")
        assert len(sources)==18 and all(s["safe"] for s in sources)
        assert len({s["url"] for s in sources})==16
        tracks=p.locator(".bb-wikiloc")
        assert tracks.count()==9,tracks.all_text_contents()
        assert tracks.evaluate_all(r"""nodes=>nodes.every(a=>a.target==="_blank" &&
            a.relList.contains("noreferrer") && a.relList.contains("noopener") &&
            /^https:\/\/(ca|es)\.wikiloc\.com\//.test(a.href))""")
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        notes=0
        both_counts=[]
        mode_counts=[]
        for url,name in links:
            p.goto(url,wait_until='domcontentloaded')
            assert p.inner_text('#routeName',timeout=2000)==name, (url,name)
            related=p.locator(".related-rides a")
            targets=related.evaluate_all("links => links.map(a=>a.href)")
            assert len(set(targets))==2 and url not in targets, (name,targets)
            assert all(target in dict(links) for target in targets), targets
            assert all(" km" in line for line in related.all_text_contents())
            assert related.locator("small").count()==2
            selector=p.locator(".related-rides select")
            same=p.locator(".related-rides input")
            same.check()
            mode_counts.append(related.count())
            if url.endswith("id=5"):
                assert {a.split("?id=")[1].split("&")[0] for a in related.evaluate_all("links=>links.map(a=>a.href)")}=={"4","6"}
                selector.select_option("gain")
                assert related.count()==0
                selector.select_option("near")
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
            same.uncheck()
            selector.select_option("both")
            both_counts.append(related.count())
            assert all("km menys" in line and "m de pujada menys" in line for line in related.all_text_contents())
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
            selector.select_option("gain")
            assert all("m de pujada menys" in line for line in related.all_text_contents())
            if url.endswith("id=5"):
                assert "384 m de pujada menys" in related.first.inner_text()
            selector.select_option("short")
            assert all("km menys" in line for line in related.all_text_contents())
            if url.endswith("id=7"):
                assert related.count()==0 and "Cap altra ruta" in p.inner_text(".related-rides")
            selector.select_option("near")
            assert related.count()==2
            if '/route.html?' in url:
                button=p.locator('#startFocus')
                button.wait_for(timeout=4000)
                gap=int(p.inner_text('#startGap').split('· ')[1].split()[0])
                assert 120 <= gap <= 140, (name,gap)
                button.click()
                assert button.inner_text()=='Veure ruta sencera'
                assert p.locator('.gpx-start').is_visible()
                def separation():
                    return abs(p.locator(".gpx-start").bounding_box()["y"] - p.locator(".leaflet-marker-icon").first.bounding_box()["y"])
                assert separation()>80
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
                button.click()
                assert button.inner_text()=='Veure base i sortida'
                assert separation()<50
                climb=p.locator("#climbFocus")
                profile=p.locator("#profileClimb")
                assert "pendent mitjà" in profile.inner_text()
                profile.click(timeout=3000)
                profile.click(timeout=3000)
                assert p.evaluate("document.activeElement.id==='climbFocus'")
                assert p.locator(".gpx-climb").is_visible()
                assert climb.inner_text()=="Veure ruta sencera"
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
                climb.click()
                assert p.locator(".gpx-climb").count()==0 and separation()<50
                if url.endswith("id=9"):
                    p.locator("#gpxFile").set_input_files("bike-bases/data/gpx/izarpe-route-9.gpx")
                    profile.wait_for(state="hidden",timeout=3000)
                    assert climb.is_hidden()
            elif p.locator('#routeAdvice').is_visible():
                notes+=1
                if name=='Volta pel Pla de Martís':
                    assert 'Casa dels Enginyers' in p.inner_text('#routeAdvice')
            assert not errors, errors
        print("combined",sum(bool(n) for n in both_counts),sum(both_counts))
        example=next(href for href,_ in links if href.endswith("id=5"))
        p.goto(example+"&compare=invalid&sameMode=no&extra=ignore")
        assert selector.input_value()=="near" and not same.is_checked()
        same.check()
        selector.select_option("short")
        p.reload()
        assert selector.input_value()=="short" and same.is_checked()
        assert related.count()==0
        selector.select_option("near")
        related.first.click()
        p.wait_for_url("**/route.html?id=4&sameMode=1")
        assert same.is_checked() and "extra" not in p.url
        selector.select_option("both")
        p.reload()
        assert selector.input_value()=="both" and same.is_checked()
        assert related.count()==1 and "477 m de pujada menys" in related.first.inner_text()
        selector.select_option("gain")
        related.first.click()
        p.wait_for_url("**/route.html?id=5&compare=gain&sameMode=1")
        assert selector.input_value()=="gain" and same.is_checked()
        same.uncheck()
        selector.select_option("near")
        assert p.url==example
        assert sorted(mode_counts)==[0]*4+[1]*2+[2]*12,mode_counts
        assert notes==6
        print(len(links),'detail links verified')
        p.close()
    b.close()
