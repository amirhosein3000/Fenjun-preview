const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const visitCount = () => Math.min(3, s.visits.length);
const soldOut = () => !s.left && !pending(0, "gift") && !s.free;
function rewardTitle() {
  if (s.free) return "جایزه‌ات رو گرفتی!";
  if (soldOut()) return "ظرفیت جایزه تکمیل شده";
  if (ready()) return "قهوه‌ات آماده‌ست!";
  return visitCount()
    ? num(3 - visitCount()) + " کافه دیگه تا قهوه رایگان"
    : "۳ کافه، یک قهوه رایگان";
}
function segments() {
  return `<span class="segments" role="img" aria-label="${num(visitCount())} از ۳ کافه">${repeat(3, (i) => '<i class="' + (i < visitCount() ? "lit" : "") + '"></i>')}</span>`;
}
function cupDrawing(i, fill = 3, smile = true) {
  const color = ["#ff958d", "#a9d8b0", "#ffca54", "#a3cffa"][i % 4];
  return `<g stroke="#321e21" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-50 -54L-38 62Q0 73 38 62L50 -54Z" fill="#fffae7"/>
 ${fill ? `<path d="M-${38 + 3.5 * fill} ${60 - fill * 36} q20 -8 ${38 + 3.5 * fill} 0t${38 + 3.5 * fill} 0L37 61Q0 71-37 61Z" fill="${color}" stroke="none"/>` : ""}
 <path d="M-49-49Q0-40 49-49M-37 55Q0 64 37 55" stroke-width="2" fill="none"/>
 <path d="M-56-51V-61L-49-65L-44-78Q0-84 44-78L49-65L56-61V-51Q0-43-56-51Z" fill="#382126"/>
 <path d="M-43-64Q0-60 43-64M-35-73L4-75" stroke="#fff1d2" stroke-width="2"/>
 ${
   smile
     ? `<g transform="translate(0 1)">
 <ellipse cx="-24" cy="10" rx="8" ry="5" fill="#ee5b50" stroke="none"/><ellipse cx="24" cy="10" rx="8" ry="5" fill="#ee5b50" stroke="none"/>
 <path d="M-16 -8v5M16 -8v5M-10 9Q0 25 10 9" fill="none" stroke-width="5"/></g>`
     : `<path d="M-23-4q7-11 14 0M9-4q7-11 14 0M-13 9q13 28 26 0Z" fill="#321e21"/>`
 }
 </g>`;
}
function cheers(matched = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sky" viewBox="0 0 400 240" aria-hidden="true">
 <g fill="#482720" opacity=".14"><ellipse cx="114" cy="211" rx="60" ry="7"/><ellipse cx="286" cy="211" rx="60" ry="7"/></g>
 ${[0, 1].map((i) => `<g transform="translate(${i ? 279 : 121} 133)"><g class="twin t${i}"><g transform="rotate(${(i ? -1 : 1) * (matched ? 20 : 11)})">${cupDrawing(i, 3, !matched)}</g></g></g>`).join("")}
 <g transform="translate(200 0)"><g class="nova">
 <path d="M0 61C-44 36-19 9 0 30C19 9 44 36 0 61" fill="#f54242" stroke="#321e21" stroke-width="3"/>
 <path d="M-34 40l-12-9m80 9 12-9M0 14V6" fill="none" stroke="#321e21" stroke-width="4" stroke-linecap="round"/></g></g>
 <g fill="none" stroke="#492423" stroke-width="3.5" stroke-linecap="round"><path d="M45 99l-17-4M43 112l-10 4M355 99l17-4M357 112l10 4"/></g>
 ${matched ? repeat(22, (i) => `<path d="M0 0l4 7" transform="translate(${i % 2 === 0 ? 18 + i * 4 : 380 - i * 4} ${((i * 53) % 179) + 14}) rotate(${i * 35})" stroke="${["#d72f33", "#35876c", "#fca035"][i % 3]}" stroke-width="4"/>`) : ""}
 </svg>`;
}
function cupArt() {
  const n = visitCount();
  return `<svg class="cupArt" viewBox="0 0 310 204" aria-hidden="true">
 <ellipse cx="155" cy="185" rx="70" ry="7" fill="#552014" opacity=".15"/>
 <g class="pour"><g transform="translate(155 108) rotate(-8)">${cupDrawing(n === 3 ? 2 : 0, n, n !== 3)}</g></g>
 ${repeat(3, (i) => `<g transform="translate(${[66, 243, 235][i]} ${[76, 58, 136][i]}) rotate(${[-32, 30, -15][i]})" fill="${n > i ? "#422624" : "none"}" stroke="#422624" stroke-width="3"><ellipse rx="12" ry="18"/><path d="M1-15C-10-6 10 6-1 15" fill="none" stroke="${n > i ? "#ffe9b9" : "#422624"}"/></g>`)}
 </svg>`;
}

function hero() {
  return `<section class="mission ${ready() ? "gold" : ""}"><div class="row"><h2>${icon("coffee")} قهوه مهمون ما</h2><b>${num(visitCount())} از ۳ کافه</b></div>${cupArt()}${segments()}<h1>${rewardTitle()}</h1><p>${s.free ? "قهوه‌ات رو گرفتی." : soldOut() ? "فعلاً قهوه رایگان نداریم. تخفیف کافه‌ها رو روی نقشه ببین." : ready() ? "کد جایزه رو موقع سفارش به صندوق‌دار نشون بده." : "از سه کافه متفاوت خرید کن. با هر خرید تأییدشده، فنجونت پرتر می‌شه."}</p><button class="primary" onclick="${soldOut() ? "go(0)" : ready() ? "go(2)" : "go(0);setFilter(1);radar()"}">${icon(ready() ? "gift" : "shuffle")}${soldOut() ? "دیدن نقشه" : ready() ? "جوایز من" : "پیدا کردن کافه بعدی"}</button></section>`;
}
function shop(i) {
  return `<span class="cafeMark m${i % 4}" aria-hidden="true">${icon(["coffee", "croissant", "cup-soda", "cake-slice", "bean", "milk", "gamepad-2", "cookie", "coffee", "sandwich"][i % 10])}</span>`;
}
