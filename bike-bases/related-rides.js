function showRelatedRides(current, routes) {
  const nav = document.querySelector(".related-rides");
  if (!nav || !Number.isFinite(current.distanceKm)) return;
  const difference = ride => Math.abs(ride.distanceKm - current.distanceKm);
  const options = routes.filter(ride => ride.id !== current.id && Number.isFinite(ride.distanceKm))
    .sort((a,b) => difference(a) - difference(b));
  if (!options.length) return;
  const heading = document.createElement("h2");
  heading.textContent = "Altres rutes de la mateixa base";
  const note = document.createElement("p");
  note.textContent = "Comparació amb la ruta actual segons les fitxes. Comprova la modalitat i el punt de sortida.";
  const ascent = ride => ride.ascentM ?? ride.elevationGainM;
  const label = document.createElement("label");
  const order = document.createElement("select");
  order.add(new Option("Distància semblant", "near"));
  order.add(new Option("Menys pujada acumulada", "gain"));
  order.add(new Option("Menys quilòmetres", "short"));
  order.add(new Option("Menys km i menys pujada", "both"));
  label.append("Prioritza ", order);
  const results = document.createElement("div");
  results.setAttribute("aria-live", "polite");
  const sameMode = document.createElement("input");
  sameMode.type = "checkbox";
  const modeLabel = document.createElement("label");
  modeLabel.className = "ride-mode";
  const modes = {road: "Carretera", gravel: "Gravel", mtb: "BTT"};
  modeLabel.hidden = !Object.hasOwn(modes, current.mode);
  modeLabel.append(sameMode, "Només la mateixa modalitat principal (" + modes[current.mode] + ")");
  nav.append(heading, note, label, modeLabel, results);

  function delta(value, unit, equal) {
    const amount = Number(Math.abs(value).toFixed(2));
    return amount ? amount.toLocaleString("ca") + unit + (value < 0 ? " menys" : " més") : equal;
  }

  const initial = new URLSearchParams(location.search);
  if (["gain", "short", "both"].includes(initial.get("compare"))) order.value = initial.get("compare");
  sameMode.checked = !modeLabel.hidden && initial.get("sameMode") === "1";

  function setFilters(params) {
    if (order.value === "near") params.delete("compare");
    else params.set("compare", order.value);
    if (sameMode.checked) params.set("sameMode", "1");
    else params.delete("sameMode");
  }

  function card(ride) {
    const link = document.createElement("a");
    const params = new URLSearchParams({id: ride.id});
    setFilters(params);
    link.href = "?" + params;
    const title = document.createElement("strong");
    title.textContent = ride.name;
    const gain = ride.ascentM ?? ride.elevationGainM;
    const stats = document.createElement("span");
    stats.textContent = [ride.modeLabel, ride.distanceKm.toLocaleString("ca") + " km",
      Number.isFinite(gain) && gain + " m+"].filter(Boolean).join(" · ");
    link.append(title, stats);
    const comparison = document.createElement("small");
    const changes = [delta(ride.distanceKm - current.distanceKm, " km", "Mateixa distància")];
    if (Number.isFinite(gain) && Number.isFinite(ascent(current))) {
      changes.push(delta(gain - ascent(current), " m de pujada", "Mateixa pujada"));
    }
    comparison.textContent = changes.join(" · ");
    link.append(comparison);
    return link;
  }

  function render() {
    let rides = sameMode.checked ? options.filter(r => r.mode === current.mode) : options;
    if (order.value === "gain" || order.value === "both") {
      rides = rides.filter(r => Number.isFinite(ascent(current)) &&
        Number.isFinite(ascent(r)) && ascent(r) < ascent(current) &&
        (order.value !== "both" || r.distanceKm < current.distanceKm))
        .sort((a,b) => ascent(a) - ascent(b));
    } else if (order.value === "short") {
      rides = rides.filter(r => r.distanceKm < current.distanceKm)
        .sort((a,b) => a.distanceKm - b.distanceKm);
    }
    results.replaceChildren(...rides.slice(0,2).map(card));
    if (!rides.length) results.textContent = "Cap altra ruta de la base compleix aquest criteri segons les dades disponibles.";
  }
  function update() {
    render();
    const url = new URL(location.href);
    setFilters(url.searchParams);
    history.replaceState(history.state, "", url);
  }
  sameMode.onchange = update;
  order.onchange = update;
  render();
  nav.hidden = false;
}
