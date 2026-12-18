const cafes = [],
  coords = [],
  areas = [];
let map,
  selected = -1;
function card(i) {
  return `<article class="card ${selected === i ? "focus" : ""}" id="c${i}"><button class="visit" onclick="details(${i})">${shop(i)}<span>کافه ${cafes[i]} ${visited(i) ? "✓" : ""}<small>${summary(i)}</small></span></button><button aria-label="روی نقشه" onclick="locate(${i})">${icon("map-pin")}</button><button class="${s.likes.includes(i) ? "saved" : ""}" aria-label="علاقه‌مندی ${cafes[i]}" onclick="like(${i})">${icon("heart")}</button></article>`;
}
function shown() {
  return cafes
    .map((_, i) => i)
    .filter(
      (i) => [true, !visited(i), s.likes.includes(i), visited(i),schedule(i).open][filter],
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
    scrollWheelZoom: true, doubleClickZoom:false,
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
  map.roads=[];
  streets.forEach((lines, i) => {
    const style = {
      interactive: false,
      color:look.road(i),
      weight: [1, 6, 1.4, 3.2][i],
      fillOpacity: 0.85,
    };
    const add=line=>map.roads.push({line:line.addTo(map),type:i}); if(i===0)lines.forEach(l=>add(L.polygon(l,style)));else add(L.polyline(lines,style));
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
  const items=[];shown().forEach((i) => {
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
    const marker = L.marker(coords[i], { icon: pin, autoPanOnFocus:false, title: cafes[i] })
      .addTo(map)
      .on("click", () => details(i));
    items.push([i,marker])
  });
  layoutPins(items)
  map.on("zoomend moveend",()=>layoutPins(items))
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

function schedule(i,now=new Date()){
 const v=s.offers[i]
 if(!v.hours)return {text:"ساعت کاری نامشخص",open:false}
 const time=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Tehran",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(now)
 const [from,to]=v.hours.split("–"),current=time.slice(-5)
 const off=v.fridayClosed&&time.startsWith("Fri")
 const open=!off&&current>=from&&current<to
 const fa=x=>x.replace(/[0-9]/g,c=>"۰۱۲۳۴۵۶۷۸۹"[c])
 return {open,text:off?"جمعه تعطیل":open?"تا "+fa(to)+" باز":"طبق برنامه بسته",hours:fa(from)+" تا "+fa(to)+(v.fridayClosed?" · به‌جز جمعه":"")}
}
function summary(i){
 if(!s.local)return deal(i)
 const h=schedule(i)
 return areas[i]+'<small class="'+(h.open?'open':'')+'">'+h.text+'</small>'
}
function listing(i){
 if(!s.local)return ""
 const o=s.offers[i],h=schedule(i)
 const source=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+' ↗</a>'
 return '<section class="listing"><b class="'+(h.open?'open':'')+'">'+h.text+'</b> '+(h.hours?'<div>'+h.hours+'</div>':'')+(o.plus?'<div dir="ltr">8H98'+o.plus+'</div>':'')+'<div class="refs">'+(o.osm?source("https://www.openstreetmap.org/node/"+o.osm,"OpenStreetMap"):"")+(o.listing?source(o.listing,"Restaurant Guru"):"")+'</div><small>طبق اطلاعات عمومی، به وقت تهران. قبل از رفتن ساعت و نشانی را بررسی کن.</small></section>'
}
function layoutPins(items){
 const taken=[],width=map.getSize().x
 const compactPins=map.getZoom()<15.5&&items.length>5
 const w=compactPins?46:72,h=compactPins?47:66
 for(const [i,marker] of items){
 const el=marker.getElement(),point=map.latLngToContainerPoint(coords[i])
 el.classList.toggle("dense",compactPins)
 let dx=0,dy=0
 for(let k=0;k<200;k++){
 const angle=k*2.4,r=k?32+Math.sqrt(k)*9:0
 dx=Math.round(Math.cos(angle)*r);dy=Math.round(Math.sin(angle)*r)
 const x=point.x+dx,y=point.y+dy
 if(point.x>=0&&point.x<=width&&(x<32||x>width-32))continue
 if(compact() && y<93)continue; if(taken.some(([a,b])=>Math.abs(a-x)<w&&Math.abs(b-y)<h))continue
 break
 }
 taken.push([point.x+dx,point.y+dy])
 el.style.setProperty("--shift",dx+"px")
 el.style.setProperty("--lift",dy+"px")
 el.style.setProperty("--length",Math.hypot(dx,dy)+"px")
 el.style.setProperty("--angle",Math.atan2(dy,dx)+"rad")
 }
}


