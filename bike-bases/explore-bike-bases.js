(() => {
  "use strict";

  const els = {
    minKm: document.getElementById("routeMinKm"),
    minGain: document.getElementById("routeMinGain"),
    km: document.getElementById("routeKm"),
    gain: document.getElementById("routeGain"),
    order: document.getElementById("routeOrder"),
    minimum: document.getElementById("minMatches"),
    place: document.getElementById("routePlace"),
    secondPlace: document.getElementById("routeSecondPlace"),
    trackAuthor: document.getElementById("trackAuthor"),
    only: document.getElementById("routeOnly"),
    search: document.getElementById("searchInput"),
    type: document.getElementById("typeFilter"),
    mode: document.getElementById("modeFilter"),
    score: document.getElementById("scoreFilter"),
    nearby: document.getElementById("nearbyBtn"),
    clearServices: document.getElementById("clearServicesBtn"),
    clear: document.getElementById("clearFiltersBtn"),
    locationStatus: document.getElementById("locationStatus"),
    sort: document.getElementById("sortFilter"),
    list: document.getElementById("bikeBaseList"),
    count: document.getElementById("resultCount"),
    empty: document.getElementById("emptyState"),
    serviceFilters: Array.from(
      document.querySelectorAll(".serviceFilter")
    )
  };

  const state = {
    items: [],
    filtered: [],
    userLocation: null,
    markers: [],
    markerLayer: null
  };

  const map = L.map(
    "bikeBaseExploreMap",
    { preferCanvas: true }
  ).setView([42.15, 1.5], 7);

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }
  ).addTo(map);

  state.markerLayer = L.layerGroup().addTo(map);

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’‘]/g, "'")
      .toLowerCase()
      .trim();
  }

  function visualForType(type) {
    switch (String(type || "").toLowerCase()) {
      case "camping":
        return { icon: "⛺", label: "Càmping" };
      case "hotel":
        return { icon: "🏨", label: "Hotel" };
      case "hostel":
        return { icon: "🛏️", label: "Hostel" };
      case "apartment":
      case "apartament":
      case "house":
      case "casa-rural":
        return { icon: "🏠", label: "Casa / apartament" };
      default:
        return { icon: "📍", label: "Allotjament" };
    }
  }

  function haversineKm(a, b) {
    const R = 6371;
    const rad = value => value * Math.PI / 180;

    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);

    const aa =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a.lat)) *
      Math.cos(rad(b.lat)) *
      Math.sin(dLng / 2) ** 2;

    return 2 * R * Math.atan2(
      Math.sqrt(aa),
      Math.sqrt(1 - aa)
    );
  }

  function distanceLabel(km) {
    if (!Number.isFinite(km)) return "";
    if (km < 10) return km.toFixed(1).replace(".", ",") + " km";
    return Math.round(km) + " km";
  }

  function typeProfileUrl(item) {
    return item.summary.profileUrlFromBikeBases || "./";
  }

  function createMarkerIcon(item) {
    const visual = visualForType(item.summary.type);

    return L.divIcon({
      className: "bb-explore-marker-wrap",
      html:
        '<div class="bb-explore-marker">' +
          '<span class="type">' + visual.icon + '</span>' +
          '<span class="bike">🚲</span>' +
        '</div>',
      iconSize: [52, 52],
      iconAnchor: [26, 26],
      popupAnchor: [0, -28]
    });
  }

  function renderMap() {
    state.markerLayer.clearLayers();
    state.markers = [];

    const positions = [];

    state.filtered.forEach(item => {
      if(item.summary.lat==null||item.summary.lng==null)return;
      const lat = Number(item.summary.lat);
      const lng = Number(item.summary.lng);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return;
      }

      const marker = L.marker(
        [lat, lng],
        {
          icon: createMarkerIcon(item),
          title: item.summary.name
        }
      );

      const modes = (item.summary.modeLabels || []).join(" · ");

      marker.bindPopup(
        '<div class="bb-explore-popup">' +
          '<strong>' + item.summary.name + '</strong>' +
          '<span>Bike Friendly ' + (item.rating.score ?? "—") + '/100</span>' +
          '<span>' + modes + '</span>' +
          '<a href="' + typeProfileUrl(item) + '">Veure Bike Base →</a>' +
        '</div>'
      );

      marker.addTo(state.markerLayer);

      state.markers.push({ item, marker });
      positions.push([lat, lng]);
    });

    if (positions.length === 1) {
      map.setView(positions[0], 11);
    } else if (positions.length > 1) {
      map.fitBounds(
        L.latLngBounds(positions).pad(0.2),
        { maxZoom: 9 }
      );
    }
  }

  function serviceLabels(item) {
    const labels = {
      bikeStorage: "🔒 Guarda-bicis",
      repair: "🔧 Taller",
      bikeWash: "🚿 Rentat",
      rental: "🚲 Lloguer",
      ebikeRental: "Lloguer d’e-bike",
      ebikeCharging: "Càrrega d’e-bike",
      tourGuide: "Guiatge",
      earlyBreakfast: "Esmorzar d’hora",
      freshWater: "Aigua fresca",
      restaurant: "Restaurant",
      supermarket: "Supermercat",
      pool: "Piscina",
      cyclingArea: "Zona ciclista",
      sportMassage: "Massatge esportiu"
    };

    return Object.entries(labels)
      .filter(([key]) =>
        item.detail.services &&
        item.detail.services[key] === true
      )
      .map(([, label]) => label);
  }

  function serviceBadges(item) {
    return serviceLabels(item).map(label =>
        '<span>' + label + '</span>'
      )
      .join("");
  }

  const ranges = [[els.minKm, els.km], [els.minGain, els.gain]];
  const [speed, stops, limit] = ["rideSpeed", "rideStops", "rideLimit"].map(id => document.getElementById(id));
  const transfer = document.getElementById("rideTransfer");
  const climb = document.getElementById("rideClimb");
  const departure = document.getElementById("rideStart");
  const deadline = document.getElementById("rideDeadline");
  const grade = document.getElementById("routeGrade");
  const radius = document.getElementById("routeRadius");
  function endpointGaps(base, id) {
    const track = base.id === "camping-izarpe" && window.IZARPE_PROFILES?.[id];
    if (!track || ![base, track.start, track.end].every(point =>
      Number.isFinite(point?.lat) && Number.isFinite(point?.lng))) return null;
    return [track.start, track.end].map(point => Math.round(haversineKm(base, point) * 1000));
  }
  const density = document.getElementById("routeDensity");
  function gainPerKm(route) {
    const gain = route.ascentM ?? route.elevationGainM;
    if (!Number.isFinite(gain) || gain < 0 || !Number.isFinite(route.distanceKm) || route.distanceKm <= 0) return null;
    return Math.round(10 * gain / route.distanceKm) / 10;
  }
  const inputs = [...ranges.flat(), density, radius, grade, speed, stops, limit, climb, transfer, departure, deadline];
  function availableMinutes() {
    if (!deadline.value) return Infinity;
    return ((deadline.valueAsNumber - departure.valueAsNumber) / 60000 + 1440) % 1440;
  }
  function timeBudget() {
    return Math.min(availableMinutes(), limit.value ? limit.valueAsNumber : Infinity);
  }
  function arrival(minutes, label = "Arribada estimada") {
    if (!departure.value || minutes === null) return "";
    const total = departure.valueAsNumber / 60000 + minutes;
    const days = Math.floor(total / 1440);
    const two = n => String(n).padStart(2, "0");
    const suffix = days === 0 ? "" : days === 1 ? " (l’endemà)" : " (+" + days + " dies)";
    return label + " · " + two(Math.floor(total / 60) % 24) + ":" + two(total % 60) + suffix;
  }
  function latestStart(minutes) {
    if (!deadline.value || !Number.isFinite(minutes) || minutes > timeBudget()) return "";
    return arrival(availableMinutes() - minutes, "Última sortida estimada per arribar a temps");
  }
  function estimate(km, gain) {
    if (!speed.value || !Number.isFinite(km)) return null;
    let extra = 0;
    if (climb.valueAsNumber > 0) {
      if (!Number.isFinite(gain)) return null;
      extra = gain * climb.valueAsNumber / 100;
    }
    return Math.ceil(km * 60 / speed.valueAsNumber + extra) + Number(stops.value);
  }
  const hasRange = () => inputs.some(input => input.value || input.validity.badInput);

  function rangeError() {
    if (!density.validity.valid) return "Indica una pujada per km de zero o més amb un màxim d’un decimal.";
    if (!radius.validity.valid) return "Indica un radi en metres enters de zero o més.";
    if (!grade.validity.valid) return "Indica un pendent de zero o més amb un màxim d’un decimal.";
    if (!departure.validity.valid) return "Completa l’hora de sortida.";
    if (!deadline.validity.valid) return "Completa l’hora límit d’arribada.";
    if (deadline.value && !departure.value) return "Indica l’hora de sortida per calcular el temps disponible.";
    if (availableMinutes() === 0) return "Tria hores diferents per a la sortida i l’arribada.";
    if (!transfer.validity.valid) return "Indica entre 0 i 1440 minuts enters de trasllat.";
    if (!climb.validity.valid) return "El marge de pujada ha de ser zero o positiu.";
    if (!speed.validity.valid || (!speed.value && (els.order.value === "time" || departure.value || transfer.valueAsNumber > 0 || stops.value || limit.value || climb.valueAsNumber > 0))) {
      return "Indica una velocitat mitjana d’almenys 0,1 km/h.";
    }
    if (!stops.validity.valid || !limit.validity.valid || stops.valueAsNumber >= limit.valueAsNumber) {
      return "Indica minuts enters i deixa temps per pedalar després de les pauses.";
    }
    if (ranges.flat().some(input => !input.validity.valid)) {
      return "Introdueix valors numèrics iguals o superiors a zero.";
    }
    if (ranges.some(([low, high]) => low.valueAsNumber > high.valueAsNumber)) {
      return "El mínim no pot superar el màxim. Revisa la distància i el desnivell.";
    }
    return "";
  }

  function within(value, low, high) {
    if (!low.value && !high.value) return true;
    return Number.isFinite(value) && (!low.value || value >= low.valueAsNumber) &&
      (!high.value || value <= high.valueAsNumber);
  }

  const publishers = new Map([
    ["https://turisme.plaestany.cat", "Turisme del Pla de l’Estany"],
    ["https://visitroses.cat", "Visit Roses"],
    ["https://www.campingsnavarra.com", "Campings Navarra"],
    ["https://www.hotelcarlemanygirona.com", "Recomanacions de l’Hotel Carlemany"]
  ]);

  function routePlaces(route) {
    return route.pois || route.highlights?.map(h => h.title) || [];
  }

  function sourceLink(route) {
    const raw = route.sourceUrl || route.officialUrl;
    if (!raw) return null;
    let url;
    try { url = new URL(raw); } catch { return null; }
    const publisher = publishers.get(url.origin);
    if (!publisher || url.protocol !== "https:" || url.username || url.password) return null;
    const source = document.createElement("a");
    source.className = "bb-route-source";
    source.href = url.href;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    source.textContent = publisher + " ↗";
    source.setAttribute("aria-label", publisher + " · " + route.name + " (pestanya nova)");
    return source;
  }

  function trackKind(route) {
    const match = /^https:\/\/(?:ca|es)\.wikiloc\.com\/rut[ae]s-[a-z-]+\/[a-z0-9-]+-(\d+)$/.exec(route.trackUrl);
    if (!match || match[1] !== route.wikilocId || !route.trackAuthor) return null;
    let origin;
    try { origin = new URL(route.sourceUrl).origin; } catch { return "wikiloc"; }
    if ((origin === "https://turisme.plaestany.cat" && route.trackAuthor === "TURISME PLA DE L'ESTANY") ||
        (origin === "https://visitroses.cat" && route.trackAuthor === "VISIT ROSES")) return "tourism";
    if (origin === "https://www.hotelcarlemanygirona.com") return "hotel";
    return "wikiloc";
  }

  function trackLink(route) {
    if (!trackKind(route)) return null;
    const link = document.createElement("a");
    link.className = "bb-route-source bb-wikiloc";
    link.href = route.trackUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Traçat a Wikiloc · " + route.trackAuthor + " ↗";
    link.setAttribute("aria-label", link.textContent + " · " + route.name + " (pestanya nova)");
    return link;
  }

  const planOrder = document.getElementById("planOrder");
  const plans = new Map();
  function summarizePlans() {
    const output = document.getElementById("planSummary");
    const links = document.getElementById("planLinks");
    links.replaceChildren();
    const counts = [];
    let total = 0, visible = 0;
    for (const item of state.items) {
      const selected = plans.get(item.summary.id);
      if (!selected?.size) continue;
      const shown = state.filtered.includes(item)
        ? item.matches.filter(route => selected.has(route.id)).length : 0;
      total += selected.size;
      visible += shown;
      if (shown) {
        const jump = document.createElement("button");
        jump.type = "button";
        jump.textContent = "Revisa les sortides · " + item.summary.name;
        jump.onclick = () => {
          const card = els.list.children[state.filtered.indexOf(item)];
          const box = card?.querySelector(".bb-plan input:checked");
          if (!box) return;
          box.closest("details").open = true;
          box.focus();
          box.scrollIntoView({block: "center"});
        };
        links.append(jump);
      }
      counts.push(item.summary.name + " (" + shown + "/" + selected.size + ")");
    }
    output.hidden = !total;
    output.textContent = total ? "Sortides seleccionades visibles · " + visible + "/" + total +
      " · " + counts.join(" · ") + (visible < total
        ? " · Les sortides fora dels filtres es conserven però no entren als totals ni al TXT." : "") : "";
  }

  function renderList() {
    summarizePlans();
    els.count.textContent = String(state.filtered.length);
    els.empty.classList.toggle("hidden", state.filtered.length !== 0);

    const total = state.filtered.reduce((sum, item) => sum + item.matches.length, 0);
    document.getElementById("routeSummary").textContent =
      rangeError() || total + " fitxes de ruta amb aquests filtres · Les rutes de l’entorn poden començar fora de la base.";
    els.list.innerHTML = state.filtered
      .map(item => {
        const s = item.summary;
        const visual = visualForType(s.type);
        const modes = (s.modeLabels || []).join(" · ");
        const distance =
          Number.isFinite(item.distanceKm)
            ? '<span class="bb-distance">◎ ' +
              distanceLabel(item.distanceKm) +
              '</span>'
            : "";

        const serviceCount = serviceLabels(item).length;
        return `
          <article class="bb-result-card">
            <div class="bb-result-type">
              <span class="bb-type-icon">${visual.icon}</span>
              <span>${visual.label}</span>
            </div>

            <div class="bb-result-head">
              <div>
                <h3>${s.name}</h3>
                <p>${s.locality || ""} · ${s.region || ""}</p>
              </div>

              <div class="bb-result-score">
                <strong>${item.rating.score ?? "—"}</strong>
                <span>/100</span>
              </div>
            </div>

            <div class="bb-result-meta">
              <span class="bb-match-count">${item.matches.length === 1 ? "1 fitxa coincident" : item.matches.length + " fitxes coincidents"}</span>
              <span class="bb-service-total">${serviceCount === 1 ? "1 servei declarat" : serviceCount + " serveis declarats"}</span>
              <span>🚲 ${Number(s.routesCount || 0)} rutes declarades</span>
              <span>${modes}</span>
              ${distance}
            </div>

            <div class="bb-result-services">
              ${serviceBadges(item)}
            </div>

            <div class="bb-result-footer">
              <span class="bb-result-status">
                ${s.statusLabel || "Informació pública"}
              </span>

              <a href="${typeProfileUrl(item)}">
                Veure Bike Base →
              </a>
            </div>
          </article>
        `;
      })
      .join("");

    state.filtered.forEach((item, index) => {
      if (!item.matches.length) return;
      const details = document.createElement("details");
      details.className = "bb-tracks";
      details.open = Boolean(els.order.value || els.minimum.value || els.search.value || els.place.value || els.only.value || els.trackAuthor.value || hasRange());
      const summary = document.createElement("summary");
      summary.textContent = "Veure recorreguts (" + item.matches.length + ")";
      details.append(summary);
      const id = item.summary.id;
      if (!plans.has(id)) plans.set(id, new Set());
      const selected = plans.get(id);
      if (selected.size) details.open = true;
      const total = document.createElement("output");
      total.className = "bb-plan-total";
      const reset = document.createElement("button");
      reset.type = "button";
      reset.textContent = "Buida la selecció";
      const save = document.createElement("button");
      save.type = "button";
      save.textContent = "Descarrega el pla (.txt)";
      const connections = document.createElement("ul");
      connections.setAttribute("aria-label", "Separació entre recorreguts");
      const schedule = document.createElement("ol");
      schedule.setAttribute("aria-label", "Horari estimat del pla");
      const rides = new Map();
      function plannedRoutes() {
        const visible = item.matches.filter(route => selected.has(route.id));
        if (planOrder.value !== "selected") return visible;
        const byId = new Map(visible.map(route => [route.id, route]));
        return Array.from(selected, key => byId.get(key)).filter(Boolean);
      }
      save.onclick = () => {
        const lines = [item.summary.name, total.textContent];
        for (const row of connections.children) lines.push(row.textContent);
        for (const row of schedule.children) lines.push(row.textContent);
        const {locality, region, profileUrlFromBikeBases} = item.summary;
        const locationLabel = [locality, region].filter(Boolean).join(" · ");
        if (locationLabel) lines.push("Ubicació de la base · " + locationLabel);
        if (profileUrlFromBikeBases) {
          const profileUrl = new URL(profileUrlFromBikeBases, document.baseURI);
          if (profileUrl.origin === window.location.origin) lines.push("Fitxa de la base · " + profileUrl.href);
        }
        const services = serviceLabels(item);
        if (services.length) lines.push("Serveis de la base segons la fitxa · " + services.join(", "));
        if (speed.value) lines.push([
          departure.value && "Sortida " + departure.value,
          deadline.value && "Arribada límit " + deadline.value +
            (deadline.valueAsNumber < departure.valueAsNumber ? " (l’endemà)" : ""),
          limit.value && "Durada màxima " + limit.value + " min",
          speed.value + " km/h", (stops.value || 0) + " min de pausa per ruta",
          (climb.value || 0) + " min extra per 100 m de pujada"
        ].filter(Boolean).join(" · "));
        for (const route of plannedRoutes()) {
          lines.push("", ...rides.get(route.id));
        }
        const file = document.createElement("a");
        file.download = "bicipark-" + id + ".txt";
        file.href = URL.createObjectURL(new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"}));
        file.click();
        setTimeout(() => URL.revokeObjectURL(file.href), 30000);
      };
      function updatePlan() {
        const visible = plannedRoutes();
        const hidden = selected.size - visible.length;
        const sum = (key, unit) => visible.every(r => Number.isFinite(r[key]))
          ? visible.reduce((n, r) => n + r[key], 0).toLocaleString("ca", {maximumFractionDigits: 2}) + unit
          : "Total incomplet (" + unit.trim() + ")";
        connections.replaceChildren();
        connections.hidden = visible.length < 2;
        for (let i = 1; i < visible.length; i++) {
          const previous = visible[i - 1];
          const next = visible[i];
          const row = document.createElement("li");
          const separation = previous.gaps && next.gaps
            ? Math.round(haversineKm(window.IZARPE_PROFILES[previous.id].end,
                window.IZARPE_PROFILES[next.id].start) * 1000) + " m en línia recta (aprox.)"
            : "Sense dades dels extrems GPX";
          row.textContent = "Final de " + previous.name + " → inici de " + next.name +
            " · " + separation + " · Connexió pedalable sense verificar";
          connections.append(row);
        }
        schedule.replaceChildren();
        schedule.hidden = true;
        const gap = visible.length > 1 ? Number(transfer.value) : 0;
        const transferTotal = gap * Math.max(0, visible.length - 1);
        let duration = "";
        if (visible.length && speed.value) {
          const minutes = visible.reduce((n, r) => n + (r.minutes ?? NaN), transferTotal);
          duration = Number.isSafeInteger(minutes)
            ? " · Temps estimat total: " + Math.floor(minutes / 60) + " h " + minutes % 60 + " min" +
              (Number(stops.value) ? " (parades per sortida incloses)" : "")
            : " · Temps total incomplet";
          if (Number.isSafeInteger(minutes)) {
            if (departure.value) duration += " · Si les fas seguides · " + arrival(minutes);
            if (departure.value && visible.length > 1) {
              schedule.hidden = false;
              let elapsed = 0;
              for (const route of visible) {
                const row = document.createElement("li");
                const start = arrival(elapsed, "Sortida estimada");
                elapsed += route.minutes;
                row.textContent = route.name + " · " + start + " · " + arrival(elapsed);
                schedule.append(row);
                elapsed += gap;
              }
            }
            if (latestStart(minutes)) duration += " · " + latestStart(minutes);
            const budget = timeBudget();
            if (Number.isFinite(budget)) {
              const margin = budget - minutes;
              duration += margin < 0
                ? " · El conjunt supera el límit en " + (-margin) + " min"
                : " · Marge del conjunt: " + margin + " min";
            }
          }
        }
        const profiled = visible.filter(r => Number.isFinite(r.peakKmGain));
        const peak = profiled.reduce((best, r) =>
          !best || r.peakKmGain > best.peakKmGain ? r : best, null);
        const peakSummary = peak
          ? " · Pendent mitjà estimat més alt en 1 km (" + profiled.length + "/" +
            visible.length + " amb GPX) · " + (peak.peakKmGain / 10).toLocaleString("ca") +
            " % · " + peak.name
          : "";
        total.textContent = selected.size
          ? "Sortides visibles seleccionades · " + visible.length +
            (visible.length ? " · " + sum("distanceKm", " km") + " · " + sum("gain", " m+") : "") +
            duration + peakSummary + (hidden ? " · Fora del filtre i del total: " + hidden : "") +
            (gap ? " · Trasllats manuals inclosos · " + gap + " min entre sortides (" + transferTotal + " min en total)" : " · Sense trasllats")
          : "Selecciona sortides per sumar distància i desnivell.";
        save.hidden = !visible.length;
        reset.hidden = !selected.size;
      }
      reset.onclick = () => {
        selected.clear();
        details.querySelectorAll(".bb-plan input").forEach(box => { box.checked = false; });
        updatePlan();
        summarizePlans();
        rememberSearch();
        summary.focus();
      };
      details.append(total, reset, save, schedule, connections);
      updatePlan();
      for (const route of item.matches) {
        const link = document.createElement("a");
        link.href = route.page + "?id=" + encodeURIComponent(route.id);
        const metrics = document.createElement("small");
        metrics.textContent = [route.modeLabel,
          Number.isFinite(route.distanceKm) && route.distanceKm.toLocaleString("ca") + " km",
          Number.isFinite(route.gain) && route.gain + " m+",
          Number.isFinite(route.density) && route.density.toLocaleString("ca") + " m+/km"].filter(Boolean).join(" · ");
        link.append(route.name, metrics);
        if (route.gaps) {
          const access = document.createElement("small");
          access.className = "bb-track-access";
          access.textContent = "Des de la base en línia recta (aprox.) · Inici GPX " +
            route.gaps[0] + " m · Final GPX " + route.gaps[1] + " m";
          link.append(access);
        }
        const marginText = route.minutes !== null && Number.isFinite(timeBudget()) &&
          "Marge estimat de la ruta · " + (timeBudget() - route.minutes) + " min";
        if (route.duration || route.minutes !== null) {
          const time = document.createElement("small");
          const minutes = route.minutes;
          time.textContent = [
            arrival(minutes), latestStart(minutes),
            marginText,
            minutes !== null && "Temps estimat · " + Math.floor(minutes / 60) + " h " + minutes % 60 + " min",
            climb.valueAsNumber > 0 && "Pujada inclosa · +" +
              (route.gain * climb.valueAsNumber / 100).toLocaleString("ca", {maximumFractionDigits: 2}) + " min",
            route.duration && "Catàleg · " + route.duration
          ].filter(Boolean).join(" / ");
          link.append(time);
        }
        if (route.matchedPlaces.length) {
          const places = document.createElement("small");
          places.textContent = "Destacats · " + route.matchedPlaces.join(" · ");
          link.append(places);
        }
        const profile = item.summary.id === "camping-izarpe" && window.IZARPE_PROFILES?.[route.id];
        if (profile) {
          const ns = "http://www.w3.org/2000/svg";
          const svg = document.createElementNS(ns, "svg");
          svg.setAttribute("viewBox", "0 0 300 52");
          svg.setAttribute("preserveAspectRatio", "none");
          svg.setAttribute("aria-hidden", "true");
          const compare = els.only.value === "profile" || Boolean(grade.value) || els.order.value === "grade";
          const points = compare ? profile.common : profile.line;
          const end = points.split(" ").pop().split(",")[0];
          if (compare) {
            svg.classList.add("bb-common-scale");
            for (const x of [0, 75, 150, 225, 300]) {
              const grid = document.createElementNS(ns, "path");
              grid.setAttribute("d", "M" + x + " 0V52");
              grid.setAttribute("stroke", "#a4cfc4");
              svg.append(grid);
            }
          }
          const area = document.createElementNS(ns, "polygon");
          area.setAttribute("points", "0,52 " + points + " " + end + ",52");
          area.setAttribute("fill", "#9de0c6");
          const ridge = document.createElementNS(ns, "polyline");
          ridge.setAttribute("points", points);
          ridge.setAttribute("fill", "none");
          ridge.setAttribute("stroke", "#116356");
          ridge.setAttribute("stroke-width", "2");
          ridge.setAttribute("vector-effect", "non-scaling-stroke");
          svg.append(area, ridge);
          if (compare) {
            const {km, bottom, top} = profile.scale;
            const axis = document.createElement("small");
            axis.textContent = "Escala comuna · 0–" + km + " km · " + bottom + "–" + top + " m";
            link.append(axis);
          }
          const label = document.createElement("small");
          label.textContent = "Altitud GPX · " + profile.low + "–" + profile.high + " m" +
            (compare ? " · Track: " + (profile.meters / 1000).toLocaleString("ca", {maximumFractionDigits: 2}) + " km" : " · Escala pròpia");
          link.append(svg, label);
          if (profile.steepestKm) {
            const {startM, netM} = profile.steepestKm;
            const scale = 300 / (compare ? profile.scale.km * 1000 : profile.meters);
            const band = document.createElementNS(ns, "rect");
            band.setAttribute("x", startM * scale);
            band.setAttribute("width", 1000 * scale);
            band.setAttribute("height", 52);
            band.setAttribute("fill", "#cb5500");
            band.setAttribute("opacity", "0.45");
            svg.append(band);
            const info = document.createElement("small");
            info.className = "bb-steepest";
            const km = m => (m / 1000).toLocaleString("ca", {maximumFractionDigits: 2});
            info.textContent = "Quilòmetre amb més pujada neta (GPX) · km " +
              km(startM) + "–" + km(startM + 1000) + " · +" + netM +
              " m · Pendent mitjà estimat " + (netM / 10).toLocaleString("ca") + " %";
            link.append(info);
          }
        }
        details.append(link);
        const source = sourceLink(route);
        if (source) details.append(source);
        const track = trackLink(route);
        if (track) details.append(track);
        const highlights = routePlaces(route);
        if (highlights.length) {
          const panel = document.createElement("details");
          panel.className = "bb-places";
          const toggle = document.createElement("summary");
          toggle.textContent = "Llocs destacats de la fitxa (" + highlights.length + ")";
          toggle.setAttribute("aria-label", toggle.textContent + " · " + route.name);
          const list = document.createElement("ul");
          for (const place of highlights) {
            const row = document.createElement("li");
            if (els.secondPlace.value || place === els.place.value) {
              row.textContent = place;
            } else {
              const filter = document.createElement("button");
              filter.type = "button";
              filter.textContent = place;
              filter.setAttribute("aria-label", "Filtra les rutes per " + place);
              filter.onclick = () => {
                const target = els.place.value ? els.secondPlace : els.place;
                target.value = place;
                target.dispatchEvent(new Event("input", { bubbles: true }));
                target.focus();
              };
              row.append(filter);
            }
            list.append(row);
          }
          panel.append(toggle, list);
          details.append(panel);
        }
        rides.set(route.id, [
          route.name, metrics.textContent, link.querySelector(".bb-track-access")?.textContent,
          link.querySelector(".bb-steepest")?.textContent,
          Number.isFinite(route.minutes) && "Temps estimat · " + route.minutes + " min",
          highlights.length && "Llocs destacats de la fitxa · " + highlights.join(" · "),
          marginText, latestStart(route.minutes), link.href, source && "Font · " + source.href,
          track && "Traçat a Wikiloc · " + route.trackAuthor + " · " + track.href
        ].filter(Boolean));
        const label = document.createElement("label");
        label.className = "bb-plan";
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = selected.has(route.id);
        box.setAttribute("aria-label", "Selecciona " + route.name);
        box.onchange = () => {
          if (box.checked) selected.add(route.id);
          else selected.delete(route.id);
          updatePlan();
          summarizePlans();
          rememberSearch();
        };
        label.append(box, "Selecciona la sortida");
        details.append(label);
      }
      els.list.children[index].querySelector(".bb-result-footer").before(details);
    });
  }

  function selectedServices() {
    return els.serviceFilters
      .filter(input => input.checked)
      .map(input => input.value);
  }

  const modeTerms = new Map([
    ["carretera", "road"], ["road", "road"], ["gravel", "gravel"],
    ["btt", "mtb"], ["mtb", "mtb"]
  ]);

  function applyFilters() {
    const query = normalize(els.search.value);
    const author = query.startsWith("autor:") ? query.slice(6).trim() : "";
    const terms = (author ? "" : query).split(/\s+/).filter(Boolean);
    const requestedModes = new Set(terms.map(term => modeTerms.get(term)).filter(Boolean));
    const keywords = terms.filter(term => !modeTerms.has(term));
    const type = els.type.value;
    const mode = els.mode.value;
    const minimumScore = Number(els.score.value || 0);
    const requiredServices = selectedServices();

    let result = rangeError() ? [] : state.items.filter(item => {
      const s = item.summary;
      const d = item.detail;

      const haystack = normalize(
        [
          s.name,
          s.locality,
          s.region,
          s.categoryLabel,
          ...serviceLabels(item),
          ...(s.modeLabels || [])
        ].join(" ")
      );

      const routeTerms = keywords.filter(term => !haystack.includes(term));
      const baseMatch = routeTerms.length === 0;
      const izarpe = s.id === "camping-izarpe";
      const routes = izarpe ? window.BICIPARK_IZARPE_ROUTES :
        window.BICIPARK_BASE_ROUTES?.[s.id]?.routes;
      item.matches = (routes || []).map(route => ({
        matchedPlaces: !baseMatch ? routePlaces(route)
          .filter(place => routeTerms.some(term => normalize(place).includes(term))) : [],
        ...route, minutes: estimate(route.distanceKm, route.ascentM ?? route.elevationGainM), gain: route.ascentM ?? route.elevationGainM,
        density: gainPerKm(route),
        peakKmGain: izarpe ? window.IZARPE_PROFILES?.[route.id]?.steepestKm?.netM : null,
        gaps: endpointGaps(s, route.id),
        page: izarpe ? "./route.html" : "./base-route.html"
      })).filter(route =>
        (!els.place.value || routePlaces(route).includes(els.place.value)) &&
        (!els.secondPlace.value || routePlaces(route).includes(els.secondPlace.value)) &&
        (!els.trackAuthor.value || (trackKind(route) && route.trackAuthor === els.trackAuthor.value)) &&
        (els.only.value !== "wikiloc" || trackKind(route)) &&
        (!["tourism", "hotel"].includes(els.only.value) || trackKind(route) === els.only.value) &&
        (els.only.value !== "profile" || (izarpe && window.IZARPE_PROFILES?.[route.id])) &&
        (!density.value || (Number.isFinite(route.density) && route.density <= density.valueAsNumber)) &&
        (!radius.value || route.gaps?.every(m => m <= radius.valueAsNumber)) &&
        (!grade.value || (izarpe &&
          route.peakKmGain / 10 <= grade.valueAsNumber)) &&
        (!author || (trackKind(route) && normalize(route.trackAuthor).includes(author))) &&
        routeTerms.every(term => normalize(route.name).includes(term) ||
          route.matchedPlaces.some(place => normalize(place).includes(term))) &&
        (!requestedModes.size || requestedModes.has(route.mode)) &&
        (!mode || route.mode === mode) &&
        (!(climb.valueAsNumber > 0) || route.minutes !== null) &&
        (!deadline.value || (route.minutes !== null && route.minutes <= availableMinutes())) &&
        (!limit.value || (route.minutes !== null && route.minutes <= limit.valueAsNumber)) &&
        within(route.distanceKm, ...ranges[0]) && within(route.gain, ...ranges[1])
      ).sort((a, b) => {
        const order = els.order.value;
        const key = order === "grade" ? "peakKmGain" : order === "time" ? "minutes" :
          order === "density" ? "density" : order === "flat" || order === "climb" ? "gain" : "distanceKm";
        const direction = order === "long" || order === "climb" ? -1 : 1;
        if (!Number.isFinite(a[key])) return Number.isFinite(b[key]) ? 1 : 0;
        if (!Number.isFinite(b[key])) return -1;
        return direction * (a[key] - b[key]) || a.distanceKm - b.distanceKm;
      });
      if (item.matches.length < Number(els.minimum.value)) return false;
      if ((author || requestedModes.size || !baseMatch || els.place.value || els.only.value || els.trackAuthor.value || hasRange()) && !item.matches.length) {
        return false;
      }

      if (type && s.type !== type) {
        return false;
      }

      if (
        mode && !item.matches.length &&
        !(Array.isArray(s.modes) && s.modes.includes(mode))
      ) {
        return false;
      }

      if (item.rating.score < minimumScore) {
        return false;
      }

      return true;
    });

    const beforeServices = result;
    els.clearServices.hidden = !requiredServices.length;
    if (requiredServices.length) {
      const rides = result.reduce((sum, item) => sum + item.matches.length, 0);
      els.clearServices.textContent = "Treure només els serveis · " +
        (result.length === 1 ? "1 base" : result.length + " bases") + " · " +
        (rides === 1 ? "1 ruta" : rides + " rutes");
      result = result.filter(item => requiredServices.every(key => item.detail.services?.[key] === true));
    }

    const sort = els.sort.value;

    result.sort((a, b) => {
      if (sort === "name") {
        return a.summary.name.localeCompare(b.summary.name);
      }

      if (sort === "services") {
        return serviceLabels(b).length - serviceLabels(a).length ||
          b.matches.length - a.matches.length || a.summary.name.localeCompare(b.summary.name, "ca");
      }

      if (sort === "matches") {
        return b.matches.length - a.matches.length || a.summary.name.localeCompare(b.summary.name, "ca");
      }

      if (sort === "routes") {
        return Number(b.summary.routesCount || 0) -
               Number(a.summary.routesCount || 0);
      }

      if (sort === "distance") {
        const ad = Number.isFinite(a.distanceKm)
          ? a.distanceKm
          : Infinity;
        const bd = Number.isFinite(b.distanceKm)
          ? b.distanceKm
          : Infinity;
        return ad - bd;
      }

      return b.rating.score - a.rating.score;
    });

    for (const input of els.serviceFilters) {
      const bases = input.checked
        ? beforeServices.filter(item => requiredServices.every(key =>
            key === input.value || item.detail.services?.[key] === true))
        : result.filter(item => item.detail.services?.[input.value] === true);
      const routes = bases.reduce((sum, item) => sum + item.matches.length, 0);
      let badge = input.parentElement.querySelector(".bb-service-count");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "bb-service-count";
        input.parentElement.append(badge);
      }
      badge.textContent = (input.checked ? "Si el desmarques · " : "") + [bases.length === 1 ? "1 base" : bases.length + " bases",
        routes === 1 ? "1 ruta" : routes + " rutes"].join(" · ");
    }
    state.filtered = result;
    renderList();
    renderMap();
  }

  function clearFilters() {
    inputs.forEach(input => { input.value = ""; });
    planOrder.value = "";
    els.order.value = "";
    els.minimum.value = "";
    els.place.value = "";
    updateSecondPlace();
    els.trackAuthor.value = "";
    els.only.value = "";
    els.search.value = "";
    els.type.value = "";
    els.mode.value = "";
    els.score.value = "0";
    els.sort.value = "score";

    els.serviceFilters.forEach(input => {
      input.checked = false;
    });

    applyFilters();
  }

  function locateUser() {
    if (!navigator.geolocation) {
      els.locationStatus.textContent =
        "Aquest navegador no permet geolocalització.";
      return;
    }

    els.nearby.disabled = true;
    els.nearby.textContent = "Buscant...";

    navigator.geolocation.getCurrentPosition(
      position => {
        state.userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };

        state.items.forEach(item => {
          item.distanceKm = item.summary.lat==null||item.summary.lng==null ? NaN : haversineKm(
            state.userLocation,
            {
              lat: Number(item.summary.lat),
              lng: Number(item.summary.lng)
            }
          );
        });

        els.sort.value = "distance";
        els.locationStatus.textContent =
          "Ordenat per distància des de la teva ubicació.";

        els.nearby.disabled = false;
        els.nearby.textContent = "✓ A prop meu";

        applyFilters();
      },
      () => {
        els.locationStatus.textContent =
          "No s'ha pogut obtenir la teva ubicació.";

        els.nearby.disabled = false;
        els.nearby.textContent = "◎ A prop meu";
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 120000
      }
    );
  }

  async function boot() {
    try {
      const catalog =
        await window.BiciparkBikeBases.loadCatalog();

      const summaries =
        Array.isArray(catalog.bases)
          ? catalog.bases
          : [];

      const items = await Promise.all(
        summaries.map(async summary => {
          const detail =
            await window.BiciparkBikeBases.loadBase(summary.id);

          const rating =
            window.BiciparkBikeFriendly.calculate(detail);

          return {
            summary,
            detail,
            rating,
            distanceKm: null
          };
        })
      );

      state.items = items;
      applyFilters();
    } catch (error) {
      console.error(error);

      els.list.innerHTML =
        '<div class="bb-empty">' +
          '<strong>No s\'han pogut carregar les Bike Bases</strong>' +
          '<span>Revisa el catàleg de dades.</span>' +
        '</div>';
    }
  }

  const fields = [
    ...inputs, planOrder, els.order, els.only, els.trackAuthor, els.place, els.secondPlace, els.minimum,
    els.search,
    els.type,
    els.mode,
    els.score,
    els.sort
  ];
  const planner = document.querySelector(".bb-time");
  els.order.addEventListener("change", () => {
    if (els.order.value === "time") planner.open = true;
  });

  // Keep each search on its own history entry. Never persist the user's position.
  function rememberSearch() {
    const values = Object.fromEntries(fields.map(field => [field.id, field.value]));
    if (values.sortFilter === "distance") values.sortFilter = "score";
    const bikeSearch = { plans: Array.from(plans, ([id, ids]) => [id, [...ids]]), values, services: selectedServices(), open: planner.open };
    try {
      history.replaceState({ ...history.state, bikeSearch }, "");
    } catch {
      // Some browsers limit history updates. Filtering still works.
    }
  }

  const catalogueRoutes = [
    ...(window.BICIPARK_IZARPE_ROUTES || []),
    ...Object.values(window.BICIPARK_BASE_ROUTES || {}).flatMap(base => base.routes || [])
  ];
  const authors = new Set(catalogueRoutes.filter(trackKind).map(route => route.trackAuthor));
  for (const name of [...authors].sort((a, b) => a.localeCompare(b, "ca"))) {
    els.trackAuthor.add(new Option(name, name));
  }
  const places = new Set(catalogueRoutes.flatMap(routePlaces));
  for (const place of [...places].sort((a, b) => a.localeCompare(b, "ca"))) {
    els.place.add(new Option(place, place));
  }

  function updateSecondPlace() {
    const first = els.place.value;
    const choices = new Set(catalogueRoutes.map(routePlaces)
      .filter(names => names.includes(first)).flat());
    choices.delete(first);
    els.secondPlace.disabled = !choices.size;
    const prompt = !first ? "Tria primer un lloc" : choices.size ? "Opcional" : "Cap altre lloc";
    els.secondPlace.replaceChildren(new Option(prompt, ""));
    for (const name of [...choices].sort((a, b) => a.localeCompare(b, "ca"))) {
      els.secondPlace.add(new Option(name, name));
    }
  }
  els.place.addEventListener("input", updateSecondPlace);

  const saved = history.state?.bikeSearch;
  if (saved?.values && Array.isArray(saved.services)) {
    for (const field of fields) {
      const value = saved.values[field.id];
      if (typeof value !== "string") continue;
      if (field.options && !Array.from(field.options).some(o => o.value === value)) continue;
      field.value = value;
      if (field === els.place) updateSecondPlace();
    }
    for (const box of els.serviceFilters) box.checked = saved.services.includes(box.value);
    for (const [id, ids] of saved.plans || []) plans.set(id, new Set(ids));
    planner.open = saved.open === true;
  }

  planner.addEventListener("toggle", rememberSearch);
  window.addEventListener("pagehide", rememberSearch);
  fields.forEach(element => {
    element.addEventListener("input", applyFilters);
    element.addEventListener("input", rememberSearch);
  });

  els.serviceFilters.forEach(input => {
    input.addEventListener("change", applyFilters);
    input.addEventListener("change", rememberSearch);
  });

  els.clearServices.addEventListener("click", () => {
    const first = els.serviceFilters.find(input => input.checked);
    els.serviceFilters.forEach(input => { input.checked = false; });
    applyFilters();
    rememberSearch();
    first?.focus();
  });
  els.clear.addEventListener("click", clearFilters);
  els.clear.addEventListener("click", rememberSearch);
  els.nearby.addEventListener("click", locateUser);

  boot();
})();