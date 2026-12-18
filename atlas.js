const cafes = [],
  coords = [],
  areas = [];
let map,
  selected = -1;
function card(i) {
  return `<article class="card ${selected === i ? "focus" : ""}" id="c${i}"><button class="visit" onclick="details(${i})">${shop(i)}<span>کافه ${cafes[i]} ${visited(i) ? "✓" : ""}<small>${deal(i)}</small></span></button><button aria-label="روی نقشه" onclick="locate(${i})">${icon("map-pin")}</button><button class="${s.likes.includes(i) ? "saved" : ""}" aria-label="علاقه‌مندی ${cafes[i]}" onclick="like(${i})">${icon("heart")}</button></article>`;
}
function shown() {
  return cafes
    .map((_, i) => i)
    .filter(
      (i) => [true, !visited(i), s.likes.includes(i), visited(i)][filter],
    );
}
function locate(i) {
  if (page !== 0) go(0);
  selected = i;
  document
    .querySelectorAll(".card")
    .forEach((el) => el.classList.toggle("focus", el.id === "c" + i));
  switchSheet("low");
  map.setView(coords[i], 17.75, { animate: false });
  map.panBy([0, compact() ? 40 : 0], { animate: false });
}
function drawMap() {
  map = L.map("map", {
    attributionControl: false,
    scrollWheelZoom: true,
    zoomControl: false,
    zoomSnap: 0.25,
    minZoom: 12,
    maxZoom: 18,
    maxBounds: [
      [37.35, 46.205],
      [37.42, 46.273],
    ],
    maxBoundsViscosity: 1,
    renderer: L.canvas(),
  });
  L.control.zoom({ position: "topleft" }).addTo(map);
  L.control
    .attribution({ prefix: false })
    .addAttribution(
      '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>',
    )
    .addTo(map);
  streets.forEach((lines, i) => {
    const style = {
      interactive: false,
      color: ["#154048", "#4285b0", "#262746", "#44426d"][i],
      weight: [1, 6, 1.4, 3.2][i],
      fillOpacity: 0.85,
    };
    if (i === 0) lines.forEach((l) => L.polygon(l, style).addTo(map));
    else L.polyline(lines, style).addTo(map);
  });
  function label(pos, t) {
    L.marker(pos, {
      interactive: false,
      keyboard: false,
      icon: L.divIcon({ className: "place", html: t, iconSize: [100, 18] }),
    }).addTo(map);
  }
  label([37.39022, 46.2392], "گنبد کبود");
  label([37.3897, 46.2302], "میدان شهرداری");
  label([37.3953, 46.2312], "گنبد غفاریه");
  const fit = () =>
    map.fitBounds(shown().length ? shown().map((i) => coords[i]) : coords, {
      paddingTopLeft: compact() ? [57, 104] : [75, 110],
      paddingBottomRight: compact()
        ? [57, Math.round(innerHeight * 0.39) + 70]
        : [75, 96],
      maxZoom: 16,
      animate: false,
    });
  map.fitCafes = fit;
  if (lastView) map.setView(...lastView, { animate: false });
  else fit();
  map.on("click", () => switchSheet(sheetState === "low" ? "half" : "low"));
  const home = L.control({ position: "topright" });
  home.onAdd = () => {
    let b = L.DomUtil.create("button", "recenter");
    b.innerHTML = icon("maximize");
    b.title = "نمای همه کافه‌ها";
    L.DomEvent.disableClickPropagation(b);
    b.onclick = () => {
      switchSheet("half");
      fit();
    };
    return b;
  };
  home.addTo(map);
  shown().forEach((i) => {
    const pin = L.divIcon({
      className: "pin tone" + (i % 4) + (visited(i) ? " collected" : ""),
      html:
        "<span>" +
        icon(visited(i) ? "check" : "coffee") +
        "</span><b>" +
        cafes[i] +
        "</b>",
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
    const marker = L.marker(coords[i], { icon: pin, title: cafes[i] })
      .addTo(map)
      .on("click", () => details(i));
    function offset() {
      let el = marker.getElement();
      el.style.setProperty(
        "--shift",
        map.getZoom() < 17.5
          ? (i === 2 ? 38 : i === 3 ? -38 : 0) + "px"
          : "0px",
      );
    }
    offset();
    map.on("zoomend", offset);
  });
  map.observer = new ResizeObserver(() => {
    if (map && map.getContainer() === $("#map")) {
      let before = map.getSize();
      map.invalidateSize();
      if (!before.equals(map.getSize())) fit();
    }
  });
  map.observer.observe($("#map"));
}
function directions(i) {
  return `<a class="directions" href="https://www.google.com/maps/dir/?api=1&destination=${coords[i].join(",")}" target="_blank" rel="noopener">${icon("navigation")} مسیریابی</a>`;
}
