function showRelatedRides(current, routes) {
  const nav = document.querySelector(".related-rides");
  if (!nav || !Number.isFinite(current.distanceKm)) return;
  const difference = ride => Math.abs(ride.distanceKm - current.distanceKm);
  const options = routes.filter(ride => ride.id !== current.id && Number.isFinite(ride.distanceKm))
    .sort((a,b) => difference(a) - difference(b)).slice(0,2);
  if (!options.length) return;
  const heading = document.createElement("h2");
  heading.textContent = "Altres rutes de la mateixa base";
  const note = document.createElement("p");
  note.textContent = "Les més semblants en distància segons la fitxa. Comprova el punt de sortida de cadascuna.";
  nav.append(heading,note);
  for (const ride of options) {
    const link = document.createElement("a");
    link.href = "?id=" + encodeURIComponent(ride.id);
    const title = document.createElement("strong");
    title.textContent = ride.name;
    const gain = ride.ascentM ?? ride.elevationGainM;
    const stats = document.createElement("span");
    stats.textContent = [ride.modeLabel, ride.distanceKm.toLocaleString("ca") + " km",
      Number.isFinite(gain) && gain + " m+"].filter(Boolean).join(" · ");
    link.append(title, stats);
    nav.append(link);
  }
  nav.hidden = false;
}
