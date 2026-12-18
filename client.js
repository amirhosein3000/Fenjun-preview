const $ = (q) => document.querySelector(q),
  modal = $("dialog"),
  icon = (n) => `<i data-lucide="${n}"></i>`,
  num = (n) => n.toLocaleString("fa-IR"),
  money = (n) => num(n) + " تومان";
let page = 0,
  filter = 0,
  s;
const visited = (i) => s.visits.includes(i),
  ready = () => s.visits.length >= 3,
  icons = () => lucide.createIcons();
function go(n) {
  if (page === 0 && map) lastView = [map.getCenter(), map.getZoom()];
  if (n === 0 && page === 0) {
    lastView = null;
    sheetState = "half";
  }
  selected = -1;
  page = n;
  filter = 0;
  modal.close();
  render();
  scrollTo(0, 0);
}
function popup(title, body) {
  modal.innerHTML = `<div class="row"><h2>${title}</h2><button aria-label="بستن" onclick="modal.close()">${icon("x")}</button></div>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  icons();
}
function render() {
  if (map) {
    map.observer.disconnect();
    map.remove();
    map = null;
  }
  document.body.classList.toggle("explore", page === 0);
  $("nav").innerHTML = navBar();
  $("main").innerHTML = [discover, challenge, wallet, business, account, duo.screen][
    page
  ]();
  if (page === 0) {
    drawMap();
    bindDrawer();
  }

  icons();
}
let busy = false;
const digits = (x) =>
  x
    .trim()
    .replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c))
    .replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c));
const cash = (x) => money(x * 1000);
const practice = () =>
  s.local
    ? '<p class="practice">نسخه نمایشی · تخفیف و جایزه واقعی نیست و همکاری کافه‌ها تأیید نشده است.</p>'
    : "";
const pending = (shop, kind) =>
  s.pending.find(
    (c) => c.shop === shop && c.kind === kind && c.expires > Date.now(),
  );
function deal(i) {
  const o = s.offers[i];
  return visited(i)
    ? "این کافه رو رفتی"
    : pending(i, "deal")
      ? "کد تخفیف فعال"
      : o.left && o.discount
        ? cash(o.discount) + (s.local?" تخفیف نمایشی":" تخفیف اولین ثبت")
        : "ثبت خرید بدون تخفیف";
}
function details(i) {
  const o = s.offers[i],
    can = !visited(i) && ((o.left && o.discount) || pending(i, "deal"));
  popup(
    "کافه " + cafes[i],
    shop(i) +
      `<small>مراغه، ${areas[i]}</small>${directions(i)}${listing(i)}${practice()}<h3>${deal(i)}</h3>${can ? `<p>حداقل خرید ۱۲۰ هزار تومان. پیش از پرداخت کد را به صندوق‌دار نشان بده. با تأیید تخفیف، خریدت هم ثبت می‌شه.</p><button class="primary" onclick="claim(${i},'deal')">کد تخفیف</button>` : ""}${visited(i) ? "" : `<button onclick="checkin(${i})">ثبت خرید بدون تخفیف</button>`}<button class="duoLink" onclick="duo.begin(${i})">${icon("users")} این کافه رو به بازی اضافه کن</button>`,
  );
}
function wallet() {
  if (!s.logged) return account();
  if (s.admin) return business();
  const active = s.pending.filter((c) => c.expires > Date.now());
  return `<div class="row"><h1>جوایز من</h1><button onclick="go(1)">${icon("orbit")}مدار من</button></div><section class="panel">مجموع صرفه‌جویی<div class="sale">${cash(s.history.reduce((a, c) => a + c.value, 0))}</div><button onclick="go(2)">تازه‌سازی</button></section>
 ${active.map((c) => `<button class="pending" onclick="claim(${c.shop},'${c.kind}')">نمایش کد فعال · ${cafes[c.shop]}</button>`).join("")}
 <section class="panel"><h2>${s.local?"قهوه رایگان نمایشی":"قهوه مهمان "+cafes[0]}</h2><p>یک قهوه ۱۲۰ هزار تومانی بعد از خرید از ۳ کافه متفاوت، در سفارش جداگانه · یک بار برای هر مشتری</p>${s.free ? "تحویل شد" : pending(0, "gift") ? "کد فعال است" : !s.left ? "ظرفیت تکمیل شده" : ready() ? '<button class="primary" onclick="claim(0,&quot;gift&quot;)">دریافت کد جایزه</button>' : num(3 - s.visits.length) + " کافه باقی مانده"}</section>
 <section class="panel"><h2>تاریخچه</h2>${s.history.map((c) => `<p>${cafes[c.shop]} · ${cash(c.value)} · ${new Date(c.done).toLocaleDateString("fa-IR", { timeZone: "Asia/Tehran" })}</p>`).join("") || "هنوز جایزه‌ای دریافت نکرده‌ای."}</section>`;
}
function challenge() {
  return (
    hero() +
    `<button class="secondary" onclick="duo.home()">${icon("users")}کافه بعدی رو با رفیقم پیدا کنم</button><section class="panel"><h2>جایزه این مدار</h2><p>سه کافه متفاوت، یک قهوه ۱۲۰ هزار تومانی ${s.local?"در نسخه نمایشی":"به میزبانی "+cafes[0]}. ظرفیت فعلی ${num(s.left)} قهوه است. تا زمان صدور کد جایزه رزرو نمی‌شود.</p>${s.visits.map((i) => `<button onclick="details(${i})">${icon("sparkles")}${cafes[i]}</button>`).join("")}</section>${cafes.map((_, i) => (visited(i) ? "" : card(i))).join("")}`
  );
}
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastPick = -1;
function radar() {
  const options = shown(),
    fresh = options.filter((i) => !visited(i));
  const eligible = fresh.length ? fresh : options;const open=eligible.filter(i=>schedule(i).open);const pool=open.length?open:eligible;
  if (!pool.length) return;
  const candidates =
    pool.length === 1 ? pool : pool.filter((i) => i !== lastPick);
  const i = (lastPick =
    candidates[Math.floor(Math.random() * candidates.length)]);
  const field = $(".atlas");
  field.querySelector(".pick")?.remove();
  field.querySelector(".pulse")?.remove();
  field
    .querySelectorAll(".target")
    .forEach((el) => el.classList.remove("target"));
  switchSheet("low");
  map.fitCafes();
  const pin = document.querySelectorAll(".pin")[options.indexOf(i)];
  pin?.classList.add("target");
  field.insertAdjacentHTML(
    "beforeend",
    `<div class="pulse" aria-hidden="true"></div><div class="pick" role="region" aria-label="پیشنهاد فنجون">
 <button class="chosen" onclick="details(${i})">${shop(i)}<span aria-live="polite">کافه ${cafes[i]}<small>${s.local?schedule(i).text:deal(i)}</small></span>${icon("chevron-left")}</button>
 <button aria-label="بستن پیشنهاد" onclick="closePick()">${icon("x")}</button>
 </div>`,
  );
  icons();
}
function closePick() {
  $(".pick")?.remove();
  $(".pulse")?.remove();
  $(".target")?.classList.remove("target");
  switchSheet("half");
}
function burst(svg, n) {
  if (calm() || !svg || !n) return;
  const [x, y] = [
    [305, 108],
    [168, 164],
    [46, 166],
  ][n - 1];
  const ns = "http://www.w3.org/2000/svg";
  function shape(type, attrs) {
    const el = document.createElementNS(ns, type);
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    svg.append(el);
    return el;
  }
  const path = shape("path", {
    d: `M${x < 180 ? 357 : 3} 8 Q180 -16 ${x} ${y}`,
    fill: "none",
    stroke: n === 3 ? "#ffeead" : "#8bfff6",
    "stroke-width": 3,
    "stroke-linecap": "round",
    pathLength: 100,
    "stroke-dasharray": "17 105",
  });
  path.animate([{ strokeDashoffset: 17 }, { strokeDashoffset: -101 }], {
    duration: 640,
    easing: "ease-in",
  }).onfinish = () => path.remove();
  const node = svg.querySelectorAll(".node")[n - 1];
  node.animate(
    [
      { opacity: 0.12 },
      { opacity: 0.12, offset: 0.46 },
      { opacity: 1, filter: "drop-shadow(0 0 11px #fff)" },
      { opacity: 1 },
    ],
    { duration: 1240 },
  );
  const count = n === 3 ? 64 : 24;
  for (let j = 0; j < count; j++) {
    const angle = j * 2.4,
      r = ((j % 6) + 3) * (n === 3 ? 16 : 8);
    const star = shape("circle", {
      cx: x,
      cy: y,
      r: 1 + (j % 3) * 0.45,
      fill: ["#fff", "#7affef", n === 3 ? "#ffcb63" : "#b28bff"][j % 3],
      opacity: 0,
    });
    star.animate(
      [
        { opacity: 1, transform: "translate(0,0)" },
        {
          opacity: 0,
          transform: `translate(${r * Math.cos(angle)}px,${r * Math.sin(angle) + 12}px)`,
        },
      ],
      {
        delay: 570,
        duration: 640 + (j % 8) * 76,
        easing: "cubic-bezier(.12,.7,.25,1)",
      },
    ).onfinish = () => star.remove();
  }
}
function celebrate(shop) {
  const n = orbitCount(),
    final = n === 3;
  const mission = $(".mission");
  if (!mission) return;
  const p = mission.querySelector("p");
  p.setAttribute("role", "status");
  if (s.visits.length > 3) {
    p.textContent = "خریدت در کافه " + cafes[shop] + " ثبت شد.";
    return;
  }
  p.textContent =
    "کافه " +
    cafes[shop] +
    " · " +
    (final
      ? soldOut()
        ? "مدارت کامل شد. ظرفیت جایزه تموم شده."
        : s.local?"مدارت کامل شد! جایزه نمایشی رو امتحان کن.":"مدارت کامل شد! جایزه رو از " + cafes[0] + " بگیر."
      : n === 1
        ? "اولین ستاره‌ات روشن شد!"
        : "ستاره دوم روشن شد!");
  burst(mission.querySelector("svg.orbitArt"), n);
}
function confirmed(before) {
  const added = s.history.find(
    (c) =>
      !before.some(
        (h) => c.done === h.done && c.shop === h.shop && h.kind === c.kind,
      ),
  );
  if (!added) return;
  if (added.kind === "deal" && s.visits.length <= 3) {
    go(1);
    celebrate(added.shop);
    $(".mission").insertAdjacentHTML(
      "afterend",
      `<button class="savedDeal sale" onclick="go(2)">${icon("wallet")} ${cash(added.value)} صرفه‌جویی کردی ${icon("chevron-left")}</button>`,
    );
    icons();
  } else {
    go(2);
    const title = added.kind === "gift" ? "نوش جان!" : "تخفیفت ثبت شد!";
    $("main").insertAdjacentHTML(
      "afterbegin",
      `<section class="mission gold receipt" role="status">${orbitArt()}<h1>${title}</h1><p>کافه ${cafes[added.shop]} · ${cash(added.value)} صرفه‌جویی</p></section>`,
    );
    burst($(".receipt .orbitArt"), 3);
  }
}

const directory=[
  {
    "name": "شیخ",
    "area": "خیابان ساسان (مدرس)",
    "coords": [
      37.3854139,
      46.247651
    ],
    "osm": 11964230939,
    "listing": "https://restaurantguru.com/%DA%A9afh-sh%DB%8Ckh-Maragheh",
    "hours": "07:35–12:30"
  },
  {
    "name": "باریش",
    "area": "نزدیک بلوار پاسداران و اقبالی",
    "coords": [
      37.3898339,
      46.2265634
    ],
    "osm": 10692737659
  },
  {
    "name": "یونیکا",
    "area": "میدان ۲۲ بهمن، کنار پارک ملت",
    "coords": [
      37.3985899,
      46.2325662
    ],
    "osm": 10120499321
  },
  {
    "name": "نوتلا",
    "area": "میدان ۲۲ بهمن، کنار پارک ملت",
    "coords": [
      37.398418,
      46.2320638
    ],
    "osm": 8047205485
  },
  {
    "name": "باراما",
    "area": "نزدیک خیابان آب و بهارستان",
    "coords": [
      37.3943625,
      46.230203125
    ],
    "plus": "96VJ+P3W",
    "listing": "https://restaurantguru.com/%DA%A9afh-barama-Maragheh",
    "hours": "09:00–23:59"
  },
  {
    "name": "سو",
    "area": "نزدیک خیابان باستانی",
    "coords": [
      37.3959625,
      46.234609375
    ],
    "plus": "96WM+9RQ",
    "listing": "https://restaurantguru.com/Su-cafe-Maragheh",
    "hours": "08:30–22:00"
  },
  {
    "name": "گیم دارک",
    "area": "کمربندی، نزدیک انقلاب شمالی",
    "coords": [
      37.3909625,
      46.244609375
    ],
    "plus": "96RV+9RQ",
    "listing": "https://restaurantguru.com/Coffe-Game-Dark-Maragheh",
    "hours": "10:00–24:00"
  },
  {
    "name": "السا",
    "area": "خواجه نصیر جنوبی، شمس‌آباد",
    "coords": [
      37.3913125,
      46.237765625
    ],
    "plus": "96RQ+G4C",
    "listing": "https://restaurantguru.com/Coffee-elsa-Maragheh",
    "hours": "09:00–22:00",
    "fridayClosed": true
  },
  {
    "name": "بسیط",
    "area": "دانشسرا، نزدیک خیابان شهید حق‌نظری",
    "coords": [
      37.3978875,
      46.235171875
    ],
    "plus": "96XP+533",
    "listing": "https://restaurantguru.com/Coffee-Basit-Maragheh",
    "hours": "10:00–22:00"
  },
  {
    "name": "یمن",
    "area": "نزدیک کوی امداد و خیابان آب",
    "coords": [
      37.3915125,
      46.229234375
    ],
    "plus": "96RH+JM5",
    "listing": "https://restaurantguru.com/%DA%A9af%DB%8C-sha%D9%BE-%DB%8Cmn-Maragheh",
    "hours": "09:00–23:00"
  }
]
;
// Browser-only simulation. The service never loads this module.
function account(){
 return '<h1>فنجون</h1>'+practice()+'<section class="panel actions"><p>برای روشن کردن ستاره‌ها، از سه کافه متفاوت خرید آزمایشی ثبت کن. با بارگذاری دوباره، خریدها از نو شروع می‌شن. سابقه هم‌مدار جداست.</p><button onclick="go(0);setFilter(2)">ذخیره‌ها</button><button onclick="location.reload()">شروع دوباره</button></section>'
}
function like(i){
 s.likes=s.likes.includes(i)?s.likes.filter(x=>x!==i):[...s.likes,i]
 render()
}
function checkin(i){
 if(Number.isInteger(i))return completeVisit(i)
 popup('خرید آزمایشی',practice()+'<div class="actions">'+cafes.map((c,j)=>visited(j)?'':'<button onclick="completeVisit('+j+')">کافه '+c+'</button>').join('')+'</div>'+(s.visits.length===cafes.length?'<button onclick="go(2)">جوایز من</button>':''))
}
function completeVisit(i){
 if(visited(i))return
 s.visits.push(i);go(1);celebrate(i)
}
function claim(i,kind){
 const gift=kind==='gift'
 if(gift?(!ready()||s.free):visited(i))return
 popup('کافه '+cafes[i],practice()+'<p>'+(gift?'یک قهوه رایگان':deal(i))+'</p><button class="primary" onclick="deliver('+i+','+gift+')">شبیه‌سازی تأیید صندوق</button>')
}
function deliver(shop,gift){
 if(gift?(!ready()||s.free):visited(shop))return
 const before=s.history.slice()
 if(gift)s.free=true
 else s.visits.push(shop)
 s.history.unshift({kind:gift?'gift':'deal',shop,value:gift?120:s.offers[shop].discount,done:Date.now()})
 confirmed(before)
}
function business(){return account()}
for(const v of directory){cafes.push(v.name);coords.push(v.coords);areas.push(v.area)}
s={local:true,logged:true,likes:[],visits:[],history:[],pending:[],free:false,left:10,offers:directory.map((v,i)=>({...v,discount:[30,20,25,40][i%4],left:10}))}
if(!duo.route())go(0)
