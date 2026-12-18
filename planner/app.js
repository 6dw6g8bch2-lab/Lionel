/* Planer 2027 – Gewohnheiten, Tagesplan, Jahresziele, Rückblick.
   Alles läuft im Browser, Daten liegen im localStorage (Schlüssel "planer2027"). */
"use strict";

const KEY = "planer2027";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/* ---------- Datum ---------- */
const pad = n => String(n).padStart(2, "0");
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dkey(d); };
const today = () => dkey(new Date());
const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTHS = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const weekStart = k => { const d = parse(k); const off = (d.getDay() + 6) % 7; d.setDate(d.getDate() - off); return dkey(d); };
const monthStart = k => k.slice(0, 8) + "01";
const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
function dayLabel(k) {
  const t = today();
  if (k === t) return "Heute";
  if (k === addDays(t, -1)) return "Gestern";
  if (k === addDays(t, 1)) return "Morgen";
  const d = parse(k);
  return `${WD[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}`;
}
const longDate = k => { const d = parse(k); return `${["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"][d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

/* ---------- Icons ---------- */
const ICONS = {
  drop:'<path d="M12 3.5s6 6.2 6 10.5a6 6 0 0 1-12 0c0-4.3 6-10.5 6-10.5z"/>',
  dumbbell:'<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>',
  run:'<circle cx="14" cy="4.5" r="1.6"/><path d="m9 20 2.5-5 3 2.5V21M7 11l3-3 4 1 2 3h3M11.5 15 13 9"/>',
  book:'<path d="M4 5.5A2 2 0 0 1 6 4h13v14H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 1 2-2h13v2"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>',
  cap:'<path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5z"/><path d="M6.5 11.5V16c3 2.2 8 2.2 11 0v-4.5M21.5 9.5V15"/>',
  moon:'<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  coin:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  brief:'<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>',
  chat:'<path d="M20 15a2 2 0 0 1-2 2H8l-4 3.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 12.5h5"/>',
  pen:'<path d="M16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1 1-4z"/>',
  head:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/>',
  heart:'<path d="M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
  leaf:'<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19 13 11"/>',
  apple:'<path d="M12 7.5c-1.5-1-5.5-1.2-6.5 3-1 4.6 2 9.5 4 9.5 1 0 1.5-.6 2.5-.6s1.5.6 2.5.6c2 0 5-4.9 4-9.5-1-4.2-5-4-6.5-3z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  users:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.5c1.6.6 2.6 2 3 5"/>',
  list:'<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="m3.5 6.5 1 1 2-2M3.5 12l1 1 2-2M3.5 17.5l1 1 2-2"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  walk:'<circle cx="12.5" cy="4.5" r="1.6"/><path d="m10 21 1.5-6 2.5 2v4M9 11l2-3 3 1.5 1 3M11.5 15l1-7"/>',
  music:'<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>'
};
const ICON_DE = {drop:"Tropfen",dumbbell:"Hantel",run:"Laufen",book:"Buch",globe:"Weltkugel",cap:"Doktorhut",moon:"Mond",sun:"Sonne",coin:"Münzen",brief:"Aktentasche",chat:"Sprechblase",pen:"Stift",head:"Kopfhörer",heart:"Herz",leaf:"Blatt",apple:"Apfel",phone:"Handy",users:"Personen",list:"Liste",spark:"Stern",walk:"Gehen",music:"Musik"};
const icon = (n, cls = "") => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ""}>${ICONS[n] || ICONS.spark}</svg>`;
const UI = {
  plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>', left:'<path d="m14.5 6-6 6 6 6"/>', right:'<path d="m9.5 6 6 6-6 6"/>',
  dots:'<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 15H3.5a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10.2 4V3.5a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.1a2 2 0 1 1 0 4z"/>',
  trash:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>'
};
const ui = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${UI[n]}</svg>`;

/* ---------- Standarddaten ---------- */
const AREAS = [
  {id:"health", name:"Gesundheit", color:"#8fdcaa"},
  {id:"work", name:"Lehre & Arbeit", color:"#8ab4ff"},
  {id:"school", name:"Schule & BM", color:"#f2c46d"},
  {id:"lang", name:"Sprachen", color:"#c9a2ff"},
  {id:"money", name:"Geld", color:"#6fd8cc"},
  {id:"career", name:"Sales & Karriere", color:"#ffa47f"},
  {id:"life", name:"Freunde & Freizeit", color:"#f79ac0"}
];
const IDEAS = {
  health:[["Wasser trinken","drop","day",8],["Training","dumbbell","week",3],["10'000 Schritte","walk","day",1],["Vor 22:30 ins Bett","moon","day",1],["Früchte oder Gemüse","apple","day",1]],
  work:[["Pendenzen am Morgen planen","list","day",1],["Eine Frage an Berufsbildner/in","chat","week",1],["Feierabend ohne offene Mails","brief","day",1]],
  school:[["BM-Stoff wiederholen","cap","week",4],["Hausaufgaben am selben Tag","pen","day",1],["Mathe-Aufgaben lösen","list","week",3]],
  lang:[["Französisch 15 Min","globe","day",1],["Englisch-Podcast","head","week",3],["Vokabeln wiederholen","book","day",1]],
  money:[["Ausgaben eintragen","coin","day",1],["Sparbetrag überweisen","coin","month",1]],
  career:[["10 Seiten lesen","book","day",1],["Gespräch mit jemandem aus Sales/Beratung","users","month",1],["Verkaufsargument üben","chat","week",2]],
  life:[["Zeit mit Freunden","users","week",1],["Handyfreie Stunde","phone","day",1],["Musik / Hobby","music","week",2]]
};
function defaults() {
  const t = today();
  const h = (name, area, icon, freq, target) => ({id:uid(), name, area, icon, freq, target, created:t});
  const training = h("Training","health","dumbbell","week",3);
  const talk = h("Gespräch mit jemandem aus Sales/Beratung","career","users","month",1);
  return {
    v:1, name:"Lionel", motto:"Meine Energie ist wertvoll, und ich entscheide, wohin sie geht.",
    areas: AREAS.map(a => ({...a})),
    habits: [
      h("Wasser trinken","health","drop","day",8),
      training,
      h("Französisch 15 Min","lang","globe","day",1),
      h("BM-Stoff wiederholen","school","cap","week",4),
      h("10 Seiten lesen","career","book","day",1),
      h("Ausgaben eintragen","money","coin","day",1),
      h("Vor 22:30 ins Bett","health","moon","day",1),
      talk
    ],
    log: {},
    tasks: [],
    goals: [
      {id:uid(), title:"Aufnahmeprüfung Berufsmatura bestehen", area:"school", current:0, target:1, unit:"", deadline:"2027-06-30"},
      {id:uid(), title:"Französisch auf Niveau B1", area:"lang", current:0, target:100, unit:"%", deadline:"2027-12-31"},
      {id:uid(), title:"Sparen", area:"money", current:0, target:2400, unit:"CHF", deadline:"2027-12-31"},
      {id:uid(), title:"Bücher lesen", area:"career", current:0, target:12, unit:"Bücher", deadline:"2027-12-31"},
      {id:uid(), title:"Gespräche mit Leuten aus Sales und Beratung", area:"career", current:0, target:6, unit:"Gespräche", deadline:"2027-12-31", link:{habit:talk.id, since:t}},
      {id:uid(), title:"Trainings", area:"health", current:0, target:120, unit:"Trainings", deadline:"2027-12-31", link:{habit:training.id, since:t}}
    ]
  };
}

/* ---------- Speicher ---------- */
let S;
let toastT;
const RAW = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
try { S = JSON.parse(RAW); } catch { S = null; }
let saveFailed = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; }
  catch { if (!saveFailed) toast("Speichern fehlgeschlagen. Mach ein Backup unter Einstellungen."); saveFailed = true; }
}
if (!S || S.v !== 1 || !Array.isArray(S.habits) || !S.log || typeof S.log !== "object") {
  // Unlesbare Daten nicht still überschreiben, sondern daneben aufbewahren
  if (RAW) try { localStorage.setItem(KEY + "-kaputt-" + Date.now(), RAW); } catch {}
  S = defaults(); save();
}
const area = id => S.areas.find(a => a.id === id) || {id, name:"Ohne Bereich", color:"#adc3b4"};

/* ---------- Gewohnheiten: Berechnung ---------- */
const count = (hid, k) => (S.log[k] && S.log[k][hid]) || 0;
function setCount(hid, k, n) {
  S.log[k] = S.log[k] || {};
  if (n > 0) S.log[k][hid] = n; else delete S.log[k][hid];
  if (!Object.keys(S.log[k]).length) delete S.log[k];
  save();
}
function periodSum(h, k) {
  const start = h.freq === "week" ? weekStart(k) : monthStart(k);
  const end = h.freq === "week" ? addDays(start, 6) : addDays(addDays(start, 31).slice(0, 8) + "01", -1);
  let sum = 0;
  for (let d = start; d <= end; d = addDays(d, 1)) sum += count(h.id, d);
  return sum;
}
const isActive = (h, k) => !h.archived && h.created <= k;
function doneOnDay(h, k) { return h.freq === "day" ? count(h.id, k) >= h.target : count(h.id, k) > 0; }
function freqText(h) {
  if (h.freq === "day") return h.target > 1 ? `${h.target}× pro Tag` : "Täglich";
  return `${h.target}× pro ${h.freq === "week" ? "Woche" : "Monat"}`;
}
/* Anteil erfüllter Tage bzw. Perioden in [from, to] */
function rate(h, from, to) {
  from = from < h.created ? h.created : from;
  if (from > to) return null;
  if (h.freq === "day") {
    let n = 0, ok = 0;
    for (let d = from; d <= to; d = addDays(d, 1)) { n++; if (count(h.id, d) >= h.target) ok++; }
    return n ? ok / n : null;
  }
  // Wochen/Monate: laufende Periode zählt anteilig und erst, wenn sie fällig ist
  const seen = new Set(); let score = 0, n = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const p = h.freq === "week" ? weekStart(d) : monthStart(d);
    if (seen.has(p)) continue; seen.add(p);
    const sum = periodSum(h, p);
    const pEnd = h.freq === "week" ? addDays(p, 6) : addDays(addDays(p, 31).slice(0, 8) + "01", -1);
    if (pEnd > to && sum < h.target) {
      // laufende Periode: nur werten, wenn schon erreicht oder klar hinten
      const total = h.freq === "week" ? 7 : daysInMonth(+p.slice(0, 4), +p.slice(5, 7) - 1);
      const elapsed = Math.round((parse(to) - parse(p)) / 864e5) + 1;
      const exp = h.target * elapsed / total;
      if (exp < 1 && sum === 0) continue; // noch nicht fällig
      score += Math.min(1, sum / Math.max(1, exp)); n++;
    } else { score += Math.min(1, sum / h.target); n++; }
  }
  return n ? score / n : null;
}
function streak(h) {
  if (h.freq !== "day") return 0;
  let k = today(), s = 0;
  if (!doneOnDay(h, k)) k = addDays(k, -1);
  while (k >= h.created && doneOnDay(h, k)) { s++; k = addDays(k, -1); }
  return s;
}
function dayShare(k) {
  const hs = S.habits.filter(h => isActive(h, k) && h.freq === "day");
  if (!hs.length) return null;
  return hs.filter(h => doneOnDay(h, k)).length / hs.length;
}
function overallStreak() {
  let k = today(), s = 0;
  if (dayShare(k) !== 1) k = addDays(k, -1);
  while (dayShare(k) === 1) { s++; k = addDays(k, -1); }
  return s;
}
/* Ziel mit Gewohnheit verknüpft: jeder Haken ab link.since zählt +1, g.current ist der Teil von Hand */
const linkedHabit = g => g.link ? S.habits.find(h => h.id === g.link.habit) || null : null;
function ticks(h, from, to) {
  let n = 0;
  for (const k in S.log) {
    if (k < from || k > to) continue;
    const c = (S.log[k] && S.log[k][h.id]) || 0;
    n += h.freq === "day" ? (c >= h.target ? 1 : 0) : c;
  }
  return n;
}
function autoPart(g) {
  const h = linkedHabit(g); if (!h) return 0;
  const t = today(), end = g.deadline && g.deadline < t ? g.deadline : t;
  return ticks(h, g.link.since || "0000-00-00", end);
}
const goalValue = g => Math.round(((Number(g.current) || 0) + autoPart(g)) * 100) / 100;
const goalsFor = h => S.goals.filter(g => g.link && g.link.habit === h.id);
const goalPct = g => g.target > 0 ? clamp(goalValue(g) / g.target, 0, 1) : 0;
function areaScore(aid) {
  const t = today(), from = addDays(t, -29);
  const parts = [];
  S.habits.filter(h => !h.archived && h.area === aid).forEach(h => { const r = rate(h, from, t); if (r != null) parts.push(r); });
  S.goals.filter(g => g.area === aid).forEach(g => parts.push(goalPct(g)));
  return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
}

/* ---------- Ansicht ---------- */
const view = { name: "home", day: today(), month: today().slice(0, 7) };
const main = $("#main");
function go(name, focus = true) {
  view.name = name;
  document.querySelectorAll(".nav button").forEach(b => b.dataset.view === name ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  render();
  if (focus) { main.focus({preventScroll:true}); window.scrollTo(0, 0); }
  try { history.replaceState(null, "", "#" + name); } catch {}
}
function render() {
  const ae = document.activeElement, keepFocus = ae && ae !== document.body && ae.dataset && (ae.dataset.fk || (main.contains(ae) ? "__lost" : ""));
  main.innerHTML = ({home:vHome, habits:vHabits, day:vDay, goals:vGoals, review:vReview}[view.name] || vHome)();
  document.title = {home:"Übersicht", habits:"Gewohnheiten", day:"Tagesplan", goals:"Ziele 2027", review:"Rückblick"}[view.name] + " · Planer 2027";
  restoreFocus(keepFocus);
}
function restoreFocus(fk) {
  if (!fk) return;
  const el = main.querySelector(`[data-fk="${CSS.escape(fk)}"]`);
  if (el && !el.disabled) { el.focus({preventScroll:true}); return; }
  // Ziel weg oder deaktiviert: auf den Nachbarn (z. B. "+") oder die Überschrift ausweichen
  const alt = fk.startsWith("dec-") ? main.querySelector(`[data-fk="inc-${CSS.escape(fk.slice(4))}"]`) : fk.startsWith("gd-") ? main.querySelector(`[data-fk="gi-${CSS.escape(fk.slice(3))}"]`) : null;
  (alt || main.querySelector("h1") || main).focus({preventScroll:true});
}

/* Gewohnheitszeile (Übersicht + Gewohnheiten) */
function habitRow(h, k) {
  const a = area(h.area), n = count(h.id, k), done = doneOnDay(h, k);
  let sub = esc(a.name) + " · " + freqText(h);
  if (h.freq !== "day") sub += ` · ${periodSum(h, k)} von ${h.target} ${h.freq === "week" ? "diese Woche" : "diesen Monat"}`;
  else { const st = streak(h); if (st > 1) sub += ` · ${st} Tage in Folge`; }
  const lg = goalsFor(h);
  const linkLine = lg.length ? `<span class="hlink">→ zählt für «${esc(lg[0].title)}»${lg.length > 1 ? ` +${lg.length - 1}` : ""}</span>` : "";
  let ctrl;
  if (h.freq === "day" && h.target > 1) {
    ctrl = `<div class="counter">
      <div class="pips" aria-hidden="true">${Array.from({length:Math.min(h.target, 12)}, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>
      <span class="cnt num" aria-hidden="true">${n}/${h.target}</span>
      <button type="button" class="icon-btn" data-act="h-dec" data-id="${h.id}" data-fk="dec-${h.id}" aria-label="${esc(h.name)}: eins weniger" ${n ? "" : "disabled"}>${ui("minus")}</button>
      <button type="button" class="icon-btn" data-act="h-inc" data-id="${h.id}" data-fk="inc-${h.id}" aria-label="${esc(h.name)}: eins mehr, jetzt ${n} von ${h.target}">${ui("plus")}</button>
    </div>`;
  } else {
    ctrl = `<button type="button" class="check" data-act="h-toggle" data-id="${h.id}" data-fk="tg-${h.id}" aria-pressed="${done}" aria-label="${esc(h.name)} erledigt">${icon("check")}</button>`;
  }
  return `<li class="habit${done ? " done" : ""}" style="--c:${a.color}">
    <span class="hicon">${icon(h.icon)}</span>
    <div class="hmeta"><span class="hname">${esc(h.name)}</span><span class="hsub">${sub}</span>${linkLine}</div>
    ${ctrl}
    <button type="button" class="edit-btn" data-act="h-edit" data-id="${h.id}" data-fk="he-${h.id}" aria-label="${esc(h.name)} bearbeiten">${ui("dots")}</button>
  </li>`;
}

function vHome() {
  const t = today();
  const hs = S.habits.filter(h => isActive(h, t));
  const daily = hs.filter(h => h.freq === "day");
  const dDone = daily.filter(h => doneOnDay(h, t)).length;
  const tasksT = S.tasks.filter(x => x.date === t);
  const tDone = tasksT.filter(x => x.done).length;
  const gAvg = S.goals.length ? Math.round(S.goals.reduce((a, g) => a + goalPct(g), 0) / S.goals.length * 100) : 0;
  const end = new Date(2027, 11, 31), now = new Date(); now.setHours(0,0,0,0);
  const left = Math.max(0, Math.round((end - now) / 864e5));
  const hr = new Date().getHours();
  const hello = hr < 11 ? "Guten Morgen" : hr < 17 ? "Hallo" : "Guten Abend";

  // Woche
  const days = Array.from({length:7}, (_, i) => addDays(t, i - 6));
  const week = days.map(k => {
    const s = dayShare(k); const p = s == null ? 0 : Math.round(s * 100);
    return `<div class="col${k === t ? " today" : ""}"><div class="track" aria-hidden="true"><div class="fill" style="height:${p}%"></div></div><span class="num">${s == null ? "–" : p + "%"}</span><span>${WD[parse(k).getDay()]}</span></div>`;
  }).join("");
  const weekSr = days.map(k => { const s = dayShare(k); return `${dayLabel(k)}: ${s == null ? "keine Daten" : Math.round(s * 100) + " %"}`; }).join(", ");

  // Rad
  const scores = S.areas.map(a => ({a, s: areaScore(a.id)}));
  const N = scores.length, R = 100, cx = 110, cy = 110;
  const wedge = (i, r) => {
    const a0 = (i / N) * 2 * Math.PI - Math.PI / 2 + 0.02, a1 = ((i + 1) / N) * 2 * Math.PI - Math.PI / 2 - 0.02;
    const p = (ang, rr) => `${(cx + rr * Math.cos(ang)).toFixed(1)} ${(cy + rr * Math.sin(ang)).toFixed(1)}`;
    const r0 = 14;
    return `M${p(a0, r0)} L${p(a0, r)} A${r} ${r} 0 0 1 ${p(a1, r)} L${p(a1, r0)} A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z`;
  };
  const wheel = `<svg viewBox="0 0 220 220" role="img" aria-label="Lebensbalance nach Bereichen, Werte in der Liste daneben">
    ${scores.map((x, i) => `<path d="${wedge(i, R)}" opacity="1" fill-opacity="1" style="fill:rgba(220,245,228,.07)"/>`).join("")}
    ${scores.map((x, i) => x.s == null ? "" : `<path d="${wedge(i, 14 + (R - 14) * Math.max(.04, x.s))}" fill="${x.a.color}" opacity=".9"/>`).join("")}
  </svg>`;
  const legend = scores.map(x => `<li style="--c:${x.a.color}"><i></i>${esc(x.a.name)}<b>${x.s == null ? "–" : Math.round(x.s * 100) + "%"}</b></li>`).join("");

  const goals = [...S.goals].sort((a, b) => goalPct(b) - goalPct(a)).slice(0, 4).map(goalMini).join("") || `<p class="empty">Noch keine Ziele. Leg unter «Ziele» dein erstes an.</p>`;
  const hList = hs.length ? hs.map(h => habitRow(h, t)).join("") : "";

  const plan = tasksT.slice().sort((x, y) => (x.time || "99").localeCompare(y.time || "99")).map(x => `<li class="task${x.done ? " done" : ""}">
      <label><input type="checkbox" data-act="t-toggle" data-id="${x.id}" data-fk="tt-${x.id}" ${x.done ? "checked" : ""}><span><span class="ttext">${esc(x.text)}</span>${x.time ? `<span class="tmeta">${esc(x.time)}</span>` : ""}</span></label></li>`).join("");

  return `
  <header class="top">
    <div class="grow"><div class="eyebrow">${esc(longDate(t))}</div><h1 tabindex="-1">${hello}${S.name ? ", " + esc(S.name) : ""}</h1>
      ${S.motto ? `<p class="motto-line">${esc(S.motto)}</p>` : ""}</div>
    <button type="button" class="icon-btn" data-act="settings" data-fk="settings" aria-label="Einstellungen, Motto und Backup">${ui("gear")}</button>
  </header>
  ${S.welcome !== false ? `<section class="card welcome" aria-labelledby="wl">
    <h2 id="wl">Willkommen in deinem Planer</h2>
    <ol class="small"><li>${S.habits.length ? "Hak unten ab, was du heute schon gemacht hast." : "Leg unter «Gewohnheiten» deine ersten Gewohnheiten an, selbst oder aus den Ideen."}</li><li>Pass Gewohnheiten und Ziele an: alles lässt sich über «…» ändern, Ideen findest du unter «Gewohnheiten».</li><li>Auf dem iPhone: in Safari «Teilen» → «Zum Home-Bildschirm». Nur so bleiben deine Daten sicher gespeichert.</li></ol>
    <div><button type="button" class="btn sm" data-act="welcome-off">Verstanden</button></div>
  </section>` : ""}
  <div class="dash">
    <div class="col-l">
      <section class="card o1" aria-labelledby="hh">
        <div class="card-head"><h2 id="hh">Gewohnheiten heute</h2><span class="small muted num">${dDone}/${daily.length} täglich</span></div>
        ${hList ? `<ul class="hlist">${hList}</ul>` : `<p class="empty">Noch keine Gewohnheiten. <button type="button" class="linkbtn" data-act="h-new">Erste anlegen</button></p>`}
      </section>
      <section class="card o5" aria-labelledby="hb">
        <div class="card-head"><h2 id="hb">Lebensbalance</h2><span class="small muted">Letzte 30 Tage</span></div>
        <div class="wheel-wrap"><div class="wheel">${wheel}</div><ul class="legend">${legend}</ul></div>
        <p class="small muted">Pro Bereich: wie regelmässig du die Gewohnheiten erfüllst, zusammen mit dem Stand deiner Ziele. «–» heisst: noch nichts erfasst.</p>
      </section>
    </div>
    <div class="col-r">
      <section class="card o2" aria-labelledby="hp">
        <div class="card-head"><h2 id="hp">Heute geplant</h2><button type="button" class="linkbtn" data-act="go-day-today">${tasksT.length ? "Tagesplan" : "+ Aufgabe"}</button></div>
        ${plan ? `<ul class="tlist">${plan}</ul>` : `<p class="empty">Noch nichts geplant für heute.</p>`}
      </section>
      <div class="stats o3" role="list">
        <div class="stat" role="listitem"><b class="num">${overallStreak()}</b><span>Tage in Folge alles erledigt</span></div>
        <div class="stat" role="listitem"><b class="num">${gAvg}%</b><span>Ziele 2027 im Schnitt</span></div>
      </div>
      <section class="card o4" aria-labelledby="hw">
        <div class="card-head"><h2 id="hw">Letzte 7 Tage</h2><span class="small muted">Tägliche Gewohnheiten</span></div>
        <div class="week" aria-hidden="true">${week}</div>
        <p class="sr-only">${esc(weekSr)}</p>
      </section>
      <section class="card o6" aria-labelledby="hg">
        <div class="card-head"><h2 id="hg">Ziele 2027</h2><span class="small muted num">noch ${left} Tage</span></div>
        <div class="stack">${goals}</div>
        <div><button type="button" class="linkbtn" data-go="goals">Alle Ziele</button></div>
      </section>
    </div>
  </div>`;
}

function goalMini(g) {
  const a = area(g.area), p = Math.round(goalPct(g) * 100);
  return `<div class="stack" style="gap:6px;--c:${a.color}">
    <div class="row between"><span class="small" style="font-weight:600">${esc(g.title)}</span><span class="small muted num">${p}%</span></div>
    <div class="bar" role="progressbar" aria-label="${esc(g.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><i style="width:${p}%"></i></div>
  </div>`;
}

function dayNav(lbl) {
  return `<div class="daynav">
    <button type="button" class="icon-btn" data-act="day-prev" data-fk="dprev" aria-label="Vorheriger Tag">${ui("left")}</button>
    <span class="lbl" aria-live="polite">${esc(lbl)}</span>
    <button type="button" class="icon-btn" data-act="day-next" data-fk="dnext" aria-label="Nächster Tag">${ui("right")}</button>
    ${view.day !== today() ? `<button type="button" class="btn sm" data-act="day-today">Heute</button>` : ""}
  </div>`;
}

function vHabits() {
  const k = view.day;
  const groups = [["day","Täglich"],["week","Pro Woche"],["month","Pro Monat"]].map(([f, name]) => {
    const hs = S.habits.filter(h => isActive(h, k) && h.freq === f);
    if (!hs.length) return "";
    return `<section class="card" aria-label="${name}"><h2>${name}</h2><ul class="hlist">${hs.map(h => habitRow(h, k)).join("")}</ul></section>`;
  }).join("");
  const archived = S.habits.filter(h => h.archived);
  return `
  <header class="top">
    <div><div class="eyebrow">Gewohnheiten</div><h1 tabindex="-1">${esc(dayLabel(k))}</h1></div>
    <div class="row"><button type="button" class="btn" data-act="ideas">Ideen</button><button type="button" class="btn primary" data-act="h-new">${ui("plus")}Neue Gewohnheit</button></div>
  </header>
  ${dayNav(longDate(k))}
  ${groups || `<section class="card"><p class="empty">Für diesen Tag gibt es keine Gewohnheiten. Leg eine neue an oder hol dir eine aus den Ideen.</p></section>`}
  ${archived.length ? `<section class="card"><h2>Pausiert</h2><ul class="hlist">${archived.map(h => `<li class="habit" style="--c:${area(h.area).color}"><span class="hicon">${icon(h.icon)}</span><div class="hmeta"><span class="hname">${esc(h.name)}</span><span class="hsub">${esc(area(h.area).name)} · ${freqText(h)}</span></div><button type="button" class="btn sm" data-act="h-unarchive" data-id="${h.id}">Fortsetzen</button></li>`).join("")}</ul></section>` : ""}`;
}

const SLOTS = [["morgen","Morgen",0,12],["nachmittag","Nachmittag",12,17],["abend","Abend",17,24]];
function vDay() {
  const k = view.day, hr = new Date().getHours();
  const all = S.tasks.filter(x => x.date === k);
  const done = all.filter(x => x.done).length;
  const slots = SLOTS.map(([id, name, a, b]) => {
    const ts = all.filter(x => x.slot === id).sort((x, y) => (x.time || "99").localeCompare(y.time || "99"));
    const isNow = k === today() && hr >= a && hr < b;
    const opts = S.areas.map(ar => `<option value="${ar.id}">${esc(ar.name)}</option>`).join("");
    return `<section class="card slot" aria-labelledby="s-${id}">
      <div class="slot-head"><h2 id="s-${id}">${name}</h2>${isNow ? `<span class="now">JETZT</span>` : ""}<span class="small muted" style="margin-left:auto">${ts.filter(x => x.done).length}/${ts.length}</span></div>
      ${ts.length ? `<ul class="tlist">${ts.map(x => { const ar = x.area ? area(x.area) : null; return `<li class="task${x.done ? " done" : ""}">
        <label><input type="checkbox" data-act="t-toggle" data-id="${x.id}" data-fk="tt-${x.id}" ${x.done ? "checked" : ""}><span><span class="ttext">${esc(x.text)}</span>${x.time || ar ? `<span class="tmeta">${[x.time, ar && ar.name].filter(Boolean).map(esc).join(" · ")}</span>` : ""}</span></label>
        <button type="button" class="edit-btn" data-act="t-del" data-id="${x.id}" data-fk="td-${x.id}" aria-label="«${esc(x.text)}» löschen">${ui("trash")}</button>
      </li>`; }).join("")}</ul>` : ""}
      <form class="addrow" data-form="task" data-slot="${id}">
        <label class="sr-only" for="ti-${id}">Neue Aufgabe am ${name}</label>
        <input type="text" id="ti-${id}" name="text" placeholder="+ Aufgabe" maxlength="140" autocomplete="off" data-fk="ti-${id}">
        <button class="icon-btn" type="submit" aria-label="Aufgabe am ${name} hinzufügen">${ui("plus")}</button>
        <details class="more"><summary>Uhrzeit und Bereich</summary><div class="addrow">
          <label class="sr-only" for="tz-${id}">Uhrzeit (optional)</label>
          <input type="time" id="tz-${id}" name="time">
          <label class="sr-only" for="ta-${id}">Bereich (optional)</label>
          <select id="ta-${id}" name="area"><option value="">Bereich (optional)</option>${opts}</select>
        </div></details>
      </form>
    </section>`;
  }).join("");
  const open = S.tasks.filter(x => x.date < k && !x.done && x.date >= addDays(k, -14));
  return `
  <header class="top"><div><div class="eyebrow">Tagesplan</div><h1 tabindex="-1">${esc(dayLabel(k))}</h1></div><span class="small muted num">${done}/${all.length} erledigt</span></header>
  ${dayNav(longDate(k))}
  ${open.length ? `<section class="card"><div class="card-head"><h2>Offen von früher (${open.length})</h2><button type="button" class="btn sm" data-act="t-carry">Auf ${k === today() ? "heute" : "diesen Tag"} verschieben</button></div><p class="small muted">${open.slice(0, 3).map(x => esc(x.text)).join(" · ")}${open.length > 3 ? " …" : ""}</p></section>` : ""}
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))">${slots}</div>`;
}

function vGoals() {
  const byArea = S.areas.map(a => {
    const gs = S.goals.filter(g => g.area === a.id);
    if (!gs.length) return "";
    return `<section class="card" aria-label="${esc(a.name)}" style="--c:${a.color}"><h2><span class="tag">${esc(a.name)}</span></h2>${gs.map(goalCard).join("")}</section>`;
  }).join("");
  return `
  <header class="top"><div><div class="eyebrow">Jahresziele</div><h1 tabindex="-1">Ziele 2027</h1></div><button type="button" class="btn primary" data-act="g-new">${ui("plus")}Neues Ziel</button></header>
  ${byArea ? `<div class="grid two">${byArea}</div>` : `<section class="card"><p class="empty">Noch keine Ziele. Ein gutes Ziel ist messbar: «12 Bücher lesen» statt «mehr lesen».</p></section>`}`;
}
function goalCard(g) {
  const a = area(g.area), p = Math.round(goalPct(g) * 100), lh = linkedHabit(g);
  const unit = g.unit ? " " + esc(g.unit) : "";
  const dl = g.deadline ? `bis ${parse(g.deadline).getDate()}. ${MONTHS[parse(g.deadline).getMonth()]} ${g.deadline.slice(0, 4)}` : "";
  const step = g.target >= 500 ? 50 : g.target >= 100 && g.unit === "%" ? 5 : 1;
  return `<div class="goal" style="--c:${a.color}">
    <div class="gtop"><span class="gtitle">${esc(g.title)}</span>
      <button type="button" class="edit-btn" data-act="g-edit" data-id="${g.id}" data-fk="ge-${g.id}" aria-label="«${esc(g.title)}» bearbeiten">${ui("dots")}</button></div>
    <div class="bar" role="progressbar" aria-label="${esc(g.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><i style="width:${p}%"></i></div>
        <div class="gfoot"><span class="num">${fmt(goalValue(g))} von ${fmt(g.target)}${unit} · ${p}%${dl ? " · " + dl : ""}</span>
      <span class="counter">
        <button type="button" class="icon-btn" data-act="g-dec" data-id="${g.id}" data-step="${step}" data-fk="gd-${g.id}" aria-label="${esc(g.title)}: minus ${step}" ${g.current > 0 ? "" : "disabled"}>${ui("minus")}</button>
        <button type="button" class="icon-btn" data-act="g-inc" data-id="${g.id}" data-step="${step}" data-fk="gi-${g.id}" aria-label="${esc(g.title)}: plus ${step}, jetzt ${fmt(goalValue(g))}">${ui("plus")}</button>
      </span></div>
    ${lh ? `<span class="small muted linknote">${icon(lh.icon)}Zählt automatisch mit «${esc(lh.name)}»${autoPart(g) ? ` · davon ${fmt(autoPart(g))} durch Haken` : ""}</span>` : ""}
  </div>`;
}
const fmt = n => Number(n).toLocaleString("de-CH");

/* ---------- Rückblick ---------- */
function monthData(ym) {
  const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1;
  const first = `${ym}-01`, t = today();
  let last = `${ym}-${pad(daysInMonth(y, m))}`;
  const isCurrent = last >= t && first <= t;
  if (isCurrent) last = t;
  const days = first > t ? 0 : Math.round((parse(last) - parse(first)) / 864e5) + 1;
  let ticks = 0, activeDays = 0, shareSum = 0, shareN = 0;
  for (let d = first; d <= last && days; d = addDays(d, 1)) { const sh = dayShare(d); if (sh != null) { shareSum += sh; shareN++; } }
  for (let d = first; d <= last && days; d = addDays(d, 1)) {
    const l = S.log[d]; if (!l) continue;
    const n = Object.values(l).reduce((a, b) => a + (b > 0 ? 1 : 0), 0);
    ticks += n; if (n) activeDays++;
  }
  const per = S.habits.filter(h => h.created <= last).map(h => {
    let dd = 0; for (let d = first; d <= last && days; d = addDays(d, 1)) if (count(h.id, d) > 0 && (h.freq !== "day" || count(h.id, d) >= h.target)) dd++;
    return {h, days: dd, rate: days ? rate(h, first, last) : null};
  });
  const tasks = S.tasks.filter(x => x.date >= first && x.date <= `${ym}-31`);
  const tDone = tasks.filter(x => x.done).length;
  const areaTicks = {};
  per.forEach(p => { areaTicks[p.h.area] = (areaTicks[p.h.area] || 0) + p.days; });
  return {y, m, days, share: shareN ? shareSum / shareN : null, isCurrent, ticks, activeDays, per, tasks, tDone, areaTicks};
}
function letter(D) {
  const mn = MONTHS[D.m];
  if (!D.days) return `<p>${mn} hat noch nicht angefangen.</p>`;
  if (!D.ticks && !D.tasks.length) return `<p>Für ${mn} ist noch nichts erfasst. Hak deine Gewohnheiten ab und plane ein paar Aufgaben, dann steht hier dein Rückblick.</p>`;
  const rated = D.per.filter(p => p.rate != null && !p.h.archived);
  const best = [...rated].sort((a, b) => b.rate - a.rate)[0];
  const weak = [...rated].sort((a, b) => a.rate - b.rate)[0];
  const topArea = Object.entries(D.areaTicks).sort((a, b) => b[1] - a[1])[0];
  const parts = [];
  parts.push(`<p>${D.isCurrent ? "Bisher im" : "Im"} ${mn} hast du an <b>${D.activeDays} von ${D.days} Tagen</b> mindestens eine Gewohnheit erledigt, insgesamt ${D.ticks}-mal.${D.share == null ? "" : ` Von deinen täglichen Gewohnheiten hast du im Schnitt <b>${Math.round(D.share * 100)} %</b> pro Tag geschafft.${D.share >= .75 ? " Das ist konstant, genau darum geht es." : D.share >= .45 ? " Solide Basis, aber noch nicht ganz Routine." : " Da ist noch viel Luft nach oben."}`}</p>`);
  if (best && best.rate > 0) parts.push(`<p>Am stärksten war <b>${esc(best.h.name)}</b> (${Math.round(best.rate * 100)} % erfüllt)${topArea && topArea[1] ? `, und am meisten Energie ging in den Bereich <b>${esc(area(topArea[0]).name)}</b>` : ""}.</p>`);
  if (D.tasks.length) parts.push(`<p>Von ${D.tasks.length} geplanten Aufgaben hast du <b>${D.tDone}</b> erledigt (${Math.round(D.tDone / D.tasks.length * 100)} %).${D.tDone / D.tasks.length < .6 ? " Plan pro Tageszeit lieber weniger, dafür realistisch." : ""}</p>`);
  if (weak && best && weak !== best && weak.rate < .6) parts.push(`<p>Fokus für nächsten Monat: <b>${esc(weak.h.name)}</b> kam nur auf ${Math.round(weak.rate * 100)} %. Gib der Gewohnheit eine feste Zeit im Tagesplan oder senk das Ziel, bis sie sitzt.</p>`);
  else parts.push(`<p>Weiter so. Wenn alles läuft, darf es eine neue Gewohnheit sein.</p>`);
  return parts.join("");
}
function vReview() {
  const D = monthData(view.month);
  const top = D.per.filter(p => p.days > 0).sort((a, b) => b.days - a.days).slice(0, 4);
  const tiles = [
    [D.ticks, "Gewohnheiten abgehakt", `in ${D.days} Tagen`],
    [D.activeDays, "aktive Tage", `von ${D.days}`],
    [D.tasks.length ? Math.round(D.tDone / D.tasks.length * 100) + "%" : "–", "Aufgaben erledigt", `${D.tDone} von ${D.tasks.length}`],
    ...top.map(p => [p.days, esc(p.h.name), p.h.freq === "day" ? "Tage erfüllt" : "Tage erledigt"])
  ].map(([b, s, x]) => `<div class="stat"><b class="num">${b}</b><span style="color:var(--fg);font-weight:600">${s}</span><span>${x}</span></div>`).join("");
  const canNext = view.month < today().slice(0, 7);
  return `
  <header class="top"><div><div class="eyebrow">Monatsrückblick</div><h1 tabindex="-1">${MONTHS[D.m]} ${D.y}</h1></div>
    <div class="daynav">
      <button type="button" class="icon-btn" data-act="m-prev" data-fk="mprev" aria-label="Vorheriger Monat">${ui("left")}</button>
      <button type="button" class="icon-btn" data-act="m-next" data-fk="mnext" aria-label="Nächster Monat" ${canNext ? "" : "disabled"}>${ui("right")}</button>
    </div></header>
  <div class="tiles">${tiles}</div>
  <section class="card" aria-labelledby="lt"><h2 id="lt">Dein Monat in Worten</h2><div class="letter">${letter(D)}</div></section>`;
}

/* ---------- Dialoge ---------- */
const dlg = $("#dlg"), dlgForm = $("#dlgForm");
let onSubmit = null, lastFocus = null, lastFk = "";
function openDlg(title, body, foot, submit) {
  lastFocus = document.activeElement; lastFk = lastFocus && lastFocus.dataset ? lastFocus.dataset.fk || "" : "";
  $("#dlgTitle").textContent = title;
  $("#dlgBody").innerHTML = body;
  $("#dlgFoot").innerHTML = foot;
  onSubmit = submit;
  dlg.showModal();
  const f = dlg.querySelector(".dlg-body input[type=text],.dlg-body textarea,.dlg-body button,.dlg-body input");
  if (f) f.focus();
}
function closeDlg() { dlg.close(); }
dlg.addEventListener("close", () => { if (dlg.open) return; /* schon das nächste Fenster offen */ onSubmit = null; if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); else restoreFocus(lastFk || "__lost"); });
dlg.addEventListener("click", e => { if (e.target === dlg) closeDlg(); });
dlgForm.addEventListener("submit", e => {
  const btn = e.submitter;
  if (!onSubmit || (btn && btn.value === "cancel")) return;
  e.preventDefault();
  const fd = new FormData(dlgForm);
  if (onSubmit(fd, btn && btn.value) !== false) closeDlg();
});

dlgForm.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches("input:not([type=radio]):not([type=checkbox]):not([type=file])")) {
    const ok = dlgForm.querySelector('[value="ok"]');
    e.preventDefault(); if (ok) dlgForm.requestSubmit(ok);
  }
});

const areaChips = (sel, name = "area") => `<div class="chips">${S.areas.map(a => `<label class="chip"><input type="radio" name="${name}" value="${a.id}" ${a.id === sel ? "checked" : ""}><span><i style="width:8px;height:8px;border-radius:50%;background:${a.color}"></i>${esc(a.name)}</span></label>`).join("")}</div>`;

function habitDlg(h) {
  const isNew = !h;
  h = h || {name:"", area:S.areas[0].id, icon:"spark", freq:"day", target:1};
  const body = `
    <label class="field"><span>Name</span><input type="text" name="name" value="${esc(h.name)}" maxlength="60" placeholder="z. B. Morgenspaziergang" required></label>
    <fieldset><legend class="legend-lbl">Bereich</legend>${areaChips(h.area)}</fieldset>
    <fieldset><legend class="legend-lbl">Symbol</legend><div class="icons">${Object.keys(ICONS).filter(k => k !== "check").map(k => `<label class="chip"><input type="radio" name="icon" value="${k}" ${k === h.icon ? "checked" : ""} aria-label="${ICON_DE[k] || k}"><span>${icon(k)}</span></label>`).join("")}</div></fieldset>
    <div class="two-col">
      <label class="field"><span>Wie oft</span><select name="freq">
        <option value="day" ${h.freq === "day" ? "selected" : ""}>Jeden Tag</option>
        <option value="week" ${h.freq === "week" ? "selected" : ""}>Pro Woche</option>
        <option value="month" ${h.freq === "month" ? "selected" : ""}>Pro Monat</option></select></label>
      <label class="field"><span>Anzahl</span><input type="number" name="target" min="1" max="50" inputmode="numeric" value="${h.target}"></label>
    </div>
    <p class="small muted">Jeden Tag mit Anzahl 8 heisst z. B. 8 Gläser Wasser. Pro Woche mit Anzahl 3 heisst: an 3 Tagen in der Woche.</p>
    <p class="err" id="dErr" role="alert"></p>`;
  const foot = `${isNew ? "" : `<button type="submit" class="btn left" value="archive">${h.archived ? "Fortsetzen" : "Pausieren"}</button><button type="submit" class="btn danger" value="delete">Löschen</button>`}
    <button type="submit" class="btn" value="cancel" formnovalidate>Abbrechen</button><button type="submit" class="btn primary" value="ok">Speichern</button>`;
  openDlg(isNew ? "Neue Gewohnheit" : "Gewohnheit bearbeiten", body, foot, (fd, act) => {
    if (act === "delete") {
      if (!confirm(`«${h.name}» löschen? Die abgehakten Tage dieser Gewohnheit gehen verloren.${goalsFor(h).length ? " Verknüpfte Ziele behalten ihren Stand." : ""}`)) return false;
      goalsFor(h).forEach(g => { g.current = goalValue(g); delete g.link; });
      S.habits = S.habits.filter(x => x.id !== h.id);
      Object.keys(S.log).forEach(d => { delete S.log[d][h.id]; if (!Object.keys(S.log[d]).length) delete S.log[d]; });
      save(); render(); toast("Gewohnheit gelöscht"); return;
    }
    if (act === "archive") { h.archived = !h.archived; save(); render(); toast(h.archived ? "Pausiert, Verlauf bleibt erhalten" : "Fortgesetzt"); return; }
    const name = String(fd.get("name") || "").trim();
    if (!name) { $("#dErr").textContent = "Gib der Gewohnheit einen Namen."; dlg.querySelector("[name=name]").focus(); return false; }
    const v = {name, area: fd.get("area") || S.areas[0].id, icon: fd.get("icon") || "spark", freq: fd.get("freq"), target: clamp(parseInt(fd.get("target"), 10) || 1, 1, 50)};
    if (isNew) S.habits.push({id:uid(), created:today(), ...v}); else Object.assign(h, v);
    save(); render(); toast(isNew ? "Gewohnheit angelegt" : "Gespeichert");
  });
}

function ideasDlg() {
  const have = new Set(S.habits.map(h => h.name.toLowerCase()));
  const body = `<p class="small muted">Tipp auf eine Idee, um sie direkt zu übernehmen. Du kannst sie danach anpassen.</p><div class="ideas">${S.areas.map(a => {
    const list = (IDEAS[a.id] || []).filter(i => !have.has(i[0].toLowerCase()));
    if (!list.length) return "";
    return `<div><h3>${esc(a.name)}</h3><div class="stack" style="gap:6px">${list.map(([n, ic, f, t]) => `<button type="button" class="idea" data-act="idea-add" data-a="${a.id}" data-n="${esc(n)}" data-i="${ic}" data-f="${f}" data-t="${t}" style="--c:${a.color}"><span class="hicon">${icon(ic)}</span><span class="grow"><b style="font-weight:600">${esc(n)}</b><br><span class="small muted">${freqText({freq:f, target:t})}</span></span>${ui("plus")}</button>`).join("")}</div></div>`;
  }).join("") || `<p class="empty">Du hast alle Ideen schon übernommen.</p>`}</div>`;
  openDlg("Ideen-Bibliothek", body, `<button type="submit" class="btn" value="cancel">Fertig</button>`, null);
}

function goalDlg(g) {
  const isNew = !g;
  g = g || {title:"", area:S.areas[0].id, current:0, target:10, unit:"", deadline:"2027-12-31"};
  const body = `
    <label class="field"><span>Ziel</span><input type="text" name="title" value="${esc(g.title)}" maxlength="80" placeholder="z. B. Bücher lesen" required></label>
    <fieldset><legend class="legend-lbl">Bereich</legend>${areaChips(g.area)}</fieldset>
    <div class="two-col">
      <label class="field"><span>Aktueller Stand</span><input type="number" name="current" min="0" step="any" inputmode="decimal" value="${isNew ? 0 : goalValue(g)}"></label>
      <label class="field"><span>Zielwert</span><input type="number" name="target" min="1" step="any" inputmode="decimal" value="${g.target}"></label>
    </div>
    <div class="two-col">
      <label class="field"><span>Einheit (optional)</span><input type="text" name="unit" maxlength="20" value="${esc(g.unit)}" placeholder="CHF, Bücher, %"></label>
      <label class="field"><span>Bis wann</span><input type="date" name="deadline" value="${esc(g.deadline)}"></label>
    </div>
    <div class="two-col">
      <label class="field"><span>Mitzählen mit</span><select name="link" aria-describedby="linkHelp" data-act="link-sel"><option value="">Nein, von Hand</option>${S.habits.filter(h => !h.archived || (g.link && g.link.habit === h.id)).map(h => `<option value="${h.id}" ${g.link && g.link.habit === h.id ? "selected" : ""}>${esc(h.name)}</option>`).join("")}</select></label>
      <label class="field" id="sinceField" ${g.link ? "" : "hidden"}><span>Zählt ab</span><input type="date" name="since" aria-describedby="linkHelp" value="${esc(g.link && g.link.since || today())}"></label>
    </div>
    <p class="small muted" id="linkHelp" ${g.link ? "" : "hidden"}>Jeder Haken zählt +1 (bei «8× pro Tag» der ganze Tag). Mit + und − trägst du den Rest nach.</p>
    <p class="small muted">Für ein Ja/Nein-Ziel wie eine Prüfung: Zielwert 1, Stand 0. Wenn es geschafft ist, auf 1 setzen.</p>
    <p class="err" id="dErr" role="alert"></p>`;
  const foot = `${isNew ? "" : `<button type="submit" class="btn danger left" value="delete">Löschen</button>`}<button type="submit" class="btn" value="cancel" formnovalidate>Abbrechen</button><button type="submit" class="btn primary" value="ok">Speichern</button>`;
  openDlg(isNew ? "Neues Ziel" : "Ziel bearbeiten", body, foot, (fd, act) => {
    if (act === "delete") {
      if (!confirm(`Ziel «${g.title}» löschen?`)) return false;
      S.goals = S.goals.filter(x => x.id !== g.id); save(); render(); toast("Ziel gelöscht"); return;
    }
    const title = String(fd.get("title") || "").trim();
    const target = parseFloat(fd.get("target"));
    if (!title) { $("#dErr").textContent = "Beschreib dein Ziel kurz."; return false; }
    if (!(target > 0)) { $("#dErr").textContent = "Der Zielwert muss grösser als 0 sein."; return false; }
    const total = Math.max(0, parseFloat(fd.get("current")) || 0);
    const lid = String(fd.get("link") || ""), since = String(fd.get("since") || "") || today();
    const v = {title, area: fd.get("area") || S.areas[0].id, target, unit: String(fd.get("unit") || "").trim(), deadline: fd.get("deadline") || ""};
    v.link = lid ? {habit: lid, since} : undefined;
    const auto = lid ? autoPart({...v}) : 0;
    if (total < auto) { $("#dErr").textContent = `Seit «Zählt ab» hast du schon ${fmt(auto)}-mal abgehakt. Der Stand kann nicht tiefer sein. Setz «Zählt ab» später, wenn du weniger zählen willst.`; dlg.querySelector("[name=current]").focus(); return false; }
    // Der eingegebene Stand ist die Summe: von Hand = Summe minus automatisch gezählte Haken
    v.current = Math.max(0, Math.round((total - (lid ? autoPart({...v}) : 0)) * 100) / 100);
    if (isNew) S.goals.push({id:uid(), ...v}); else { Object.assign(g, v); if (!lid) delete g.link; }
    save(); render(); toast(isNew ? "Ziel angelegt" : "Gespeichert");
  });
}

const SWATCHES = ["#8fdcaa","#8ab4ff","#f2c46d","#c9a2ff","#6fd8cc","#ffa47f","#f79ac0","#e6e36e","#9ad0f5","#d8b98a"];
function areaRow(a) {
  return `<li class="arow" data-aid="${esc(a.id)}">
    <label class="sr-only" for="ac_${esc(a.id)}">Farbe für ${esc(a.name || "neuen Bereich")}</label>
    <input type="color" id="ac_${esc(a.id)}" name="ac_${esc(a.id)}" value="${esc(a.color)}">
    <label class="sr-only" for="an_${esc(a.id)}">Name des Bereichs</label>
    <input type="text" id="an_${esc(a.id)}" name="an_${esc(a.id)}" value="${esc(a.name)}" maxlength="30" placeholder="Name, z. B. Fussball">
    <button type="button" class="edit-btn" data-act="area-del" data-aid="${esc(a.id)}" aria-label="Bereich ${esc(a.name || "")} entfernen">${ui("trash")}</button>
  </li>`;
}
function areasDlg() {
  const used = id => S.habits.filter(h => h.area === id).length + S.goals.filter(g => g.area === id).length;
  const body = `<p class="small muted">Name und Farbe ändern, neue Bereiche hinzufügen oder entfernen. Gewohnheiten und Ziele eines entfernten Bereichs kommen in den ersten Bereich der Liste.</p>
    <ul class="alist" id="alist">${S.areas.map(areaRow).join("")}</ul>
    <div><button type="button" class="btn sm" data-act="area-add">${ui("plus")}Bereich hinzufügen</button></div>
    <p class="err" id="dErr" role="alert"></p>`;
  openDlg("Bereiche", body, `<button type="submit" class="btn" value="cancel" formnovalidate>Abbrechen</button><button type="submit" class="btn primary" value="ok">Speichern</button>`, fd => {
    const rows = [...dlg.querySelectorAll(".arow")];
    const next = rows.map(r => { const id = r.dataset.aid; return {id, name: String(fd.get("an_" + id) || "").trim(), color: String(fd.get("ac_" + id) || "#8fdcaa")}; }).filter(a => a.name);
    if (!next.length) { $("#dErr").textContent = "Es braucht mindestens einen Bereich mit Namen."; return false; }
    const keep = new Set(next.map(a => a.id)), fallback = next[0].id;
    const moved = S.areas.filter(a => !keep.has(a.id)).reduce((n, a) => n + used(a.id), 0);
    S.habits.forEach(h => { if (!keep.has(h.area)) h.area = fallback; });
    S.goals.forEach(g => { if (!keep.has(g.area)) g.area = fallback; });
    S.tasks.forEach(x => { if (x.area && !keep.has(x.area)) x.area = ""; });
    S.areas = next; save(); render();
    toast(moved ? `Gespeichert. ${moved} Einträge sind jetzt bei «${next[0].name}»` : "Bereiche gespeichert");
  });
}

function settingsDlg() {
  const body = `
    <label class="field"><span>Dein Name</span><input type="text" name="name" value="${esc(S.name)}" maxlength="30"></label>
    <label class="field"><span>Motto für 2027</span><textarea name="motto" maxlength="160">${esc(S.motto)}</textarea></label>
    <div class="stack" style="gap:8px">
      <span class="legend-lbl">Daten</span>
      <p class="small muted">Alles bleibt nur auf diesem Gerät im Browser. Mach ab und zu ein Backup, besonders bevor du den Browserverlauf löschst.</p>
      <div class="row">
        <button type="button" class="btn sm" data-act="export">Backup herunterladen</button>
        <label class="btn sm" style="cursor:pointer">Backup laden<input type="file" accept="application/json,.json" data-act="import" class="sr-only"></label>
        <button type="button" class="btn sm danger" data-act="reset">Alles zurücksetzen</button>
      </div>
    </div>
    <div class="stack" style="gap:8px">
      <span class="legend-lbl">Selbst einrichten</span>
      <p class="small muted">Bereiche sind die Lebensbereiche im Rad, z. B. «Fussball» oder «Familie». Gewohnheiten und Ziele legst du direkt unter «Gewohnheiten» und «Ziele» an.</p>
      <div class="row">
        <button type="button" class="btn sm" data-act="areas">Bereiche bearbeiten</button>
        <button type="button" class="btn sm" data-act="blank">Leer anfangen</button>
      </div>
    </div>`;
  openDlg("Einstellungen", body, `<button type="submit" class="btn" value="cancel" formnovalidate>Abbrechen</button><button type="submit" class="btn primary" value="ok">Speichern</button>`, fd => {
    S.name = String(fd.get("name") || "").trim();
    S.motto = String(fd.get("motto") || "").trim();
    save(); render(); toast("Gespeichert");
  });
}

/* ---------- Toast ---------- */
function goalToast(h, k, delta) {
  const g = goalsFor(h).find(g => k >= (g.link.since || "") && k <= today() && (!g.deadline || k <= g.deadline));
  if (!g || !delta) return false;
  const v = goalValue(g);
  toast(delta > 0 && v >= g.target && v - 1 < g.target ? `Ziel erreicht: ${g.title}` : `${delta > 0 ? "+1" : "−1"} für «${g.title}»: ${fmt(v)} von ${fmt(g.target)}`);
  return true;
}
function toast(msg, undo) {
  const t = $("#toast");
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button" id="undoBtn">Rückgängig</button>` : ""}`;
  t.classList.add("show");
  if (undo) $("#undoBtn").onclick = () => { undo(); t.classList.remove("show"); };
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), undo ? 9000 : 2600);
}

/* ---------- Ereignisse ---------- */
document.addEventListener("click", e => {
  const nav = e.target.closest("[data-view]");
  if (nav) { view.day = today(); return go(nav.dataset.view); }
  const g = e.target.closest("[data-go]");
  if (g) return go(g.dataset.go);
  const b = e.target.closest("[data-act]");
  if (!b || b.tagName === "INPUT") return;
  const id = b.dataset.id, act = b.dataset.act;
  const k = view.name === "home" ? today() : view.day;
  const h = S.habits.find(x => x.id === id), gl = S.goals.find(x => x.id === id);
  switch (act) {
    case "h-toggle": { const was = doneOnDay(h, k), before = count(id, k); setCount(id, k, was ? 0 : (h.freq === "day" ? h.target : 1)); render(); goalToast(h, k, h.freq === "day" ? (was ? -1 : 1) : count(id, k) - before); break; }
    case "h-inc": setCount(id, k, count(id, k) + 1); render(); if (count(id, k) === h.target) { if (!goalToast(h, k, 1)) toast(`${h.name}: Tagesziel erreicht`); } break;
    case "h-dec": { const full = count(id, k) >= h.target; setCount(id, k, Math.max(0, count(id, k) - 1)); render(); if (full && h.freq === "day" && count(id, k) < h.target) goalToast(h, k, -1); break; }
    case "h-edit": habitDlg(h); break;
    case "h-new": habitDlg(); break;
    case "h-unarchive": h.archived = false; save(); render(); break;
    case "ideas": ideasDlg(); break;
    case "idea-add":
      S.habits.push({id:uid(), name:b.dataset.n, area:b.dataset.a, icon:b.dataset.i, freq:b.dataset.f, target:+b.dataset.t, created:today()});
      save(); render(); { const nx = b.nextElementSibling || b.previousElementSibling || b.closest("div").parentElement.querySelector(".idea:not([disabled])"); b.disabled = true; b.querySelector("svg:last-child").outerHTML = icon("check"); b.setAttribute("aria-label", `${b.dataset.n}: übernommen`); if (nx && nx !== b) nx.focus(); } toast(`«${b.dataset.n}» übernommen`); break;
    case "day-prev": view.day = addDays(view.day, -1); render(); break;
    case "day-next": view.day = addDays(view.day, 1); render(); break;
    case "day-today": view.day = today(); render(); break;
    case "t-del": {
      const i = S.tasks.findIndex(x => x.id === id); if (i < 0) break;
      const [gone] = S.tasks.splice(i, 1); save(); render();
      toast("Aufgabe gelöscht", () => { S.tasks.splice(i, 0, gone); save(); render(); }); break;
    }
    case "t-carry": {
      const n = S.tasks.filter(x => x.date < view.day && !x.done && x.date >= addDays(view.day, -14));
      n.forEach(x => x.date = view.day); save(); render(); toast(`${n.length} Aufgabe${n.length === 1 ? "" : "n"} verschoben`); break;
    }
    case "g-new": goalDlg(); break;
    case "g-edit": goalDlg(gl); break;
    case "g-inc": gl.current = Math.round(((Number(gl.current) || 0) + +b.dataset.step) * 100) / 100; save(); render(); if (goalValue(gl) >= gl.target && goalValue(gl) - +b.dataset.step < gl.target) toast(`Ziel erreicht: ${gl.title}`); break;
    case "g-dec": gl.current = Math.max(0, Math.round((gl.current - +b.dataset.step) * 100) / 100); save(); render(); break;
    case "m-prev": { const d = parse(view.month + "-01"); d.setMonth(d.getMonth() - 1); view.month = dkey(d).slice(0, 7); render(); break; }
    case "m-next": { const d = parse(view.month + "-01"); d.setMonth(d.getMonth() + 1); view.month = dkey(d).slice(0, 7); render(); break; }
    case "settings": settingsDlg(); break;
    case "welcome-off": S.welcome = false; save(); render(); main.querySelector("h1").focus(); break;
    case "go-day-today": view.day = today(); go("day"); break;
    case "dlg-close": closeDlg(); break;
    case "export": {
      const blob = new Blob([JSON.stringify(S, null, 1)], {type:"application/json"});
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `planer-backup-${today()}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast("Backup heruntergeladen"); break;
    }
    case "areas": closeDlg(); areasDlg(); break;
    case "area-add": {
      const id = "a" + uid(), list = $("#alist");
      list.insertAdjacentHTML("beforeend", areaRow({id, name:"", color: SWATCHES[list.children.length % SWATCHES.length]}));
      $("#an_" + id).focus(); break;
    }
    case "area-del": {
      const row = b.closest(".arow"), nm = row.querySelector("input[type=text]").value || "diesen Bereich";
      const n = S.habits.filter(h => h.area === row.dataset.aid).length + S.goals.filter(g => g.area === row.dataset.aid).length;
      if (n && !confirm(`«${nm}» entfernen? ${n} Gewohnheiten/Ziele kommen in den ersten Bereich der Liste (erst beim Speichern).`)) break;
      const nx = row.nextElementSibling || row.previousElementSibling; row.remove();
      (nx ? nx.querySelector("input[type=text]") : dlg.querySelector("[data-act=area-add]")).focus(); break;
    }
    case "blank":
      if (confirm("Leer anfangen? Alle Gewohnheiten, Ziele, Aufgaben und Haken werden gelöscht. Name, Motto und Bereiche bleiben. Mach vorher ein Backup, wenn du etwas behalten willst.")) {
        S.habits = []; S.goals = []; S.tasks = []; S.log = {}; S.welcome = true; save(); closeDlg(); go("home"); toast("Leer. Leg jetzt deine eigenen Gewohnheiten und Ziele an.");
      }
      break;
    case "reset":
      if (confirm("Wirklich alles löschen und mit den Standardwerten neu beginnen? Das lässt sich nicht rückgängig machen.")) { S = defaults(); save(); closeDlg(); go("home"); toast("Zurückgesetzt"); }
      break;
  }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset.act === "link-sel") { ["#sinceField", "#linkHelp"].forEach(q => { const f = $(q); if (f) f.hidden = !el.value; }); }
  if (el.dataset.act === "t-toggle") {
    const t = S.tasks.find(x => x.id === el.dataset.id); if (t) { t.done = el.checked; save(); render(); }
  }
  if (el.dataset.act === "import" && el.files[0]) {
    el.files[0].text().then(txt => {
      const d = JSON.parse(txt);
      if (!d || d.v !== 1 || !Array.isArray(d.habits) || !Array.isArray(d.goals) || !d.log || typeof d.log !== "object" || Array.isArray(d.log) || !d.habits.every(h => h && typeof h.id === "string" && typeof h.name === "string" && /^(day|week|month)$/.test(h.freq) && h.target > 0) || !d.goals.every(g => g && typeof g.id === "string" && typeof g.title === "string" && g.target > 0 && (g.current == null || Number.isFinite(g.current)) && (!g.deadline || typeof g.deadline === "string") && (!g.link || (typeof g.link.habit === "string" && (!g.link.since || typeof g.link.since === "string"))))
        || !Object.values(d.log).every(v => v && typeof v === "object" && !Array.isArray(v))
        || (d.areas && (!Array.isArray(d.areas) || !d.areas.every(a => a && typeof a.id === "string" && typeof a.name === "string" && /^#[0-9a-f]{6}$/i.test(a.color))))) throw new Error();
      if (!confirm("Backup laden? Die aktuellen Daten auf diesem Gerät werden ersetzt.")) return;
      d.tasks = Array.isArray(d.tasks) ? d.tasks : []; d.areas = Array.isArray(d.areas) && d.areas.length ? d.areas : AREAS.map(a => ({...a}));
      S = d; save(); closeDlg(); go("home"); toast("Backup geladen");
    }).catch(() => toast("Diese Datei ist kein gültiges Planer-Backup."));
    el.value = "";
  }
});
document.addEventListener("submit", e => {
  const f = e.target;
  if (f.dataset.form !== "task") return;
  e.preventDefault();
  const text = f.text.value.trim();
  if (!text) { toast("Schreib zuerst, was du vorhast."); f.text.focus(); return; }
  S.tasks.push({id:uid(), date:view.day, slot:f.dataset.slot, text, time:f.time.value || "", area:f.area.value || "", done:false});
  save(); render();
  const inp = main.querySelector(`#ti-${f.dataset.slot}`); if (inp) inp.focus();
});

/* ---------- Start ---------- */
const start = (location.hash || "").slice(1);
go(["home","habits","day","goals","review"].includes(start) ? start : "home", false);
// Tageswechsel: wenn die App über Mitternacht offen bleibt
let lastDay = today();
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && today() !== lastDay) {
    if (view.day === lastDay) view.day = today();
    lastDay = today(); render();
  }
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
