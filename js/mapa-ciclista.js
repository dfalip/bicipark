"use strict";

const map = L.map("bike-map").setView([41.3874, 2.1686], 12);
  // BICIPARK_MAIN_MAP_EXPORT_V1
  window.BICIPARK_MAIN_MAP = map;

L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }
).addTo(map);

const routeLayers = new Map();

let routes = [];

async function loadRoutes() {
  try {
    const response = await fetch("data/rutes.json");

    if (!response.ok) {
      throw new Error(`Error carregant rutes: ${response.status}`);
    }

    routes = await response.json();

    await drawRoutes(routes);
    filterRoutes();
  } catch (error) {
    console.error(error);

    document.getElementById("llista-rutes").innerHTML =
      "<p>No s'han pogut carregar les rutes.</p>";
  }
}

async function drawRoutes(routeList) {
  for (const route of routeList) {
    try {
      const response = await fetch(route.fitxer);

      if (!response.ok) {
        throw new Error(`No s'ha pogut carregar ${route.nom}`);
      }

      const geojson = await response.json();

      const layer = L.geoJSON(geojson, {
        weight: 5,
        opacity: 0.85,
        onEachFeature: (_, featureLayer) => {
          featureLayer.bindPopup(createRoutePopup(route));

          featureLayer.on("click", () => {
            selectRoute(route.id);
          });
        }
      });

      layer.addTo(map);
      routeLayers.set(route.id, layer);
    } catch (error) {
      console.error(error);
    }
  }
}

function createRoutePopup(route) {
  return `
    <strong>${escapeHtml(route.nom)}</strong><br>
    ${route.distanciaKm} km · ${route.desnivell} m+<br>
    Seguretat: ${route.seguretat}/100<br>
    Qualitat: ${route.qualitat}/100
  `;
}

function renderRouteList(routeList) {
  const container = document.getElementById("llista-rutes");

  if (!routeList.length) {
    container.innerHTML = "<p>No hi ha rutes amb aquests filtres.</p>";
    return;
  }

  container.innerHTML = routeList
    .map(
      route => `
        <article
          class="route-card bp-native-route"
          data-route-id="${escapeHtml(route.id)}"
          tabindex="0"
        >
          <h2>${escapeHtml(route.nom)}</h2>

          <div class="route-data">
            <span>${route.distanciaKm} km</span>
            <span>${route.desnivell} m+</span>
            <span>${escapeHtml(route.dificultat)}</span>
          </div>

          <p>
            <span class="score">
              Seguretat ${route.seguretat}
            </span>

            <span class="score">
              Qualitat ${route.qualitat}
            </span>
          </p>
          <a class="bp-route-detail-link" href="./modules/route-detail/?route=${encodeURIComponent(route.id)}">Veure fitxa completa</a>
        </article>
      `
    )
    .join("");

  container.querySelectorAll(".route-card").forEach(card => {
    const openRoute = () => {
      selectRoute(card.dataset.routeId);
    };

    card.addEventListener("click", event => { if (!event.target.closest("a")) openRoute(); });

    card.addEventListener("keydown", event => {
      if (event.target === card && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openRoute();
      }
    });
  });
}

function selectRoute(routeId) {
  const layer = routeLayers.get(routeId);

  if (!layer) {
    return;
  }

  map.fitBounds(layer.getBounds(), {
    padding: [30, 30]
  });

  layer.openPopup();
}

function normalizeDifficulty(value) { return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

function filterRoutes() {
  const modality = document.getElementById("modalitat").value;
  const difficulty = document.getElementById("dificultat").value;

  const filteredRoutes = routes.filter(route => {
    const matchesModality =
      modality === "totes" || route.modalitat === modality;

    const matchesDifficulty =
      difficulty === "totes" || normalizeDifficulty(route.dificultat) === normalizeDifficulty(difficulty);

    return matchesModality && matchesDifficulty;
  });

  routeLayers.forEach((layer, routeId) => {
    const visible = filteredRoutes.some(route => route.id === routeId);

    if (visible && !map.hasLayer(layer)) {
      layer.addTo(map);
    }

    if (!visible && map.hasLayer(layer)) {
      map.removeLayer(layer);
    }
  });

  renderRouteList(filteredRoutes);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

document
  .getElementById("modalitat")
  .addEventListener("change", filterRoutes);

document
  .getElementById("dificultat")
  .addEventListener("change", filterRoutes);

// Leaflet control outside the sidebar: remains available even when filters redraw.
let userLocationLayer = null;
const locateControl = L.control({ position: "topleft" });
locateControl.onAdd = function () {
  const box = L.DomUtil.create("div", "leaflet-bar bp-locate-control");
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "◎ Centrar la meva zona";
  button.setAttribute("aria-label", "Centrar la meva zona");
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.className = "bp-locate-status";
  box.append(button, status);
  L.DomEvent.disableClickPropagation(box);
  L.DomEvent.disableScrollPropagation(box);
  button.addEventListener("click", () => {
    if (!navigator.geolocation) { status.textContent = "Ubicació no disponible en aquest navegador."; return; }
    button.disabled = true;
    status.textContent = "Cercant la ubicació…";
    const fail = error => {
      button.disabled = false;
      status.textContent = error?.code === 1 ? "Permís denegat. Activa la ubicació al navegador." : error?.code === 3 ? "Temps esgotat. Torna-ho a provar." : "No s’ha pogut obtenir la ubicació.";
    };
    navigator.geolocation.getCurrentPosition(position => {
      button.disabled = false;
      const {latitude: lat, longitude: lng, accuracy} = position.coords;
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) { fail(); return; }
      if (userLocationLayer) map.removeLayer(userLocationLayer);
      userLocationLayer = L.featureGroup([L.circleMarker([lat,lng], {radius: 8, color: "#fff", fillColor:"#1768b7", fillOpacity:1}), ...(Number.isFinite(accuracy)&&accuracy>0 ? [L.circle([lat,lng], {radius:accuracy, color:"#1768b7", weight:1, fillOpacity:.10})] : [])]).addTo(map);
      map.setView([lat,lng], Math.max(map.getZoom(), 14));
      status.textContent = "Ubicació centrada.";
    }, fail, { enableHighAccuracy: false, timeout: 10000, maximumAge: 30000 });
  });
  return box;
};
locateControl.addTo(map);
loadRoutes();


