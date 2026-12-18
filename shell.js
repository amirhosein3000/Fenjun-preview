let sheetState = "half",
  drag,
  markers = [],
  lastView;
const compact = () => matchMedia("(max-width:760px)").matches;
function switchSheet(state) {
  if (state !== "low") {
    $(".pick")?.remove();
    $(".pulse")?.remove();
    $(".target")?.classList.remove("target");
  }
  sheetState = state;
  const panel = $(".drawer");
  if (!panel) return;
  panel.dataset.state = state;
  panel.style.transform = "";
  $(".handle").setAttribute("aria-expanded", state === "full");
  $(".handle").setAttribute(
    "aria-label",
    state === "full" ? "جمع کردن فهرست" : "باز کردن فهرست",
  );
  if (state !== "full") $(".results").scrollTop = 0;
}
function bindDrawer() {
  const grip = $(".handle");
  switchSheet(sheetState);
  grip.onpointerdown = (e) => {
    grip.setPointerCapture(e.pointerId);
    drag = { start: e.clientY, top: $(".drawer").getBoundingClientRect().top };
    $(".drawer").classList.add("moving");
  };
  grip.onpointermove = (e) => {
    if (!drag) return;
    const d = e.clientY - drag.start;
    $(".drawer").style.transform =
      "translateY(" +
      Math.max(0, Math.min(innerHeight - 185, drag.top + d - 68)) +
      "px)";
  };
  grip.onpointerup = (e) => {
    if (!drag) return;
    const d = e.clientY - drag.start;
    $(".drawer").classList.remove("moving");
    switchSheet(
      Math.abs(d) < 20
        ? sheetState === "full"
          ? "half"
          : "full"
        : d < 0
          ? sheetState === "low" && d > -185
            ? "half"
            : "full"
          : sheetState === "full" && d < 245
            ? "half"
            : "low",
    );
    drag = null;
  };
  grip.onpointercancel = () => {
    drag = null;
    $(".drawer").classList.remove("moving");
    switchSheet(sheetState);
  };
  grip.onclick = (e) => {
    if (e.detail === 0) switchSheet(sheetState === "full" ? "half" : "full");
  };
}
function navBar() {
  return ["نقشه", "دَم‌ساز", "ثبت کد", "جوایز", "حساب"]
    .map((t, j) => {
      const n = [0, 5, -1, 2, 4][j];
      return `<button class="${j===1&&duo.freshWeek()?"newWeek ":""}${j === 2 ? "scan" : page === n ? "active" : ""}" onclick="${j === 2 ? "checkin()" : j===1 ? "duo.home()" : "go(" + n + ")"}"><span>${icon(["map", "users", "scan-line", "gift", "user-round"][j])}</span>${t}</button>`;
    })
    .join("");
}
function setFilter(i) {
  filter = i;
  selected = -1;
  lastView = null;
  if (sheetState === "low") sheetState = "half";
  render();
}
function sheet() {
  return `<section class="drawer" data-state="${sheetState}"><button class="handle"><span></span></button>
 <div class="pass"><button onclick="go(1)">${cupArt()}<span class="summary"><small>قهوه مهمون ما · ${num(visitCount())} از ۳</small>${rewardTitle()}${segments()}</span>${icon("chevron-left")}</button></div>
 <div class="filters">${["همه", "جدید", "ذخیره‌ها", "رفتم",...(s.local?["الان باز"]:[])].map((t, i) => `<button aria-pressed="${filter === i}" class="${filter === i ? "active" : ""}" onclick="setFilter(${i})">${t}</button>`).join("")}</div>
 <div class="results">${shown().map(card).join("") || '<p>برای این فیلتر کافه‌ای پیدا نشد.</p><button onclick="setFilter(0)">همه کافه‌ها</button>'}<p class="muted">${s.local ? "ساعت‌ها طبق منابع عمومی‌اند. همکاری کافه‌ها تأیید نشده و جایزه‌ها نمایشی‌اند." : "تخفیف اولین ثبت خرید در فنجون · تا پایان ظرفیت"}</p></div></section>`;
}
function discover() {
  return `<div class="atlas"><div id="map" dir="ltr"></div>
${shown().length ? '<button class="radar" onclick="radar()">' + icon("shuffle") + " کجا بریم؟</button>" : ""}<div class="floating"><button class="location" onclick="map.fitCafes();switchSheet('half')">${icon("map-pin")} مراغه <small>فنجون${s.local ? " · تمرینی" : ""}</small></button><button class="paletteShortcut" aria-label="ظاهر فنجون" onclick="look.show()">${icon("palette")}</button><button aria-label="جستجوی کافه" onclick="searchCafe()">${icon("search")}</button></div>${sheet()}</div>`;
}
function searchCafe() {
  popup(
    "جستجوی کافه",
    '<input type="search" autofocus placeholder="نام کافه یا محله" oninput="matchesFor(this.value)"><section id="matches"></section>',
  );
  matchesFor("");
}
function matchesFor(term) {
  const norm = (x) => x.replaceAll("ي", "ی").replaceAll("ك", "ک").replace(/[\s\u200c]/g,"");
  $("#matches").innerHTML =
    cafes
      .map((t, i) =>
        norm("کافه " + t + " " + areas[i]).includes(norm(term))
          ? `<button onclick="modal.close();if(!shown().includes(${i}))setFilter(0);locate(${i});details(${i})">${icon("map-pin")} کافه ${t} <small>${areas[i]}</small></button>`
          : "",
      )
      .join("") || "کافه‌ای پیدا نشد";
  icons();
}

