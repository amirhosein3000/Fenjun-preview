const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const orbitCount = () => Math.min(3, s.visits.length);
const soldOut = () => !s.left && !pending(0, "gift") && !s.free;
function orbitTitle() {
  if (s.free) return "مدار کامل شد!";
  if (soldOut()) return "ظرفیت جایزه تکمیل شده";
  if (ready()) return "قهوه‌ات آماده‌ست!";
  return orbitCount()
    ? num(3 - orbitCount()) + " کافه دیگه تا قهوه رایگان"
    : "۳ کافه، یک قهوه رایگان";
}
function segments() {
  return `<span class="segments" role="img" aria-label="${num(orbitCount())} از ۳ کافه">${repeat(3, (i) => '<i class="' + (i < orbitCount() ? "lit" : "") + '"></i>')}</span>`;
}
function orbitArt() {
  const n = orbitCount();
  return `<svg class="orbitArt" viewBox="0 0 360 218" aria-hidden="true">
 <defs>
 <linearGradient id="titanium"><stop stop-color="#5332a3"/><stop offset=".12" stop-color="#9296ff"/><stop offset=".21" stop-color="#eef6ff"/><stop offset=".39" stop-color="#b6a4ff"/><stop offset=".66" stop-color="#6c49ee"/><stop offset=".83" stop-color="#301b83"/><stop offset="1" stop-color="#70faff"/></linearGradient>
 <linearGradient id="lid" x2="0.1" y2="1"><stop stop-color="#eae6ff"/><stop offset=".28" stop-color="#9077f1"/><stop offset=".38" stop-color="#221349"/><stop offset=".7" stop-color="#7468c9"/><stop offset="1" stop-color="#14102d"/></linearGradient>
 <linearGradient id="beam"><stop stop-color="#81ffef"/><stop offset=".5" stop-color="#f8eeff"/><stop offset="1" stop-color="#986dff"/></linearGradient>
 <radialGradient id="aura"><stop stop-color="#8060ff" stop-opacity=".58"/><stop offset="1" stop-color="#7042ee" stop-opacity="0"/></radialGradient>
 <pattern id="wire" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 18V0H18" stroke="#887dff" fill="none" opacity=".18"/></pattern>
 </defs>
 <ellipse cx="180" cy="111" rx="177" ry="110" fill="url(#aura)"/>
 <rect width="360" height="218" fill="url(#wire)"/>
 ${repeat(58, (i) => `<circle cx="${(i * 113) % 360}" cy="${(i * i * 7 + 27) % 209}" r="${i % 5 === 0 ? 1.1 : 0.55}" fill="#ceceff" opacity=".68"/>`)}
 <g fill="none" stroke="#a29afa" stroke-width=".8" opacity=".55"><circle cx="180" cy="110" r="95" stroke-dasharray="1 6"/><ellipse cx="180" cy="110" rx="148" ry="58" transform="rotate(18 180 110)"/><ellipse cx="180" cy="110" rx="156" ry="52" transform="rotate(-16 180 110)"/></g>
 <g class="levitate"><g transform="rotate(12 180 110)">
 <path d="M131 65L145 170Q179 184 215 170L229 65" fill="url(#titanium)" stroke="#d3d9ff"/>
 <path d="M134 83Q180 98 226 83L220 137Q180 151 140 137Z" fill="#130f39" opacity=".86"/>
 <path d="M128 56L135 42Q180 30 225 42L232 56L237 60V69Q180 86 123 69V60Z" fill="url(#lid)" stroke="#bbbaff"/>
 <ellipse cx="180" cy="43" rx="44" ry="6" fill="url(#titanium)"/>
 <path d="M125 60Q180 75 235 60M145 164Q179 177 215 164" fill="none" stroke="#c1fcff" stroke-width="2"/>
 <g transform="translate(180 116)" fill="none" stroke="url(#beam)" stroke-width="2.4"><circle r="12"/><ellipse rx="23" ry="6" transform="rotate(-35)"/></g>
 </g></g>
 <path d="M30 153C50 214 344 124 330 67" stroke="url(#beam)" stroke-width="1.7" fill="none"/>
 ${[
   [305, 108],
   [168, 164],
   [46, 166],
 ]
   .map(
     ([x, y], i) =>
       `<g transform="translate(${x} ${y})" class="node ${n > i ? "on" : ""}"><circle r="13" fill="#140f30" stroke="currentColor"/><path d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9" fill="currentColor"/></g>`,
   )
   .join("")}
 </svg>`;
}
function hero() {
  return `<section class="mission ${ready() ? "gold" : ""}"><div class="row"><h2>${icon("orbit")} مدار قهوه</h2><b>${num(orbitCount())} از ۳ کافه</b></div>${orbitArt()}${segments()}<h1>${orbitTitle()}</h1><p>${s.free ? "قهوه‌ات رو گرفتی." : soldOut() ? "فعلاً قهوه رایگان نداریم. تخفیف کافه‌ها رو روی نقشه ببین." : ready() ? "کد جایزه رو موقع سفارش به صندوق‌دار نشون بده." : "از سه کافه متفاوت خرید کن. با هر خرید تأییدشده، یک ستاره روشن می‌شه."}</p><button class="primary" onclick="${soldOut() ? "go(0)" : ready() ? "go(2)" : "go(0);setFilter(1);radar()"}">${icon(ready() ? "gift" : "radar")}${soldOut() ? "دیدن نقشه" : ready() ? "جوایز من" : "پیدا کردن کافه بعدی"}</button></section>`;
}
function shop(i) {
  return `<span class="planet p${i % 4}" aria-hidden="true"><i></i></span>`;
}
