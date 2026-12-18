// All social links are self-contained. No contacts or account credentials are shared.
const duo = (() => {
  const previewURL = "https://amirhosein3000.github.io/Fenjun-preview/";
  const memoryKey = "fenjun:duo:v1";
  let round,
    choices = [],
    stage = "home",
    index = 0,
    storageOK = true,
    temporary = [];
  const day = 86400000;
  function week(now = Date.now()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tehran",
      calendar: "gregory",
      numberingSystem: "latn",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(now);
    const {
      year,
      month,
      day: d,
    } = Object.fromEntries(parts.map((p) => [p.type, +p.value]));
    return Math.floor((Date.UTC(year, month - 1, d) / day - 2) / 7);
  }
  function dateLabel(w) {
    return new Date((w * 7 + 2) * day).toLocaleDateString("fa-IR", {
      day: "numeric",
      month: "long",
      timeZone: "Asia/Tehran",
    });
  }
  function lineup(w) {
    // Deterministic weekly shuffle; both phones receive exactly the same choices.
    let seed = w * 1919;
    const ids = cafes.map((_, i) => i);
    for (let j = ids.length - 1; j > 0; j--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const k = seed % (j + 1);
      [ids[j], ids[k]] = [ids[k], ids[j]];
    }
    return ids.slice(0, 5);
  }
  function fingerprint() {
    let h = 5381;
    for (const c of JSON.stringify([cafes, coords]))
      h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0;
    return h.toString(36);
  }
  function encode(r) {
    return (
      core(r) +
      (r.place !== undefined ? "~" + r.place + (r.at ? "~" + r.at : "") : "")
    );
  }
  function core(r) {
    return (
      "duo1." +
      fingerprint() +
      "." +
      [r.w, r.ids, r.a, r.b || []]
        .map((v) => (Array.isArray(v) ? v.join("-") : v))
        .join(".")
    );
  }
  function decode(raw) {
    if (typeof raw !== "string" || raw.length > 225) return null;
    const [t, place, at, ...rest] = raw.split("~");
    if (rest.length) return null;
    const r = parseRound(t);
    if (!r) return null;
    if (place !== undefined) {
      if (!/^\d+$/.test(place) || !overlap(r).includes(+place)) return null;
      r.place = +place;
      if (at !== undefined) {
        if (
          !/^\d{13}$/.test(at) ||
          +at > Date.now() + 9 * day ||
          +at < 1600000000000 ||
          +at % 1800000 !== 0
        )
          return null;
        r.at = +at;
      }
    }
    return r;
  }
  function parseRound(t) {
    if (
      typeof t !== "string" ||
      t.length > 180 ||
      !/^duo1\.[0-9a-z]+\.\d{1,5}\.[\d-]+\.[\d-]+\.[\d-]*$/.test(t)
    )
      return null;
    const [, hash, date, ...lists] = t.split(".");
    const [ids, a, b] = lists.map((x) => (x ? x.split("-").map(Number) : []));
    const valid = (l, n) =>
      l.length === n &&
      new Set(l).size === n &&
      l.every(
        (i) =>
          Number.isSafeInteger(i) &&
          i >= 0 &&
          i < cafes.length &&
          ids.includes(i),
      );
    const r = { w: Number(date), ids, a, b };
    return hash === fingerprint() &&
      r.w <= week() + 1 &&
      r.w >= 2800 &&
      valid(ids, Math.min(5, cafes.length)) &&
      valid(a, 3) &&
      (!b.length || valid(b, 3)) &&
      encode(r) === t
      ? r
      : null;
  }
  function historyList() {
    try {
      if (!storageOK) return temporary;
      const arr = JSON.parse(
        localStorage.getItem(memoryKey + fingerprint()) || "[]",
      );
      return Array.isArray(arr)
        ? arr.slice(0, 16).map(decode).filter(Boolean)
        : [];
    } catch {
      storageOK = false;
      return temporary;
    }
  }
  function key(r) {
    return core({ ...r, b: [] });
  }
  function remember(r) {
    temporary = [
      r,
      ...historyList().filter(
        (old) => key(old) !== key(r) || (old.b.length && core(old) !== core(r)),
      ),
    ].slice(0, 16);
    try {
      localStorage.setItem(
        memoryKey + fingerprint(),
        JSON.stringify(temporary.map(encode)),
      );
    } catch {
      storageOK = false;
    }
  }
  function clear() {
    temporary = [];
    try {
      localStorage.removeItem(memoryKey + fingerprint());
    } catch {}
    home();
  }
  function link(r) {
    const url = s.local ? previewURL : location.origin + "/";
    return url + "#" + encode(r);
  }
  function drawSky(matched = false) {
    const orange = matched ? "#ffc565" : "#ff699f",
      mint = matched ? "#fff4bf" : "#63ffeb";
    return `<svg xmlns="http://www.w3.org/2000/svg" class="sky" aria-hidden="true" viewBox="0 0 400 240" fill="none">
 <defs>
 <radialGradient id="neb"><stop stop-color="#6136bc"/><stop offset="1" stop-color="#160e39" stop-opacity="0"/></radialGradient>
 <radialGradient id="spark"><stop stop-color="#fff"/><stop offset=".18" stop-color="#fff4b0"/><stop offset=".42" stop-color="${orange}" stop-opacity=".58"/><stop offset="1" stop-color="${orange}" stop-opacity="0"/></radialGradient>
 <linearGradient id="spectrum"><stop stop-color="${mint}"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${orange}"/></linearGradient>
 ${[mint, orange]
   .map(
     (
       c,
       i,
     ) => `<radialGradient id="moon${i}" cx="${i ? 0.76 : 0.24}" cy=".22" r=".8"><stop stop-color="white"/><stop offset=".19" stop-color="${c}"/><stop offset=".47" stop-color="${i ? "#dd478e" : "#4182d8"}"/><stop offset=".82" stop-color="#291663"/><stop offset=".96" stop-color="#110e38"/><stop offset="1" stop-color="${c}"/></radialGradient>
 <clipPath id="disc${i}"><circle r="49"/></clipPath>`,
   )
   .join("")}
 </defs>
 <ellipse cx="200" cy="122" rx="240" ry="155" fill="url(#neb)"/>
 ${repeat(118, (i) => `<circle cx="${(i * 137) % 400}" cy="${(i * i * 31 + 29) % 231}" r="${i % 7 === 0 ? 1.4 : 0.65}" fill="#f3edff" opacity="${0.22 + 0.12 * (i % 6)}"/>`)}
 <g stroke="url(#spectrum)" opacity=".55"><ellipse cx="200" cy="123" rx="191" ry="68" transform="rotate(-14 200 123)"/><ellipse cx="200" cy="123" rx="187" ry="69" transform="rotate(19 200 123)" stroke-dasharray="2 5"/><ellipse cx="200" cy="123" rx="129" ry="112" stroke-dasharray="1 6"/></g>
 ${[0, 1]
   .map(
     (
       i,
     ) => `<g transform="translate(${i ? (matched ? 253 : 293) : matched ? 147 : 107} ${i ? 103 : 143})"><g class="twin t${i}"><g transform="rotate(${i ? 23 : -24})"><circle r="49" fill="url(#moon${i})" stroke="${i ? orange : mint}"/>
 <g clip-path="url(#disc${i})">${repeat(26, (j) => `<path d="M-52 ${j * 4 - 56} q49 ${i ? 23 : -24} 104 0" stroke="white" opacity="${j % 3 ? 0.1 : 0.22}" stroke-width="${j % 4 === 0 ? 3 : 0.6}"/>`)}</g>
 <path d="M-49 -9C-151 10 151 10 49 -9" stroke="${i ? orange : mint}" stroke-width="3"/><path d="M-49 -13C-174 14 174 14 49 -13" stroke="white" stroke-width=".8"/>
 </g></g></g>`,
   )
   .join("")}
 <g transform="translate(200 123)"><g class="nova"><circle r="${matched ? 83 : 40}" fill="url(#spark)"/>
 ${repeat(matched ? 36 : 8, (i) => `<path d="M0 -9V-${matched ? 28 + ((i * 13) % 65) : 23}" transform="rotate(${i * (matched ? 10 : 45)})" stroke="#fff1d2" stroke-width=".7" opacity=".6"/>`)}
 <path d="M0 -39Q2 -2 39 0Q2 2 0 39Q-2 2 -39 0Q-2 -2 0 -39" fill="white"/></g></g>
 <path d="M55 223 Q200 183 345 223" stroke="url(#spectrum)" opacity=".65"/>
 ${repeat(5, (i) => `<circle cx="${90 + 55 * i}" cy="${203 + (i - 2) ** 2 * 2.9}" r="${i === 2 ? 4 : 2.5}" fill="${i === 2 ? "white" : i > 2 ? orange : mint}"/>`)}
 </svg>`;
  }
  function overlap(r) {
    return r.ids.filter((i) => r.a.includes(i) && r.b.includes(i));
  }
  function frame(content) {
    return `<div class="duo"><div class="row duohead"><h2>${icon("orbit")} هم‌مدار</h2>${stage === "home" ? "<small>مراغه · هر شنبه، یک دور تازه</small>" : '<button onclick="duo.home()">بازگشت ' + icon("arrow-left") + "</button>"}</div>${content}</div>`;
  }
  function freshWeek() {
    const list = historyList();
    return list.length > 0 && list.every((r) => r.w < week());
  }
  function home() {
    round = null;
    choices = [];
    stage = "home";
    go(5);
  }
  function intro() {
    const items = historyList(),
      w = week(),
      completed = items.filter((r) => r.b.length);
    return frame(`<section class="cosmos">${drawSky()}<h1>سلیقه‌تون یکیه؟</h1>
   <p>هر کدومتون از ${num(Math.min(5, cafes.length))} کافه، ۳ تا رو انتخاب کنین. بعد ببینین کجا رو هر دوتون دوست دارین.</p>
   <button class="primary" onclick="duo.begin()">${icon("sparkles")} ${freshWeek() ? "دور تازه این هفته" : "شروع بازی دونفره"}</button>
   <small>با لینک دعوت یا روی همین گوشی · بدون خرید</small></section>
   <div class="row duolabel"><h3>مدارهای من</h3><small>${num(new Set(completed.map((r) => r.w)).size)} هفته بازی</small></div>
   ${items.map((r, j) => `<button class="savedOrbit" onclick="duo.reopen(${j})">${shop(r.b.length ? overlap(r)[0] : 1)}<span>${r.b.length ? "کافه " + cafes[r.place ?? overlap(r)[0]] : "دعوت آماده ارسال"}<small>${r.at ? formatDate(r.at) : "هفتهٔ " + dateLabel(r.w)} · ${r.b.length ? num(overlap(r).length) + " انتخاب مشترک" : "مشاهده لینک"}</small></span>${icon("chevron-left")}</button>`).join("") || '<p class="hint">هنوز با کسی بازی نکردی. از همین هفته شروع کن.</p>'}
   <small class="note">${storageOK ? "۱۶ دعوت و نتیجه آخر توی همین مرورگر می‌مونن. روی گوشی مشترک می‌تونی سابقه رو پاک کنی." : "ذخیره‌سازی مرورگر غیرفعاله. لینک رو برای خودت نگه دار."}</small>
   ${items.length ? '<button onclick="duo.erase()">پاک کردن سابقه این بازی</button>' : ""}`);
  }
  function begin(cafe) {
    const w = week(),
      ids = lineup(w);
    choices = [];
    if (Number.isInteger(cafe)) {
      if (!ids.includes(cafe)) ids[0] = cafe;
      choices = [cafe];
    }
    round = { w, ids, a: [], b: [] };
    stage = "choose";
    go(5);
  }
  function choose() {
    return frame(`<div class="duotext"><small>هفتهٔ ${dateLabel(round.w)} · ${round.a.length ? "نوبت توئه" : "انتخاب اول"}</small><h1>۳ کافه رو انتخاب کن</h1>
   <p>${round.a.length ? "دوستت انتخاب کرده. حالا بدون دیدن انتخاب‌هاش، تو هم رأی بده." : "برای قهوه با رفیقت کجاها رو انتخاب می‌کنی؟"}</p></div>
   <div class="choices">${round.ids.map((i) => `<button onclick="duo.toggle(${i})" aria-pressed="${choices.includes(i)}">${shop(i)}<span>کافه ${cafes[i]}<small>${areas[i]}</small></span><i class="choiceMark">${icon("check")}</i></button>`).join("")}</div>
   <button id="submitPicks" class="primary" onclick="duo.next()" ${choices.length !== 3 ? "disabled" : ""}>${round.a.length ? "نتیجه رو ببین" : "ساخت دعوت"} · ${num(choices.length)} از ۳</button>`);
  }
  function toggle(i) {
    if (choices.includes(i)) choices = choices.filter((x) => x !== i);
    else if (choices.length < 3) choices.push(i);
    else return;
    const list = $(".choices");
    [...list.children].forEach((el, j) =>
      el.setAttribute("aria-pressed", choices.includes(round.ids[j])),
    );
    const btn = $("#submitPicks");
    btn.disabled = choices.length !== 3;
    btn.textContent =
      (round.a.length ? "نتیجه رو ببین" : "ساخت دعوت") +
      " · " +
      num(choices.length) +
      " از ۳";
  }
  function next() {
    if (choices.length !== 3) return;
    if (!round.a.length) {
      round.a = choices;
      stage = "invite";
    } else {
      round.b = choices;
      stage = "result";
      index = 0;
    }
    choices = [];
    remember(round);
    go(5);
  }
  function invite() {
    return frame(`<section class="cosmos">${drawSky()}<h1>نوبت دوستته!</h1>
   <p>لینک رو بفرست تا دوستت هم ۳ کافه انتخاب کنه و نتیجه رو برات بفرسته.</p>
   <button class="primary" onclick="duo.share()">${icon("send")} فرستادن دعوت</button>
   <button class="secondary" onclick="duo.pass()">${icon("smartphone")} نوبتی با همین گوشی</button>
   <small>لینک شامل انتخاب‌های توئه. فقط برای دوستت بفرست.</small></section>`);
  }
  function pass() {
    stage = "choose";
    choices = [];
    go(5);
  }
  function proposed(r = round) {
    return r?.at && r.place === overlap(r)[index] ? r.at : null;
  }
  function formatDate(ms) {
    return new Date(ms).toLocaleString("fa-IR", {
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Tehran",
    });
  }
  function plan() {
    const i = overlap(round)[index];
    const start = Math.ceil((Date.now() + 30 * 60000) / 1800000) * 1800000;
    const slots = [];
    for (let k = 0; k < 7 * 48; k++) {
      const t = start + 1800000 * k;
      const dt = new Date(t);
      const hour = Number(
        dt.toLocaleString("en-GB", {
          timeZone: "Asia/Tehran",
          hour: "2-digit",
          hourCycle: "h23",
        }),
      );
      if (s.offers[i].hours ? !schedule(i, dt).open : hour < 8 || hour >= 22)
        continue;
      const date = dt.toLocaleDateString("fa-IR", {
        timeZone: "Asia/Tehran",
        weekday: "long",
        month: "long",
        day: "numeric",
      });
      let group = slots.at(-1);
      if (!group || group.date !== date) {
        group = { date, items: [] };
        slots.push(group);
      }
      group.items.push(t);
    }
    if (!slots.length)
      return popup("زمان قرار", "<p>زمانی برای این هفته پیدا نشد.</p>");
    popup(
      "قرار در کافه " + cafes[i],
      `<label>روز پیشنهادی<select id="duoDay">${slots.map((g, j) => '<option value="' + j + '">' + g.date + "</option>").join("")}</select></label>
 <label>ساعت به وقت ایران<select id="duoTime"></select></label>
 <p class="hint">${s.offers[i].hours ? "بر اساس ساعت‌های ثبت‌شده. قبل از رفتن ساعت کار رو چک کن." : "ساعت کاری مشخص نیست. قبل از قرار با کافه چک کن."} این پیشنهاد رزرو میز نیست.</p>
 <button class="primary" id="duoSend">ذخیره و ساخت لینک قرار</button>`,
    );
    const dayInput = $("#duoDay"),
      time = $("#duoTime");
    dayInput.onchange = () => {
      time.innerHTML = slots[+dayInput.value].items
        .map(
          (t) =>
            '<option value="' +
            t +
            '">' +
            new Date(t).toLocaleTimeString("fa-IR", {
              timeZone: "Asia/Tehran",
              hour: "2-digit",
              minute: "2-digit",
              hourCycle: "h23",
            }) +
            "</option>",
        )
        .join("");
    };
    dayInput.onchange();
    $("#duoSend").onclick = () => {
      round.place = i;
      round.at = Number(time.value);
      remember(round);
      go(5);
      $(".reveal").classList.add("still");
      share();
    };
  }
  function calendar() {
    const t = proposed(),
      i = overlap(round)[index];
    if (!t) return;
    const iso = (x) =>
      new Date(x).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const clean = (x) => x.replace(/[\r\n]/g, " ").replace(/([,;\\])/g, "\\$1");
    const data = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Fenjun//Duo//FA",
      "BEGIN:VEVENT",
      "UID:" + t + "-" + i + "@fenjun",
      "DTSTAMP:" + iso(Date.now()),
      "DTSTART:" + iso(t),
      "DTEND:" + iso(t + 3600000),
      "SUMMARY:" + clean("قرار قهوه · کافه " + cafes[i]),
      "LOCATION:" + clean("مراغه، " + areas[i]),
      "GEO:" + coords[i].join(";"),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([data], { type: "text/calendar;charset=utf-8" }),
    );
    a.download = "Fenjun-meet.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  function result() {
    const matches = overlap(round),
      i = matches[index];
    return frame(`<section class="cosmos reveal"><div class="skybox">${drawSky(true)}</div>
   <div role="status"><strong>هم‌مدار شدین! · ${num(matches.length)} انتخاب مشترک</strong>
   <h1>کافه ${cafes[i]}</h1><p>${areas[i]} · ${schedule(i).text}</p></div>
   ${matches.length > 1 ? `<div class="matches">${matches.map((m, j) => `<button aria-pressed="${index === j}" onclick="duo.pick(${j})">${cafes[m]}</button>`).join("")}</div>` : ""}
   ${proposed() ? `<div class="planInfo">${proposed() < Date.now() ? "قرار گذشته" : "زمان پیشنهادی"} · ${formatDate(proposed())}<button onclick="duo.calendar()">${icon("calendar-plus")} ذخیره در تقویم</button></div>` : ""}
   <button class="primary" onclick="duo.share()">${icon("send")} ${proposed() ? "فرستادن قرار" : "فرستادن نتیجه"}</button>
   <div class="duotools"><button onclick="duo.plan()">${icon("calendar-days")} ${proposed() ? "تغییر زمان" : "قرار بذار"}</button><button onclick="duo.story()">${icon("image-down")} استوری</button>
   <button onclick="details(${i})">${icon("navigation")} مسیر</button></div></section>
   <p class="note">برای اینکه دوستت نتیجه رو ببینه، لینک رو براش بفرست. انتخاب‌ها خودکار ارسال نمی‌شن.</p>
   <button class="secondary" onclick="duo.begin()">${icon("rotate-ccw")} دور جدید</button>`);
  }
  function pick(j) {
    index = j;
    render();
    $(".reveal").classList.add("still");
  }
  function screen() {
    if (stage === "invalid")
      return frame(
        '<p>این لینک معتبر نیست یا فهرست کافه‌ها تغییر کرده.</p><button class="primary" onclick="duo.home()">شروع تازه</button>',
      );
    return { home: intro, choose, invite, result }[stage]();
  }
  function open(r) {
    round = r;
    choices = [];
    index = 0;
    if (!r) stage = "invalid";
    else if (r.b.length) {
      stage = "result";
      index = Math.max(0, overlap(r).indexOf(r.place));
      remember(r);
    } else stage = "choose";
    go(5);
  }
  function route() {
    if (!s || !cafes.length || !location.hash.startsWith("#duo1."))
      return false;
    const raw = location.hash.slice(1);
    history.replaceState(null, "", location.pathname + location.search);
    const r = decode(raw);
    open(r);
    return true;
  }
  function reopen(j) {
    const r = historyList()[j];
    if (!r) return home();
    if (r.b.length) return open(r);
    round = r;
    stage = "invite";
    choices = [];
    go(5);
  }
  function erase() {
    popup(
      "پاک کردن سابقه",
      '<p>فقط دعوت‌ها و نتیجه‌های هم‌مدار در این مرورگر پاک می‌شن. لینک‌های ارسال‌شده همچنان کار می‌کنن.</p><button class="primary" onclick="duo.clear()">پاک کن</button>',
    );
  }
  function share() {
    const done = !!round.b.length;
    // Both selections travel in the link. Include the highlighted café for the recipient.
    const chosen = done ? overlap(round)[index] : null;
    const at = done ? proposed() : null;
    const url =
      link({ ...round, place: undefined, at: null }) +
      (done ? "~" + chosen + (at ? "~" + at : "") : "");
    const text = at
      ? "پیشنهاد قرار در کافه " + cafes[chosen] + " · " + formatDate(at)
      : done
        ? "هم‌مدار شدیم! بریم کافه " + cafes[chosen] + "؟"
        : "از بین این کافه‌های مراغه ۳ تا انتخاب کن تا ببینیم کجا هم‌مدار می‌شیم!";
    popup(
      done ? "فرستادن نتیجه" : "دعوت به هم‌مدار",
      `<p>${text}</p>
   ${navigator.share ? '<button class="primary" id="nativeShare">اشتراک‌گذاری</button>' : ""}
   <label>لینک ${done ? "نتیجه" : "دعوت"}<input id="duoURL" dir="ltr" readonly /></label>
   <button id="copyDuo" class="secondary" role="status">کپی لینک</button><small>لینک شامل انتخاب‌های این دور و زمان پیشنهادی (اگه ثبت شده) است. فقط برای دوستت بفرست.</small>`,
    );
    const input = $("#duoURL");
    input.value = url;
    input.onclick = () => input.select();
    const copy = $("#copyDuo");
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        copy.textContent = "لینک کپی شد";
      } catch {
        input.select();
        copy.textContent = "برای کپی، متن رو نگه دار";
      }
    };
    if ($("#nativeShare"))
      $("#nativeShare").onclick = async () => {
        try {
          await navigator.share({ text, url });
        } catch (e) {
          if (e.name !== "AbortError") input.select();
        }
      };
  }
  async function story() {
    const title = "کافه " + cafes[overlap(round)[index]];
    const caption = "مراغه  ·  هفتهٔ " + dateLabel(round.w);
    const id = encode(round);
    const img = new Image();
    img.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(
        drawSky(true).replace("viewBox=", 'width="1200" height="720" viewBox='),
      );
    try {
      await Promise.all([img.decode(), document.fonts.ready]);
      if (stage !== "result" || !round || id !== encode(round)) return;
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1920;
      const g = c.getContext("2d");
      const gradient = g.createRadialGradient(540, 800, 0, 540, 800, 1200);
      gradient.addColorStop(0, "#4e2264");
      gradient.addColorStop(1, "#080c1e");
      g.fillStyle = gradient;
      g.fillRect(0, 0, c.width, c.height);
      for (let j = 0; j < 320; j++) {
        g.fillStyle = "rgba(204,207,255," + (j % 8) / 12 + ")";
        g.fillRect((j * 233) % 1080, (j * j * 13) % 1920, 3, 3);
      }
      g.drawImage(img, -60, 400, 1200, 720);
      g.textAlign = "center";
      g.direction = "rtl";
      function line(txt, y, size, color) {
        g.fillStyle = color;
        g.font = "800 " + size + "px v";
        g.fillText(txt, 540, y, 960);
      }
      line("فنجون  ✦  هم‌مدار", 285, 61, "#a4fff3");
      line("هم‌مدار شدیم!", 1190, 76, "#ffb79b");
      line(title, 1350, 120, "#ffffff");
      line(caption, 1480, 50, "#ccc6ef");
      line("F E N J U N", 1680, 37, "#a4fff3");
      const png = c.toDataURL("image/png");
      popup(
        "استوری هم‌مدار",
        '<img class="story" alt="کارت نتیجه هم‌مدار"><a class="downloadStory" download="Fenjun.png">ذخیره تصویر</a>',
      );
      $(".story").src = png;
      $(".downloadStory").href = png;
    } catch {
      popup(
        "تصویر آماده نشد",
        "<p>می‌تونی لینک نتیجه رو برای دوستت بفرستی.</p>",
      );
    }
  }
  window.addEventListener("hashchange", route);
  return {
    home,
    screen,
    freshWeek,
    plan,
    calendar,
    begin,
    toggle,
    next,
    pass,
    pick,
    share,
    story,
    route,
    reopen,
    clear,
    erase,
  };
})();
