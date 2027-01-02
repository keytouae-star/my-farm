// My Farm: screens and routing. All data goes through store.js, all numbers through calc.js.
import * as store from "./store.js";
import * as calc from "./calc.js";

const app = document.getElementById("app");
const toastEl = document.getElementById("toast");
const tabbar = document.getElementById("tabbar");

export const ICONS = {
  egg: '<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="18" rx="9" ry="11" fill="#fdf6e6" stroke="#6b6553" stroke-width="1.6"/></svg>',
  candle: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 6l6 5M3 14h6M5 22l6-4" stroke="#e0a526" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="17" rx="8" ry="10" fill="#fff4cf" stroke="#6b6553" stroke-width="1.6"/><circle cx="20" cy="17" r="3" fill="#e9b949"/></svg>',
  fig: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 29c-6 0-10-5-10-11 0-5 4-9 10-9s10 4 10 9c0 6-4 11-10 11z" fill="#6b3f6e"/><path d="M16 9c0-3 2-5 5-5" stroke="#4a5d23" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  chick: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="18" r="9" fill="#f6d365"/><circle cx="13" cy="16" r="1.6" fill="#2a2a20"/><path d="M22 19l5 2-5 2z" fill="#a86a10"/><path d="M16 9c0-3 1-5 3-6" stroke="#a86a10" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  move: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="12" cy="18" r="7" fill="#f6d365"/><path d="M20 18h8M24 14l4 4-4 4" stroke="#4a5d23" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  feed: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 10h14l-1.5 18h-11z" fill="#c9a227" stroke="#6b6553" stroke-width="1.6"/><path d="M9 10c0-3 3-5 7-5s7 2 7 5" fill="none" stroke="#6b6553" stroke-width="1.6"/><path d="M13 17h6M13 21h6" stroke="#6b6553" stroke-width="1.4"/></svg>',
  scale: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="7" width="22" height="19" rx="4" fill="#e7ecd8" stroke="#4a5d23" stroke-width="1.6"/><circle cx="16" cy="15" r="4.5" fill="#fffdf8" stroke="#4a5d23" stroke-width="1.6"/><path d="M16 15l2.5-2" stroke="#a83a2a" stroke-width="1.6" stroke-linecap="round"/></svg>',
  coin: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="#f6d365" stroke="#a86a10" stroke-width="1.6"/><path d="M16 10v12M13 13h5a2.5 2.5 0 010 5h-4" stroke="#a86a10" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
  house: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16L16 6l11 10" fill="none" stroke="#4a5d23" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 15v11h16V15" fill="#e7ecd8" stroke="#4a5d23" stroke-width="1.6"/></svg>',
  cross: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="#fbe3de"/><path d="M12 12l8 8M20 12l-8 8" stroke="#a83a2a" stroke-width="2.4" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10v10h12V10" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

export function toast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toastEl.hidden = true; }, msg.length > 40 ? 7000 : 2600);
}
// Nov 28: an entry kept on the phone (weak signal) that the server later refuses: say so loudly.
window.addEventListener("farm-write-failed", (ev) => toast("⚠ An entry was NOT saved: " + (ev.detail || "server refused it") + ". Please enter it again."));

export function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function money(n) {
  return "AED " + (Number(n) || 0).toFixed(2);
}

export function today() {
  return store.localToday();
}

// PLAN §7: a phone notification when the owner opens the app and something is due.
// No push server (that needs a paid Firebase plan), so this only fires while the app is opened.
export async function notifyDue(list) {
  if (!list || !list.length) return;
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const key = "myfarm-notified-" + today();
  try {
    if (localStorage.getItem(key) === String(list.length)) return;
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification("My Farm", {
      body: list.slice(0, 3).map((r) => r.title).join(" · "),
      icon: "icon-192.png",
      tag: "myfarm-due",
    });
    localStorage.setItem(key, String(list.length));
  } catch (e) {}
}

export function dayMonthYear(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return Number(d) + " " + months[Number(m) - 1] + " " + y;
}

const views = {};

export function view(name, fn) {
  views[name] = fn;
}

function currentRoute() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [first, ...rest] = raw.split("/");
  const name = first === "w" ? "w/" + (rest.shift() || "add") : first || "home";
  return { name, args: rest };
}

// Two renders can overlap (e.g. login sets the hash AND calls render). Only the newest one
// may draw, otherwise the screen shows twice.
let renderSeq = 0;
export async function render() {
  const seq = ++renderSeq;
  const { name, args } = currentRoute();
  const fn = views[name] || views.home;
  app.innerHTML = "";
  let node;
  try {
    node = await fn(...args);
  } catch (err) {
    node = el('<div class="card"><h2>Something went wrong</h2><p class="hint" id="errMsg"></p></div>');
    node.querySelector("#errMsg").textContent = err.message;
  }
  if (seq !== renderSeq) return;
  app.innerHTML = "";
  if (node) app.append(node);
  markTabs(name);
  window.scrollTo(0, 0);
}

function markTabs(name) {
  if (tabbar.hidden) return;
  tabbar.querySelectorAll("a").forEach((a) => {
    if (a.getAttribute("href") === "#/" + name) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

// ---- login and start ----

let me = null;

view("login", async () => {
  const box = el('<div class="stack"></div>');
  box.append(el(`
    <div class="card">
      <h2>Welcome to My Farm</h2>
      <p class="hint">The farm ledger. Choose who is using this phone.</p>
    </div>`));
  if (store.isDemo()) {
    const card = el(`
      <div class="card">
        <h3>Demo mode</h3>
        <p class="hint">No online account yet, so everything stays on this device. Pick a login:</p>
        <button class="btn primary block" data-role="owner" type="button">Owner</button>
        <button class="btn block" data-role="worker" type="button">Worker</button>
      </div>`);
    card.querySelectorAll("[data-role]").forEach((b) => b.addEventListener("click", async () => {
      await doLogin({ role: b.dataset.role });
    }));
    box.append(card);
  } else {
    const card = el(`
      <form class="card stack">
        <h3>Log in</h3>
        <div class="field"><label for="loginEmail">Email</label>
          <input class="input" id="loginEmail" type="email" autocomplete="username" required></div>
        <div class="field"><label for="loginPassword">Password</label>
          <input class="input" id="loginPassword" type="password" autocomplete="current-password" required></div>
        <button class="btn primary block" type="submit">Log in</button>
        <p class="hint" id="loginMsg" aria-live="polite"></p>
      </form>`);
    card.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      try {
        await doLogin({ email: card.querySelector("#loginEmail").value.trim(), password: card.querySelector("#loginPassword").value });
      } catch (e) {
        card.querySelector("#loginMsg").textContent = e.message;
      }
    });
    box.append(card);
  }
  return box;
});

async function doLogin(opts) {
  try {
    me = await store.login(opts);
  } catch (e) {
    toast(e.message);
    return;
  }
  enter();
}

function enter() {
  document.getElementById("whoBtn").hidden = false;
  document.getElementById("whoBtn").textContent = me.role === "owner" ? "Owner" : "Worker";
  buildTabs();
  location.hash = me.role === "owner" ? "#/home" : "#/w/add";
  render();
}

function buildTabs() {
  const tabs = me.role === "owner"
    ? [["home", "Home", "home"], ["add", "Add", "plus"], ["entries", "Entries", "list"], ["settings", "Settings", "gear"]]
    : [["w/add", "Add entry", "plus"], ["w/today", "Today", "list"]];
  tabbar.innerHTML = tabs.map(([href, label, icon]) =>
    `<a href="#/${href}">${ICONS[icon]}<span>${label}</span></a>`).join("");
  tabbar.hidden = false;
}

document.getElementById("whoBtn").addEventListener("click", async () => {
  if (!confirm("Log out?")) return;
  await store.logout();
  me = null;
  tabbar.hidden = true;
  document.getElementById("whoBtn").hidden = true;
  location.hash = "#/login";
  render();
});

async function boot() {
  await store.initStore();
  document.getElementById("demoBand").hidden = !store.isDemo();
  me = await store.currentUser();
  booted = true;
  if (me) enter();
  else {
    // Not logged in: always the login page (a saved link to another page would only show an error).
    if (location.hash !== "#/login") location.hash = "#/login";
    render();
  }
}

// Until boot knows who is logged in, a hash change must not draw a page (it would say "Please log in first").
let booted = false;
window.addEventListener("hashchange", () => { if (booted) render(); });

// ---- entry types and their small forms ----

const GROUPS = [["A", "Group A"], ["B", "Group B"], ["C", "Group C"]];
const FEEDS = [["starter", "Starter"], ["grower", "Grower"], ["layer", "Layer"]];

// [value, label, from, to, section]
const MOVES = [
  ["starter-grower", "Baby chicks → Medium chickens", "starter", "grower", "chicks"],
  ["grower-grown", "Medium chickens → Grown chickens", "grower", "grown", "chicks"],
  ["young-flying", "Young pigeons → Flying pigeons", "youngPigeons", "flying", "pigeons"],
];
// Old move entries (From/To boxes) shown in the new form.
function legacyMove(e) {
  if (!e || e.type !== "moved" || e.move) return e;
  const m = MOVES.find((x) => x[2] === e.from && x[3] === e.to);
  if (!m) return e;
  const out = { ...e, move: m[0] };
  if (m[0] !== "grower-grown" && e.count == null) out.count = (Number(e.males) || 0) + (Number(e.females) || 0);
  return out;
}

export const FORMS = {
  eggs: { title: "Eggs collected", icon: "egg", section: "chickens", fields: [
    { k: "group", l: "Which group", t: "seg", opts: GROUPS, req: true },
    { k: "eggs", l: "How many eggs", t: "number", req: true },
    { k: "days", l: "Collected over how many days? (empty = today only)", t: "number" },
  ] },
  figs: { title: "Figs collected", icon: "fig", section: "figs", fields: [
    { k: "kg", l: "How many kg", t: "number", step: "0.1", req: true },
    { k: "quality", l: "Quality", t: "seg", opts: [["good", "Good"], ["ok", "OK"], ["poor", "Poor"]], req: true },
    { k: "thrown", l: "Kg thrown away", t: "number", step: "0.1" },
  ] },
  born: { title: "Born or hatched", icon: "chick", section: "chicks", fields: [
    { k: "kind", l: "What was born", t: "seg", opts: [["chicks", "Chick batch"], ["rabbits", "Rabbit litter"], ["pigeons", "Young pigeons"]], req: true },
    { k: "count", l: "How many", t: "number", req: true },
  ] },
  // Dec 3: one choice of 3 moves; only the boxes that fit are shown. Saved with from/to as before.
  moved: { title: "Moved to next stage", icon: "move", section: "chicks", fields: [
    { k: "move", l: "Which move", t: "seg", opts: MOVES.map((m) => [m[0], m[1]]), req: true },
    { k: "count", l: "How many", t: "number", req: true, show: { k: "move", in: ["starter-grower", "young-flying"] } },
    { k: "males", l: "How many roosters (male)", t: "number", show: { k: "move", in: ["grower-grown"] } },
    { k: "females", l: "How many hens (female)", t: "number", show: { k: "move", in: ["grower-grown"] } },
  ] },
  died: { title: "Died", icon: "cross", section: "", fields: [
    { k: "what", l: "Which animal", t: "select", opts: [["A", "Group A"], ["B", "Group B"], ["C", "Group C"], ["chicks", "Chicks"], ["pigeons", "Pigeons"], ["rabbits", "Rabbits"], ["tilapia", "Tilapia"]], req: true },
    { k: "count", l: "How many", t: "number", req: true },
  ] },
  weighed: { title: "Weighed birds", icon: "scale", section: "chickens", fields: [
    { k: "kind", l: "Which birds", t: "seg", opts: [["roosters", "Male"], ["hens", "Female"]], req: true },
    { k: "group", l: "Which group", t: "seg", opts: GROUPS, req: true },
    { k: "w1", l: "Bird 1 (kg)", t: "number", step: "0.01" },
    { k: "w2", l: "Bird 2 (kg)", t: "number", step: "0.01" },
    { k: "w3", l: "Bird 3 (kg)", t: "number", step: "0.01" },
    { k: "w4", l: "Bird 4 (kg)", t: "number", step: "0.01" },
  ] },
  bought: { title: "Bought", icon: "feed", section: "", fields: [
    { k: "what", l: "What did you buy", t: "select", req: true, opts: [["starter", "Starter feed"], ["grower", "Grower feed"], ["layer", "Layer feed"], ["roFilters", "RO filters"], ["roChemicals", "RO chemicals"], ["fertilizer", "Fertilizer"], ["spray", "Spray"], ["health", "Health"], ["other", "Other"]] },
    { k: "qty", l: "How many", t: "number", step: "0.1" },
    { k: "price", l: "Price paid", t: "number", step: "0.01", req: true },
  ] },
  openedFeed: { title: "Opened a feed bag", icon: "feed", section: "", fields: [
    { k: "feed", l: "Which feed", t: "seg", opts: FEEDS, req: true },
  ] },
  sold: { title: "Sold", icon: "coin", section: "", fields: [
    { k: "what", l: "What did you sell", t: "select", req: true, opts: [["rooster", "Chicken"], ["pigeon", "Pigeon"], ["rabbit", "Rabbit"], ["tilapia", "Tilapia"], ["eggs", "Eggs"], ["figs", "Figs"]] },
    { k: "count", l: "How many", t: "number", req: true },
    { k: "weightKg", l: "Weight in kg (all together, needed for chickens)", t: "number", step: "0.01" },
    { k: "price", l: "Price received (total for all)", t: "number", step: "0.01", req: true },
    { k: "buyer", l: "Buyer", t: "text" },
  ] },
  home: { title: "Taken for the house", icon: "house", section: "", fields: [
    { k: "what", l: "What", t: "select", req: true, opts: [["eggs", "Eggs"], ["figs", "Figs (kg)"], ["bird", "A chicken"], ["pigeon", "A pigeon"], ["fish", "Fish (kg)"], ["rabbit", "A rabbit"]] },
    { k: "count", l: "How many", t: "number", req: true },
  ] },
  salaryFromSales: { title: "Salary from sales", icon: "coin", section: "", fields: [
    { k: "amount", l: "How much kept", t: "number", step: "0.01", req: true },
  ] },
  // Dec 7: rent money is kept apart from farm sales and profit.
  rentMoney: { title: "Rent money received", icon: "coin", section: "rent", fields: [
    { k: "amount", l: "How much received", t: "number", step: "0.01", req: true },
    { k: "paidUpTo", l: "Rent paid up to which month", t: "month", req: true },
  ] },
  salaryFromRent: { title: "Salary from rent money", icon: "coin", section: "rent", fields: [
    { k: "amount", l: "How much taken", t: "number", step: "0.01", req: true },
  ] },
  // Nov 25: day 7 in the incubator — the worker shines a light through each egg.
  candled: { title: "Check eggs with a torch (candling)", icon: "candle", section: "incubators", fields: [
    { k: "group", l: "Eggs from which group", t: "seg", opts: GROUPS, req: true },
    { k: "clear", l: "How many bad eggs did you take out? (write 0 if none)", t: "number", req: true },
  ] },
};

const optLabel = (opts, v) => {
  const hit = (opts || []).find((o) => o[0] === v);
  return hit ? hit[1] : v;
};

export function entryTitle(e) {
  const f = FORMS[e.type];
  const name = f ? f.title : e.type;
  switch (e.type) {
    case "eggs": return name + ": " + e.eggs + " eggs, group " + e.group + (Number(e.days) > 1 ? ", over " + e.days + " days" : "");
    case "figs": return name + ": " + e.kg + " kg (" + optLabel(FORMS.figs.fields[1].opts, e.quality) + ")";
    case "born": return name + ": " + e.count + " " + optLabel(FORMS.born.fields[0].opts, e.kind).toLowerCase();
    case "moved": {
      const m = MOVES.find((x) => x[0] === e.move || (x[2] === e.from && x[3] === e.to));
      const what = m ? m[1] : (e.from + " → " + e.to);
      return name + ": " + what + (e.to === "grown" ? ", " + (e.males || 0) + " roosters, " + (e.females || 0) + " hens" : ", " + (Number(e.count) || (Number(e.males) || 0) + (Number(e.females) || 0)));
    }
    case "died": return name + ": " + e.count + " " + optLabel(FORMS.died.fields[0].opts, e.what);
    case "ringAdd": return "Bird ringed: " + e.colour + " " + e.number + " (" + (e.kind === "hens" ? "female" : "male") + ", group " + e.group + ")";
    case "ringOut": return "Bird removed from the ring list: " + e.colour + " " + e.number;
    case "weighed": if (e.ring) return "Weighed " + e.colour + " " + e.number + " (" + (e.kind === "hens" ? "female" : "male") + ", group " + e.group + "): " + e.w1 + " kg";
      return name + (e.kind === "hens" ? " (female" : " (male") + (e.group ? ", group " + e.group : "") + "): " + [e.w1, e.w2, e.w3, e.w4].filter((x) => x).join(", ") + " kg";
    case "jobDone": {
      if (e.kind) return "Marked done: " + (e.kind === "layer" ? "Change the young hens to layer feed" : "Change the chicks to grower feed");
      const st = calc.INCUBATOR_STEPS.find((x) => x[1] === Number(e.step));
      return "Marked done: " + (st ? st[0] : "job") + ", eggs set " + dayMonthYear(e.setDate);
    }
    case "candled": return name + ": group " + e.group + ", " + e.clear + " clear eggs" + (e.setDate ? ", eggs set " + dayMonthYear(e.setDate) : "");
    case "countFix": return "Count fixed: " + e.label + " " + e.was + " → " + e.count;
    case "feedCount": return name + ": " + optLabel(FEEDS, e.feed) + ", " + e.bags + " bags in store";
    case "bought": return name + ": " + optLabel(FORMS.bought.fields[0].opts, e.what) + (e.qty ? " x" + e.qty : "") + (e.price != null ? ", " + money(e.price) : "");
    case "openedFeed": return name + ": " + optLabel(FEEDS, e.feed);
    case "sold": return name + ": " + e.count + " " + optLabel(FORMS.sold.fields[0].opts, e.what) + (e.weightKg ? ", " + e.weightKg + " kg" : "") + (e.price != null ? ", " + money(e.price) : "") + (e.price && e.weightKg ? " (" + money(e.price / e.weightKg) + " per kg)" : "");
    case "home": return name + ": " + e.count + " " + optLabel(FORMS.home.fields[0].opts, e.what);
    case "salaryFromSales": return name + (e.amount != null ? ": " + money(e.amount) : "");
    case "bill": return name + ": " + optLabel(FORMS.bill.fields[0].opts, e.kind) + ", " + money(e.amount);
    case "salaryPaid": return name + ": " + money(e.amount) + (e.paidFrom === "rent" ? " from rent money" : "");
    case "rentMoney": return name + (e.amount != null ? ": " + money(e.amount) : "") + (e.paidUpTo ? ", up to " + dayMonthYear(e.paidUpTo + "-01").replace(/^\d+ /, "") : "");
    case "salaryFromRent": return name + (e.amount != null ? ": " + money(e.amount) : "");
    case "cashGiven": case "cashBack": case "cashCount": return name + (e.amount != null ? ": " + money(e.amount) : "");
    case "spentBefore": return name + ": " + optLabel(FORMS.spentBefore.fields[0].opts, e.section) + ", " + money(e.amount);
    case "oldSpend": return name + ": " + (e.what || "old equipment") + ", " + money(e.amount);
    case "health": return name + ": " + optLabel(FORMS.health.fields[0].opts, e.group) + ", " + e.what + (e.cost != null ? ", " + money(e.cost) : "");
    case "incubatorBatch": return name + ": " + e.eggs + " eggs from group " + e.group + (e.clear ? ", " + e.clear + " clear" : "");
    default: return name;
  }
}

// ---- add entry: picture tiles and the small forms ----

let editing = null;

const SECTION_FOR = {
  bought: (v) => (v === "starter" || v === "grower" ? "chicks" : v === "layer" ? "chickens" : v === "fertilizer" || v === "spray" ? "figs" : v === "roFilters" || v === "roChemicals" ? "figs" : "farm"),
  sold: (v) => ({ rooster: "chicks", eggs: "chickens", pigeon: "pigeons", rabbit: "rabbits", tilapia: "tilapia", figs: "figs" }[v] || "farm"),
  died: (v) => ({ A: "chickens", B: "chickens", C: "chickens", chicks: "chicks", pigeons: "pigeons", rabbits: "rabbits", tilapia: "tilapia" }[v] || "farm"),
  home: (v) => ({ eggs: "chickens", figs: "figs", bird: "chickens", pigeon: "pigeons", fish: "tilapia", rabbit: "rabbits" }[v] || "farm"),
  health: (v) => ({ A: "chickens", B: "chickens", C: "chickens", chicks: "chicks", pigeons: "pigeons", rabbits: "rabbits" }[v] || "farm"),
};

function tileList() {
  const types = me.role === "owner" ? Object.keys(FORMS) : store.WORKER_TYPES;
  return types.filter((t) => FORMS[t]);
}

async function addScreen(type) {
  if (type) return formScreen(type);
  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><h2>Add entry</h2><p class="hint">Tap a picture. ${me.role === "owner" ? "Everything is here." : "Choose what you want to record."}</p></div>`));
  const grid = el('<div class="tiles"></div>');
  for (const t of tileList()) {
    const f = FORMS[t];
    const b = el(`<button class="tile" type="button">${ICONS[f.icon]}<span>${f.title}</span></button>`);
    b.addEventListener("click", () => { editing = null; location.hash = (me.role === "owner" ? "#/add/" : "#/w/add/") + t; });
    grid.append(b);
  }
  box.append(grid);
  box.append(el(`<a class="btn block" href="${me.role === "owner" ? "#/ringed" : "#/w/ringed"}">Ringed birds: weigh each bird</a>`));
  return box;
}

// ---- ringed birds: one ring per bird, its weight every 2 weeks ----

// name, colour on screen
const RING_COLOURS = { red: "#d32f2f", blue: "#1e88e5", green: "#2e9e44", yellow: "#f2c200", purple: "#8e44ad", black: "#222", white: "#fff" };
const RING_GROUP_COLOUR = { A: "red", B: "blue", C: "green" };
let ringGroup = "A";

const ringName = (b) => b.colour[0].toUpperCase() + b.colour.slice(1) + " " + b.number;

async function ringScreen() {
  const owner = me.role === "owner";
  let birds = [];
  if (owner) {
    const data = await loadAll();
    birds = calc.ringBirds(data.entries);
    savePlanForWorker(data);
  } else {
    // The worker can't read old entries: the list comes from the plan, today's weights from his own entries.
    const plan = (await store.getSections())._plan || {};
    const mine = await store.listEntries().catch(() => []);
    birds = (plan.birds || []).map((b) => {
      const w = mine.find((e) => e.type === "weighed" && e.ring && calc.ringKey(e) === calc.ringKey(b)); // newest first
      return w ? { ...b, last: { date: w.date, kg: Number(w.w1) } } : b;
    });
  }

  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><div class="card-head"><a class="btn small quiet" href="${owner ? "#/home" : "#/w/add"}">${ICONS.back} Back</a></div>
    <h2>Ringed birds</h2><p class="hint">Every 2 weeks, in the morning, before feeding. Write the kg next to the bird, then tap Save weights.</p></div>`));

  const form = el('<form class="stack" novalidate></form>');
  const inputs = [];
  for (const [g, title] of GROUPS) {
    const list = birds.filter((b) => b.group === g);
    if (!list.length) continue;
    const card = el(`<div class="card stack"><h3>${title}</h3></div>`);
    if (owner) {
      const avg = ["roosters", "hens"].map((kind) => {
        const ch = list.filter((b) => b.kind === kind && b.change != null).map((b) => b.change);
        return ch.length ? (kind === "hens" ? "Females " : "Males ") + grams(ch.reduce((a, c) => a + c, 0) / ch.length) : "";
      }).filter(Boolean);
      if (avg.length) card.append(el(`<p class="hint">Average change since the weighing before: ${avg.join(" · ")}</p>`));
    }
    for (const b of list) {
      const row = el(`<div class="stack" style="gap:4px;border-top:1px solid #ddd;padding-top:8px">
        <div class="spread"><strong><span aria-hidden="true" style="display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid #555;margin-right:6px;background:${RING_COLOURS[b.colour] || "#999"}"></span>${ringName(b)} · ${b.kind === "hens" ? "♀ female" : "♂ male"}</strong><span data-badge></span></div>
        <span class="hint" data-last></span>
        <div class="row" style="align-items:center"><input class="input" type="number" inputmode="decimal" min="0" step="0.01" placeholder="kg now" aria-label="Weight of ${ringName(b)} in kg" style="flex:1"></div>
      </div>`);
      row.querySelector("[data-last]").textContent = !b.last ? "Not weighed yet"
        : "Last: " + b.last.kg + " kg on " + dayMonthYear(b.last.date)
          + (owner && b.change != null ? " · " + grams(b.change) + " since " + dayMonthYear(b.prev.date) : "");
      if (owner && b.change != null && b.change < 0.05) row.querySelector("[data-badge]").replaceWith(el(`<span class="badge ${b.change <= -0.05 ? "drop" : "watch"}">${b.change <= -0.05 ? "Lost weight" : "No gain"}</span>`));
      inputs.push([b, row.querySelector("input")]);
      if (owner) {
        const out = el('<button class="btn small quiet" type="button">Remove</button>');
        out.addEventListener("click", async () => {
          if (!confirm("Remove " + ringName(b) + " from the list?\nUse this when the bird is sold, has died or lost its ring.")) return;
          try {
            await store.addEntry({ type: "ringOut", section: "chickens", group: b.group, colour: b.colour, number: b.number, date: today(), note: "" });
            toast("Removed");
            render();
          } catch (e) { toast(e.message); }
        });
        row.querySelector(".row").append(out);
      }
      card.append(row);
    }
    form.append(card);
  }

  if (inputs.length) {
    const saveCard = el('<div class="card stack"><div class="field"><label for="ringDate">Date weighed</label><input class="input" id="ringDate" type="date"></div></div>');
    saveCard.querySelector("input").value = today();
    const msg = el('<p class="hint" aria-live="polite" style="color:#b00020;font-weight:600"></p>');
    const save = el('<button class="btn primary block" type="submit">Save weights</button>');
    saveCard.append(msg, save);
    form.append(saveCard);
    let warned = "";
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const date = saveCard.querySelector("#ringDate").value;
      const filled = inputs.map(([b, i]) => [b, Number(i.value), i]).filter(([, , i]) => i.value.trim() !== "");
      if (!date || date > today()) { msg.textContent = "Please choose a date, today or earlier."; return; }
      if (!filled.length) { msg.textContent = "Write the weight of at least one bird."; return; }
      const bad = filled.find(([, kg]) => !(kg > 0 && kg <= 10));
      if (bad) { msg.textContent = "NOT SAVED. Check the weight of " + ringName(bad[0]) + ": write it in kg, for example 1.25."; return; }
      const odd = filled.filter(([b, kg]) => b.last && Math.abs(kg - b.last.kg) > 0.7).map(([b, kg]) => ringName(b) + " " + b.last.kg + " → " + kg);
      const sig = date + JSON.stringify(filled.map(([b, kg]) => [calc.ringKey(b), kg]));
      if (odd.length && warned !== sig) {
        warned = sig;
        msg.textContent = "NOT SAVED YET. Big change: " + odd.join(", ") + " kg. If it is right, tap Save anyway.";
        save.textContent = "Save anyway";
        return;
      }
      save.disabled = true;
      save.textContent = "Saving…";
      try {
        for (const [b, kg, input] of filled) {
          await store.addEntry({ type: "weighed", section: "chickens", ring: true, colour: b.colour, number: b.number, group: b.group, kind: b.kind, w1: kg, date, note: "" });
          input.value = ""; // saved: a retry after a failure must not save it twice
        }
        toast("Saved ✓");
        render();
      } catch (e) {
        save.disabled = false;
        save.textContent = "Save weights";
        msg.textContent = "NOT ALL SAVED. The boxes still filled are not saved. " + e.message;
      }
    });
    box.append(form);
  } else {
    box.append(el(`<div class="card sunk"><p>${owner ? "No birds yet. Add each bird below, once, when you put its ring on." : "No ringed birds yet. The owner adds them."}</p></div>`));
  }

  if (owner) box.append(ringAddCard(birds));
  return box;
}

const grams = (kg) => (kg >= 0 ? "+" : "−") + Math.abs(Math.round(kg * 1000)) + " g";

function ringAddCard(birds) {
  const options = (rows, picked) => rows.map(([v, l]) => `<option value="${v}"${v === picked ? " selected" : ""}>${l}</option>`).join("");
  const card = el(`<form class="card stack" novalidate><h3>Add a bird</h3>
    <div class="field"><label for="ringG">Group</label><select class="input" id="ringG">${options(GROUPS, ringGroup)}</select></div>
    <div class="field"><label for="ringSex">Male or female</label><select class="input" id="ringSex"><option value="">Choose…</option><option value="roosters">Male</option><option value="hens">Female</option></select></div>
    <div class="field"><label for="ringC">Ring colour</label><select class="input" id="ringC">${options(Object.keys(RING_COLOURS).map((c) => [c, c[0].toUpperCase() + c.slice(1)]), RING_GROUP_COLOUR[ringGroup])}</select></div>
    <div class="field"><label for="ringN">Number on the ring</label><input class="input" id="ringN" type="number" inputmode="numeric" min="1" step="1"></div>
    <p class="hint" aria-live="polite"></p>
    <button class="btn primary block" type="submit">Add bird</button></form>`);
  const group = card.querySelector("#ringG"), colour = card.querySelector("#ringC"), msg = card.querySelector("p");
  group.addEventListener("change", () => { colour.value = RING_GROUP_COLOUR[group.value]; });
  card.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const kind = card.querySelector("#ringSex").value, number = Number(card.querySelector("#ringN").value);
    if (!kind) { msg.textContent = "Please choose male or female."; return; }
    if (!Number.isInteger(number) || number < 1) { msg.textContent = "Please write the number on the ring."; return; }
    const bird = { group: group.value, kind, colour: colour.value, number };
    const same = birds.find((b) => calc.ringKey(b) === calc.ringKey(bird));
    if (same) { msg.textContent = ringName(bird) + " is already on the list, in group " + same.group + "."; return; }
    const button = card.querySelector("button");
    button.disabled = true;
    try {
      ringGroup = bird.group;
      await store.addEntry({ type: "ringAdd", section: "chickens", ...bird, date: today(), note: "" });
      toast(ringName(bird) + " added");
      render();
    } catch (e) {
      button.disabled = false;
      msg.textContent = e.message;
    }
  });
  return card;
}

view("ringed", () => ringScreen());
view("w/ringed", () => ringScreen());

// Dec 3: "Put the eggs in the incubator" once the oldest saved egg is 6 days old or 40 eggs are saved.
// The owner's home view saves what it knows (plan.setEggs); the worker's own entries from today are added on top.
export function setEggsDue(se, rows, t, localSet = "") {
  if (!se || rows.some((e) => e.type === "incubatorBatch")) return "";
  const day = (e) => String(e.date).slice(0, 10);
  // A batch this phone saved after the owner last opened the app starts a fresh count.
  const lastSet = [se.lastSet || "", localSet || ""].sort().pop();
  const base = lastSet === (se.lastSet || "") ? se : { count: 0, firstEgg: "", ids: [] };
  const seen = new Set(base.ids || []);
  const extra = rows.filter((e) => e.type === "eggs" && day(e) > lastSet && !seen.has(e.id));
  const count = (base.count || 0) + extra.reduce((a, e) => a + (Number(e.eggs) || 0), 0);
  const first = [base.firstEgg, ...extra.map((e) => addDays(day(e), 1 - (Number(e.days) || 1)))].filter(Boolean).sort()[0];
  if (!count || !first) return "";
  const age = Math.round((Date.parse(t) - Date.parse(first)) / 86400000);
  if (age >= (se.days || 6)) return "Put the eggs in the incubator (oldest egg is " + age + " days old)";
  if (count >= (se.max || 40)) return "Put the eggs in the incubator (" + count + " eggs saved)";
  return "";
}

// Dec 31: a candling can't take out more eggs than that group has in that batch.
async function candleLimit(e, src) {
  if (e.type === "incubatorBatch") {
    return Number(e.clear) > Number(e.eggs) ? `You put in ${e.eggs} eggs, so ${e.clear} can't be bad.` : "";
  }
  if (e.type !== "candled") return "";
  let left = null, back = 0, set = e.setDate;
  try {
    if (me.role === "owner") {
      const all = await store.listEntries();
      left = calc.eggsLeftToCandle(all, src && src.id);
      // The form may not know which eggs yet: take the batch this candling would be counted on.
      set = set || calc.candleSetDate(all, e);
    } else {
      // The worker can't read old entries: the owner's app leaves him the numbers in the plan.
      left = ((await store.getSections())._plan || {}).left || null;
      if (src && src.setDate === e.setDate && src.group === e.group) back = Number(src.clear) || 0;
    }
  } catch (_) { return ""; /* offline: skip */ }
  if (!set || !left || !Object.keys(left).some((k) => k.startsWith(set + "|"))) return "";
  const max = (left[set + "|" + e.group] || 0) + back;
  if (Number(e.clear) <= max) return "";
  return `Group ${e.group} has only ${max} egg${max === 1 ? "" : "s"} from ${dayMonthYear(set)} in the incubator. You wrote ${e.clear}. Check the group.`;
}

// Nov 25: catch the common slips before they spoil the numbers. Simple English for the worker.
let warnedSig = null;
async function entryWarning(e) {
  const t = today();
  if (e.date > t) return "The date is in the future. Is it right?";
  if ((Date.parse(t) - Date.parse(e.date)) / 86400000 > 7) return "The date is more than a week ago. Is it right?";
  // Nov 29: the same entry saved again within a day (date and note ignored) — usually a repeat by mistake.
  if (!editing) {
    try {
      // Compare the fields both have (the worker's list has no money fields, so price is skipped there).
      // Sales and purchases: the same one is often saved again with another date. Daily entries
      // (eggs, a feed bag…) repeat every day, so for them the date must match too.
      const skip = ["sold", "bought"].includes(e.type) ? ["date", "note", "section", "type"] : ["note", "section", "type"];
      const same = (x) => { const ks = Object.keys(e).filter((k) => !skip.includes(k) && k in x); return ks.length > 0 && ks.every((k) => String(x[k]) === String(e[k])); };
      const mine = await Promise.race([store.listEntries(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 3000))]);
      const dup = mine.find((x) => x.type === e.type && x.at && Date.now() - Date.parse(x.at) < 86400000 && same(x));
      if (dup) return `You already saved this at ${timeOf(dup.at)}${dup.date !== e.date ? " (for " + dayMonthYear(dup.date) + ")" : ""}. Look in Today. Save it again only if it is a NEW one.`;
    } catch (_) { /* offline or slow: skip */ }
  }
  if (e.type === "incubatorBatch" && !editing) {
    try {
      const s = await Promise.race([store.getSections(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 3000))]);
      const inside = (((s._plan || {}).inNow) || {})[e.incubator || "128"];
      if (inside && inside.eggs && inside.hatch > e.date) {
        const room = (Number(e.incubator) || 128) - inside.eggs;
        if (Number(e.eggs) > room) return `The ${e.incubator} incubator still has ${inside.eggs} eggs in it. Only ${room} more fit.`;
        return `The ${e.incubator} incubator still has ${inside.eggs} eggs in it (they hatch ${dayMonthYear(inside.hatch)}). Did the owner say to add more now?`;
      }
    } catch (_) { /* offline: skip */ }
  }
  const n = Number(e.count) || 0;
  if (e.type === "eggs") {
    let hens = 0;
    try { const s = await Promise.race([store.getSections(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 3000))]); hens = Number((((s.chickens || {}).groups || {})[e.group] || {}).hens) || 0; } catch (_) { /* offline: skip */ }
    const d = Math.max(1, Number(e.days) || 1);
    if (hens && e.eggs > hens * d) return d === 1
      ? `Group ${e.group} has ${hens} hen${hens === 1 ? "" : "s"}. ${e.eggs} eggs in one day is too many. If you saved them up, fill in "over how many days".`
      : `Group ${e.group} has ${hens} hen${hens === 1 ? "" : "s"}. ${e.eggs} eggs in ${d} days is too many. Is it right?`;
  }
  if (e.type === "incubatorBatch" && Number(e.eggs) > Number(e.incubator)) return `The ${e.incubator} incubator holds ${e.incubator} eggs, not ${e.eggs}.`;
  if (e.type === "sold" && n) {
    const birdKg = e.what === "rooster" ? (Number(e.weightKg) || 0) / n : 0;
    if (birdKg > 6 || (birdKg > 0 && birdKg < 0.3)) return `That is ${calc.round2(birdKg)} kg for each chicken. Weight is the TOTAL for all ${n}. Is it right?`;
    const each = (Number(e.price) || 0) / n;
    const max = { rooster: 150, pigeon: 150, rabbit: 300, eggs: 5, figs: 100, tilapia: 100 }[e.what] || 500;
    if (each > max) return `That is ${money(each)} for each one. Price is the TOTAL for all ${n}. Is it right?`;
    if (each > 0 && each < 1 && e.what !== "eggs") return `That is ${money(each)} for each one. Is it right?`;
  }
  if (e.type === "bought" && Number(e.price) > 2000) return `${money(e.price)} is a lot. Is it right?`;
  if (e.type === "bill" && Number(e.amount) > 5000) return `${money(e.amount)} is a lot for one bill. Is it right?`;
  if (e.type === "died" && n > 20) return `${n} died? Is it right?`;
  return "";
}

function formScreen(type) {
  warnedSig = null;
  const f = FORMS[type];
  if (!f) return el('<div class="card"><p>Unknown entry type.</p></div>');
  const src = editing && editing.type === type ? editing : null;
  const box = el('<div class="stack"></div>');
  const head = el(`
    <div class="card">
      <div class="card-head">
        <button class="btn small quiet" id="backBtn" type="button">${ICONS.back} Back</button>
      </div>
      <h2>${src ? "Fix: " : ""}${f.title}</h2>
    </div>`);
  head.querySelector("#backBtn").addEventListener("click", () => {
    editing = null;
    location.hash = me.role === "owner" ? "#/add" : "#/w/add";
  });
  box.append(head);
  // Dec 12: the farmer did not understand "candling", so say the job in simple steps.
  if (type === "candled") box.append(el(`<div class="card sunk"><ol>
    <li>In a dark place, hold a torch against each egg.</li>
    <li>Good egg: mostly dark, with air space at the wide end.</li>
    <li>Bad egg: clear, yellow, cloudy or watery inside. Take it out. Not sure? Leave it in.</li>
    <li>Be quick and gentle, so the eggs stay warm.</li>
    <li>Then fill in below, once for each group.</li></ol></div>`));

  const form = el('<form class="card stack" novalidate></form>');
  const fields = f.fields.filter((fd) => !fd.owner || me.role === "owner");
  const srcV = legacyMove(src);
  // Fields with show: {k, in} appear only when that choice is picked.
  const applyShow = () => form.querySelectorAll("[data-show-k]").forEach((w) => {
    const v = (form.querySelector("#f_" + w.dataset.showK) || {}).dataset?.value || "";
    w.hidden = !w.dataset.showIn.split(",").includes(v);
  });
  for (const fd of fields) {
    const wrap = el('<div class="field"></div>');
    if (fd.show) { wrap.dataset.showK = fd.show.k; wrap.dataset.showIn = fd.show.in.join(","); }
    const id = "f_" + fd.k;
    wrap.append(el(`<label for="${id}">${fd.l}</label>`));
    if (fd.t === "seg") {
      const seg = el('<div class="seg" role="group"></div>');
      seg.id = id;
      seg.dataset.value = srcV && srcV[fd.k] != null ? srcV[fd.k] : "";
      for (const [v, l] of fd.opts) {
        const b = el(`<button type="button" data-v="${v}">${l}</button>`);
        if (String(seg.dataset.value) === String(v)) b.setAttribute("aria-pressed", "true");
        b.addEventListener("click", () => {
          seg.dataset.value = v;
          seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === v)));
          applyShow();
        });
        seg.append(b);
      }
      wrap.append(seg);
    } else if (fd.t === "select") {
      const sel = el(`<select class="input" id="${id}"></select>`);
      sel.append(el('<option value="">Choose…</option>'));
      for (const [v, l] of fd.opts) {
        const o = el(`<option value="${v}">${l}</option>`);
        if (src && src[fd.k] === v) o.selected = true;
        sel.append(o);
      }
      wrap.append(sel);
    } else {
      const inp = el(`<input class="input" id="${id}" type="${fd.t}" ${fd.step ? `step="${fd.step}"` : ""} ${fd.t === "number" ? 'inputmode="decimal" min="0"' : ""}>`);
      if (srcV && srcV[fd.k] != null) inp.value = srcV[fd.k];
      wrap.append(inp);
    }
    form.append(wrap);
  }
  applyShow();
  // Dec 12: candling says which eggs. Asked only when two batches could be meant.
  let jobs = [], jobPick = (src && src.setDate) || "", drawJobs = () => {}, jobsReady = null;
  const jobWrap = el('<div class="field"><label>Which eggs?</label><div class="seg" role="group"></div></div>');
  const groupNow = () => (form.querySelector("#f_group") || {}).dataset?.value || "";
  if (type === "candled") {
    jobWrap.hidden = true;
    form.append(jobWrap);
    jobsReady = Promise.race([store.getSections(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 3000))])
      .then((s) => { jobs = ((s._plan || {}).candle) || []; }).catch(() => {});
  }
  const dateWrap = el('<div class="field"><label for="f_date">Date</label></div>');
  const dateInp = el('<input class="input" id="f_date" type="date">');
  dateInp.value = src ? src.date : today();
  dateWrap.append(dateInp);
  form.append(dateWrap);
  if (type === "candled") {
    drawJobs = () => {
      const opts = calc.candleChoices(jobs, groupNow(), dateInp.value);
      const seg = jobWrap.querySelector(".seg");
      seg.innerHTML = "";
      jobWrap.hidden = opts.length < 2;
      for (const j of opts) {
        const b = el(`<button type="button">Set ${dayMonthYear(j.setDate)}</button>`);
        b.setAttribute("aria-pressed", String(jobPick === j.setDate));
        b.addEventListener("click", (ev) => { ev.stopPropagation(); jobPick = j.setDate; drawJobs(); });
        seg.append(b);
      }
    };
    form.querySelector("#f_group").addEventListener("click", () => jobsReady.then(drawJobs));
    dateInp.addEventListener("change", () => jobsReady.then(drawJobs));
    jobsReady.then(drawJobs);
  }
  const noteWrap = el('<div class="field"><label for="f_note">Note (optional)</label></div>');
  const noteInp = el('<input class="input" id="f_note" type="text" maxlength="120">');
  if (src && src.note) noteInp.value = src.note;
  noteWrap.append(noteInp);
  form.append(noteWrap);

  const msg = el('<p class="hint" aria-live="polite"></p>');
  const save = el(`<button class="btn primary block" type="submit">${src ? "Save the fix" : "Save"}</button>`);
  // Nov 28: warnings were small grey text under the button, so the worker thought Save did nothing.
  // Now they sit ABOVE the button in a red box and scroll into view.
  const showMsg = (text) => {
    msg.textContent = text;
    msg.style.cssText = "color:#b00020;background:#fdecec;border:2px solid #d11;border-radius:10px;padding:10px 12px;font-weight:600;font-size:1.05em";
    msg.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  if (type === "sold") {
    const perKg = el('<p class="hint" data-perkg></p>');
    const show = () => {
      const kg = Number((form.querySelector("#f_weightKg") || {}).value);
      const price = Number((form.querySelector("#f_price") || {}).value);
      perKg.textContent = kg > 0 && price > 0 ? "That is " + money(price / kg) + " per kg" : "";
    };
    form.addEventListener("input", show);
    show();
    form.append(perKg);
  }
  form.append(msg, save);

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    msg.textContent = ""; msg.style.cssText = "";
    const data = {};
    for (const fd of fields) {
      const box = form.querySelector("#f_" + fd.k);
      if (box && box.closest(".field") && box.closest(".field").hidden) continue;
      if (fd.t === "seg") {
        const v = box.dataset.value;
        if (!v) return showMsg("Please choose " + fd.l.toLowerCase());
        data[fd.k] = v;
      } else {
        const raw = form.querySelector("#f_" + fd.k).value.trim();
        if (!raw) {
          if (fd.req) return showMsg("Please fill in " + fd.l.toLowerCase());
          continue;
        }
        data[fd.k] = fd.t === "number" ? Number(raw) : raw;
      }
    }
    if (!dateInp.value) return showMsg("Please choose a date");
    if (type === "sold" && data.what === "rooster" && !(data.weightKg > 0)) return showMsg("Please fill in the weight in kg");
    if (type === "moved") {
      const m = MOVES.find((x) => x[0] === data.move);
      if (m) { data.from = m[2]; data.to = m[3]; }
      if (data.move === "grower-grown" && !(data.males || data.females)) return showMsg("Please fill in how many roosters or hens");
    }
    if (type === "candled") {
      await jobsReady;
      drawJobs();
      const opts = calc.candleChoices(jobs, data.group, dateInp.value);
      const job = opts.length === 1 ? opts[0] : opts.find((j) => j.setDate === jobPick);
      if (opts.length > 1 && !job) return showMsg("Please choose which eggs");
      if (job) { data.setDate = job.setDate; data.step = job.step; }
    }
    const entry = { type, ...data, date: dateInp.value, note: noteInp.value.trim() };
    const key = f.fields[0] && SECTION_FOR[type] ? f.fields[0].k : null;
    entry.section = type === "spentBefore" ? data.section : f.section || (key ? SECTION_FOR[type](data[key]) : "farm");
    if (type === "moved") { const m = MOVES.find((x) => x[0] === data.move); if (m) entry.section = m[4]; }
    // Dec 31: impossible numbers are refused, not just questioned.
    const stop = await candleLimit(entry, src);
    if (stop) return showMsg("⚠ NOT SAVED. " + stop);
    // Likely typo? Say so once; a second tap on "Save anyway" saves it as it is.
    const warn = await entryWarning(entry);
    const sig = JSON.stringify(entry);
    if (warn && warnedSig !== sig) {
      warnedSig = sig;
      showMsg("⚠ NOT SAVED YET. " + warn + " If it is right, tap Save anyway.");
      save.textContent = "Save anyway";
      return;
    }
    warnedSig = null;
    try {
      save.disabled = true;
      save.textContent = "Saving…";
      let res = null;
      if (src) await store.updateEntry(src.id, entry);
      else res = await store.addEntry(entry);
      if (type === "candled" && entry.setDate) try {
        const seen = JSON.parse(localStorage.getItem("myfarm-candled") || "[]");
        for (const step of entry.step === 14 ? [7, 14] : [entry.step]) seen.push(entry.setDate + "|" + step + "|" + entry.group);
        localStorage.setItem("myfarm-candled", JSON.stringify(seen.slice(-60)));
      } catch (_) {}
      if (type === "incubatorBatch") try { localStorage.setItem("myfarm-lastSet", String(entry.date || today()).slice(0, 10)); } catch (_) {}
      editing = null;
      toast(src ? "Fixed" : res && res.queued ? "Saved on this phone. It is sent when the signal is back." : "Saved ✓");
      location.hash = me.role === "owner" ? "#/entries" : "#/w/today";
    } catch (e) {
      save.disabled = false;
      save.textContent = src ? "Save the fix" : "Save";
      showMsg("⚠ NOT SAVED. " + e.message);
    }
  });

  box.append(form);
  return box;
}

view("add", (type) => addScreen(type));
view("w/add", (type) => addScreen(type));

// ---- "Done" ticks (stop turning, hatch, feed change) ----

// The farmer can't read old entries, so his phone remembers a tick until the owner's app has counted it.
function readTicks() { try { return JSON.parse(localStorage.getItem("myfarm-ticks") || "[]"); } catch (_) { return []; } }
function writeTicks(list) { try { localStorage.setItem("myfarm-ticks", JSON.stringify(list.slice(-40))); } catch (_) {} }

function doneButton(job, title) {
  const b = el('<button class="btn small" type="button">Done</button>');
  b.addEventListener("click", async () => {
    if (!confirm("Was this really done?\n" + title)) return;
    b.disabled = true;
    const entry = job.kind ? { type: "jobDone", section: "chicks", kind: job.kind, jobDate: job.jobDate || job.date }
      : { type: "jobDone", section: "incubators", setDate: job.setDate, step: job.step };
    try {
      const row = await store.addEntry(entry);
      if (me.role !== "owner") writeTicks([...readTicks(), { id: row.id, key: calc.jobKey(entry) }]);
      toast("Marked done ✓");
      render();
    } catch (err) { b.disabled = false; toast(err.message); }
  });
  return b;
}

// ---- worker: my entries today ----

function timeOf(iso) {
  const d = new Date(iso);
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function entryCard(e, opts = {}) {
  const card = el(`
    <div class="card">
      <div class="spread"><h3></h3><span class="hint"></span></div>
      <p class="hint" data-note></p>
      <div class="row" data-actions></div>
    </div>`);
  card.querySelector("h3").textContent = entryTitle(e);
  card.querySelector(".spread .hint").textContent = (e.date && e.date !== today() ? "for " + dayMonthYear(e.date) + " · " : "") + timeOf(e.at);
  const note = card.querySelector("[data-note]");
  if (e.note) note.textContent = e.note;
  else note.remove();
  const actions = card.querySelector("[data-actions]");
  if (opts.canChange) {
    const edit = el('<button class="btn small" type="button">Fix</button>');
    edit.addEventListener("click", () => {
      editing = e;
      location.hash = (me.role === "owner" ? "#/add/" : "#/w/add/") + e.type;
    });
    const del = el('<button class="btn small danger" type="button">Delete</button>');
    del.addEventListener("click", async () => {
      if (!confirm("Delete this entry?")) return;
      try {
        await store.deleteEntry(e.id);
        if (e.type === "jobDone") writeTicks(readTicks().filter((x) => x.id !== e.id));
        toast("Deleted");
        render();
      } catch (err) {
        toast(err.message);
      }
    });
    if (FORMS[e.type]) actions.append(edit);
    actions.append(del);
  } else {
    actions.remove();
  }
  return card;
}

view("w/today", async () => {
  // Nov 28: if the list can't load (no signal, or the database refuses), say so simply instead of
  // "Something went wrong" — the worker took that to mean his entry was lost.
  let rows = [], listErr = null;
  try { rows = await store.listEntries(); } catch (e) { listErr = e; }
  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><h2>My entries today</h2><p class="hint">${dayMonthYear(today())}. If it is here, it is saved.</p></div>`));
  if (listErr) box.append(el('<div class="card"><p><strong>The list can\'t be shown right now.</strong> What you saved is kept: do NOT enter it again. Tell the owner if this stays.</p></div>'));

  // Nov 25: still to do today — eggs per group, weigh-in day, candling day.
  try {
    const secs = await store.getSections();
    const plan = secs._plan || {};
    const t = today();
    const todo = [];
    const groups = Object.entries(((secs.chickens || {}).groups) || {}).filter(([, g]) => Number(g.hens) > 0).map(([k]) => k).sort();
    for (const g of groups) if (!rows.some((e) => e.type === "eggs" && e.group === g && e.date === t)) todo.push(["#/w/add/eggs", "Eggs: group " + g]);
    if (plan.roosterWeighDue && t >= plan.roosterWeighDue && !rows.some((e) => e.type === "weighed" && e.kind !== "hens")) todo.push((plan.birds || []).length ? ["#/w/ringed", "Weigh the ringed birds"] : ["#/w/add/weighed", "Weigh the 4 young roosters"]);
    if (plan.hensWeighDue && t >= plan.hensWeighDue && !rows.some((e) => e.type === "weighed" && e.kind === "hens")) todo.push(["#/w/add/weighed", "Weigh 3 or 4 hens"]);
    // Dec 12: stays until recorded, for each batch and group.
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem("myfarm-candled") || "[]"); } catch (_) {}
    const bySet = {}; // one line per batch date, even if day 7 and day 14 are both open
    for (const j of plan.candle || []) {
      if (!j || !j.setDate || j.done || t < j.date) continue;
      const left = j.groups.filter((g) => !seen.includes(j.setDate + "|" + j.step + "|" + g)
        && !rows.some((e) => e.type === "candled" && e.group === g && e.setDate === j.setDate && Number(e.step) >= j.step));
      if (left.length) bySet[j.setDate] = [...new Set([...(bySet[j.setDate] || []), ...left])].sort();
    }
    for (const [setDate, left] of Object.entries(bySet)) todo.push(["#/w/add/candled", "Check the eggs with a torch: put in on " + dayMonthYear(setDate) + ", group " + left.join(", ")]);
    let localSet = "";
    try { localSet = localStorage.getItem("myfarm-lastSet") || ""; } catch (_) {}
    const se = setEggsDue(plan.setEggs, rows, t, localSet);
    if (se) todo.push(["#/w/add/incubatorBatch", se]);
    // Dec 12: feed changes and the last incubator steps.
    const jobs = calc.farmerJobs(plan, t);
    // Once the owner's app has counted a tick (plan.ticks), the plan itself is the truth again.
    const ticks = readTicks().filter((x) => !(plan.ticks || []).includes(x.id));
    writeTicks(ticks);
    const ticked = (j) => ticks.some((x) => x.key === calc.jobKey(j)) || rows.some((e) => e.type === "jobDone" && calc.jobKey(e) === calc.jobKey(j));
    for (const j of jobs.now) {
      if (ticked(j) || (j.feed && rows.some((e) => e.type === "moved"))) continue;
      todo.push([j.feed ? "#/w/add/moved" : "", j.title, j]);
    }
    const card = el('<div class="card stack"><h3>Still to do today</h3></div>');
    if (!todo.length) card.append(el('<p>✓ All done for today. Thank you!</p>'));
    for (const [href, label, job] of todo) {
      const a = el(href ? `<a class="btn block todo" href="${href}"></a>` : '<p></p>');
      a.textContent = "○ " + label;
      if (job) {
        const row = el('<div class="spread"></div>');
        row.append(a, doneButton(job, label));
        card.append(row);
      } else card.append(a);
    }
    box.append(card);
    const dated = (title, list) => {
      if (!list.length) return;
      const c = el(`<div class="card stack"><h3>${title}</h3></div>`);
      for (const j of list) c.append(el(`<div class="spread"><span>${j.title}</span><span class="hint">${dayMonthYear(j.date)}</span></div>`));
      box.append(c);
    };
    dated("Coming soon", jobs.soon);
    dated("Feed changes", jobs.feed);
  } catch (_) { /* offline before the first load: skip the list */ }

  if (!rows.length) {
    box.append(el('<div class="card sunk"><p>Nothing yet today.</p></div>'));
  } else {
    for (const e of rows) box.append(entryCard(e, { canChange: Date.now() - new Date(e.at).getTime() < store.EDIT_WINDOW_MS }));
  }
  box.append(el('<a class="btn block" href="#/w/ringed">Ringed birds: weigh each bird</a>'));
  const add = el('<button class="btn primary block" type="button">Add another entry</button>');
  add.addEventListener("click", () => { editing = null; location.hash = "#/w/add"; });
  box.append(add);
  return box;
});

// ---- owner: shared data helpers ----

// "bird" is a whole chicken (priced per bird); fish and figs are entered in kg.
const HOME_PRICE_KEY = { eggs: "egg", figs: "figKg", bird: "chicken", pigeon: "pigeon", fish: "tilapiaKg", rabbit: "rabbit" };

async function loadAll() {
  const [settings, baseSections, entries] = await Promise.all([store.getSettings(), store.getSections(), store.listEntries()]);
  // Counts shown and used everywhere are live: the setup counts plus what was recorded since.
  const sections = calc.liveCounts({ sections: baseSections, entries, sinceMs: settings.countsAtMs });
  // Eggs in the incubators now = batches set in the last 21 days (they hatch on day 21).
  // Only when such a batch exists; otherwise the setup number stays.
  const t = Date.parse(today() + "T00:00:00Z");
  const active = entries.filter((e) => e.type === "incubatorBatch" && (t - Date.parse(e.date + "T00:00:00Z")) / 86400000 <= 21);
  if (active.length && sections.incubators) {
    const inc = (size) => active.filter((e) => String(e.incubator || "128") === size).reduce((a, e) => a + eggsInside(e, entries), 0);
    sections.incubators.running = inc("128");
    if (inc("400")) sections.incubators.running400 = inc("400");
  }
  return { settings, sections, baseSections, entries };
}

function homePrices(settings) {
  const sp = settings.shopPrices || {};
  const out = {};
  // A price the owner never saved (e.g. "One chicken", added Nov 25) falls back to the default.
  const def = store.DEFAULT_SETTINGS.shopPrices || {};
  for (const [k, key] of Object.entries(HOME_PRICE_KEY)) out[k] = Number(sp[key] ?? def[key]) || 0;
  return out;
}

// Every section shown in totals, plus "Farm general" for shared costs not split to an animal
// (the labour % left over, "other" electricity). It is never saved to the sections doc.
function sectionIds(data) {
  return Object.keys(data.sections).filter((id) => id !== "ducks" && id !== "farm" && !id.startsWith("_")).concat("farm");
}
function sectionName(data, id) {
  return (data.sections[id] && data.sections[id].name) || (id === "farm" ? "Farm general" : id);
}

function allocatedEntries(data) {
  return calc.allocateShared({ entries: data.entries, settings: data.settings, counts: data.sections, now: new Date() });
}

function allStats(data, allocated = allocatedEntries(data)) {
  const prices = homePrices(data.settings);
  return sectionIds(data)
    .map((id) => calc.sectionStats({ entries: allocated, section: id, shopPrices: prices, counts: data.sections[id] }));
}

function thisMonth(entries) {
  const m = today().slice(0, 7);
  return entries.filter((e) => (e.date || "").startsWith(m));
}

function badgeEl(badge) {
  if (!badge) return el('<span class="badge watch" style="visibility:hidden">—</span>');
  return el(`<span class="badge ${badge}">${badge[0].toUpperCase() + badge.slice(1)}</span>`);
}

// Eggs still in the incubator: the ones set, less the clear ones taken out at candling.
function eggsInside(batch, entries) {
  return Math.max(0, (Number(batch.eggs) || 0) - calc.batchStats({ batch, entries }).clear);
}

// ---- owner screen 1: home ----

view("home", async () => {
  const data = await loadAll();
  if (!data.settings.wizardDone) {
    location.hash = "#/setup";
    return el('<div class="card"><p class="hint">Setting up…</p></div>');
  }
  const allocated = allocatedEntries(data);
  const stats = allStats(data, allocated);
  const month = thisMonth(allocated);
  const prices = homePrices(data.settings);
  const monthStats = stats.map((s) => calc.sectionStats({ entries: month, section: s.section, shopPrices: prices, counts: data.sections[s.section] }));
  const startBehind = data.entries.filter((e) => e.type === "spentBefore").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const profitToDate = stats.reduce((a, s) => a + s.cash, 0);
  const benefit = stats.reduce((a, s) => a + s.benefit, 0);
  const monthCash = monthStats.reduce((a, s) => a + s.cash, 0);
  const steps = calc.goalSteps({ monthCash, profitToDate, startBehind, totalBenefit: benefit });

  const box = el('<div class="stack"></div>');
  if (data.settings.exampleLoaded) {
    box.append(el('<div class="card sunk"><span class="badge example">EXAMPLE</span> <span class="hint">Made-up numbers for a look around. Settings → Load example data replaces them.</span></div>'));
  }
  const goal = el(`
    <div class="card">
      <div class="card-head"><h2>Your goal</h2></div>
      <p class="hint">Tick one at a time. The app tells you when you reach each one.</p>
      <div class="stack" data-steps></div>
    </div>`);
  for (const s of steps) {
    goal.querySelector("[data-steps]").append(el(
      `<div class="spread"><span>${s.done ? "✓" : "○"} ${s.n}. ${s.label}</span><span class="hint">${s.done ? "reached" : "not yet"}</span></div>`
    ));
  }
  box.append(goal);

  const rent = calc.rentStats({ entries: data.entries, today: today() });
  const rentCard = el('<div class="card stack"><h3>Rent money</h3></div>');
  for (const [l, v] of [["Received", rent.received], ["Paid to the worker from it", rent.paidToWorker], ["Left", rent.left]]) {
    rentCard.append(el(`<div class="spread"><span>${l}</span><span class="${l === "Left" ? "big-num" : ""}">${money(v)}</span></div>`));
  }
  if (rent.late > 0) rentCard.append(el(`<p><span class="badge drop">Late</span> ${money(rent.late)} not received yet</p>`));
  rentCard.append(el(`<p class="hint">Next: ${money(rent.nextAmount)} due ${dayMonthYear(rent.nextDue)}. Not counted in farm profit.</p>`));
  rentCard.append(el('<a class="btn block" href="#/add/rentMoney">Add rent received</a>'));
  box.append(rentCard);

  const cash = calc.workerCash({ entries: data.entries, ownerUid: me.uid });
  const cashCard = el('<div class="card stack"><h3>Cash with worker</h3></div>');
  const cashLines = [[cash.countedOn ? "Counted " + dayMonthYear(cash.countedOn) : "", cash.start], ["His sales", cash.sales], ["You gave him", cash.given], ["He bought", -cash.bought], ["Salary he kept", -cash.kept], ["He gave back", -cash.back]];
  for (const [l, v] of cashLines) if (l && (v || l.startsWith("Counted"))) cashCard.append(el(`<div class="spread"><span class="hint">${l}</span><span>${money(v)}</span></div>`));
  cashCard.append(el(`<div class="spread"><span>Should have now</span><span class="big-num">${money(cash.left)}</span></div>`));
  if (!cash.countedOn) cashCard.append(el('<p class="hint">Not checked yet. Ask him what he has and tap "Count his cash".</p>'));
  for (const [t, l] of [["cashCount", "Count his cash"], ["cashGiven", "I gave him money"], ["cashBack", "He gave me money"]]) cashCard.append(el(`<a class="btn block" href="#/add/${t}">${l}</a>`));
  box.append(cashCard);

  // Backup card: always shows when the last Excel copy was made; red after 7 days or never.
  const days = daysSinceBackup(data.settings);
  const late = days === null || days >= 7;
  const backup = el(`<div class="card ${late ? "" : "sunk"}"><div class="spread"><span>${late ? '<span class="badge drop">Backup</span> ' : ""}<span data-b></span></span></div></div>`);
  backup.querySelector("[data-b]").textContent = days === null ? "No Excel backup saved yet" : "Last Excel backup: " + (days === 0 ? "today" : days === 1 ? "yesterday" : days + " days ago");
  if (late) {
    const btn = el('<button class="btn primary block" type="button">Save a backup now</button>');
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try { await downloadExcel(); toast("Backup saved. Put the file in Google Drive."); render(); }
      catch (e) { toast(e.message); btn.disabled = false; }
    });
    backup.append(el('<p class="hint">Once a week: tap Share backup, then Drive. Or save it and put the file in Google Drive.</p>'), shareButton(() => render()), btn);
  }
  box.append(backup);

  // Feed in store (after a "Counted feed bags" entry).
  const stockRows = feedStockRows(data);
  if (stockRows.length) {
    const fc = el('<div class="card stack"><h3>Feed in store</h3></div>');
    for (const r of stockRows) {
      fc.append(el(`<div class="spread"><span>${FEED_NAME[r.feed]}: <strong>${r.bags} bag${r.bags === 1 ? "" : "s"}</strong></span><span class="hint">${r.days != null ? "about " + r.days + " days · buy by " + dayMonthYear(r.buyBy) : "days shown after 2 bags opened"}</span></div>`));
    }
    box.append(fc);
  }

  // The worker's phone cannot read past entries, so the owner's app leaves him the dates he needs.
  savePlanForWorker(data);

  // To do: what is still missing for the numbers to be right. Each line opens the place to fix it.
  const todo = [];
  const recent = (pred) => data.entries.some((e) => pred(e) && (Date.now() - new Date((e.date || "") + "T00:00:00").getTime()) < 31 * 86400000);
  const SPENT = [["chickens", "Chickens"], ["incubators", "Incubators"], ["pigeons", "Pigeons"], ["rabbits", "Rabbits"], ["tilapia", "Fish pond"], ["figs", "Figs"]];
  const noSpent = SPENT.filter(([id]) => !data.entries.some((e) => e.type === "spentBefore" && e.section === id)).map(([, l]) => l);
  if (noSpent.length) todo.push(["#/setup", "Start-up costs not entered: " + noSpent.join(", ") + " (type 0 if nothing)"]);
  const pg = data.sections.pigeons || {};
  if ((pg.males || pg.females || pg.young) && !pg.flying) todo.push(["#/setup", "How many flying pigeons? Needed for the December sale price"]);
  if ((data.settings.shopPrices || {}).chicken == null) todo.push(["#/settings", "Set the shop price of one chicken"]);
  if (!data.entries.some((e) => e.type === "feedCount")) todo.push(["#/add/feedCount", "Count the full feed bags in the store (once; then the app follows them)"]);
  if ((data.settings.feedWeights || {}).layer == null) todo.push(["#/settings", "Check how many kg are in your feed bags (Settings → Feed bag weights)"]);
  if (!recent((e) => e.type === "bill" && e.kind === "electricity")) todo.push(["#/add/bill", "No electricity bill in the last month"]);
  if (!recent((e) => e.type === "bought" && e.what === "layer")) todo.push(["#/add/bought", "No layer feed bought in the last month"]);
  if (todo.length) {
    const card = el('<div class="card stack"><h3>To do</h3><p class="hint">Until these are done, the costs look lower than they are.</p></div>');
    for (const [href, label] of todo) {
      const a = el(`<a class="btn block todo" href="${href}"></a>`);
      a.textContent = "○ " + label;
      card.append(a);
    }
    box.append(card);
  }

  const due =calc.reminders({ entries: data.entries, settings: data.settings });
  const alerts = calc.salesBelowMinimum({ entries: data.entries, stats });
  const feedAlerts = feedRates(data).filter((r) => r.ready && r.verdict && r.verdict !== "ok");
  const stock = feedStockRows(data);
  const lowStock = stock.filter((r) => r.days != null && r.days <= 7);
  const sellGroups = calc.weighByGroup({ entries: data.entries, kind: "roosters" })
    .filter((r) => calc.sellAdvice({ trend: r.trend, feedCost2w: growerCost2w(data), kgPrice: calc.chickenKgPrice(data.entries) }).verdict === "sell");
  const sell = { verdict: sellGroups.length ? "sell" : null };
  if (alerts.length || due.length || feedAlerts.length || lowStock.length || sell.verdict === "sell") {
    const card = el('<div class="card"><div class="card-head"><h3>Alerts</h3></div><div class="stack" data-alerts></div></div>');
    for (const r of lowStock) {
      card.querySelector("[data-alerts]").append(el(`<p><span class="badge drop">Buy feed</span> ${FEED_NAME[r.feed]}: ${r.bags} bag${r.bags === 1 ? "" : "s"} left, about ${r.days} days. Buy by ${dayMonthYear(r.buyBy)}.</p>`));
    }
    if (sell.verdict === "sell") {
      card.querySelector("[data-alerts]").append(el('<p><span class="badge drop">Sell</span> The young roosters' + sellGroups.map((r) => r.group).filter(Boolean).map((g) => " in group " + g).join(",") + ' now add less than their feed is worth. <a href="#/section/chicks">see why</a></p>'));
    }
    for (const r of feedAlerts) {
      card.querySelector("[data-alerts]").append(el(
        `<p><span class="badge watch">Feed</span> ${FEED_NAME[r.feed]} feed: ${r.perBird} g a bird a day, usual ${r.low}–${r.high} g <a href="#/section/${r.feed === "layer" ? "chickens" : "chicks"}">see why</a></p>`
      ));
    }
    for (const r of due) {
      const line = el(`<p><span class="badge ${r.due ? "drop" : "watch"}">${r.due ? "Due" : "Soon"}</span> ${r.title} <span class="hint">${r.detail}</span></p>`);
      if ((r.step || r.feedKind) && r.due) {
        line.append(" ", doneButton(r.feedKind ? { kind: r.feedKind, jobDate: r.jobDate } : r, r.title + "\n" + r.detail));
      }
      card.querySelector("[data-alerts]").append(line);
    }
    for (const a of alerts.slice(0, 6)) {
      card.querySelector("[data-alerts]").append(el(
        `<p><span class="badge drop">Below minimum</span> ${a.entry.count} ${a.kind === "rooster" ? "chicken" : a.entry.what} at ${money(a.each)} ${a.byKg ? "per kg" : "each"}, minimum ${money(a.minimum)} (${dayMonthYear(a.entry.date)})</p>`
      ));
    }
    box.append(card);
  }
  notifyDue(due);

  for (const s of stats) {
    const m = monthStats.find((x) => x.section === s.section);
    const card = el(`
      <a class="card" href="${s.section === "farm" ? "#/summary" : "#/section/" + s.section}" style="text-decoration:none;color:inherit">
        <div class="card-head"><h3></h3><span data-badge></span></div>
        <div class="spread"><span class="hint">Cash this month</span><span class="big-num" data-cash></span></div>
        <p class="hint" data-sub></p>
      </a>`);
    card.querySelector("h3").textContent = sectionName(data, s.section);
    card.querySelector("[data-badge]").replaceWith(badgeEl(s.badge));
    card.querySelector("[data-cash]").textContent = money(m ? m.cash : 0);
    card.querySelector("[data-sub]").textContent = s.entries
      ? "Home value this month " + money(m ? m.home : 0) + " · based on " + s.weeks + " weeks of entries"
      : s.costs ? "Only its share of salary and bills so far" : "No entries yet";
    box.append(card);
  }

  const more = el('<div class="card stack"><h3>More</h3></div>');
  for (const [href, label] of [["#/ringed", "Ringed birds: weight of each bird"], ["#/incubators", "Incubators and batches"], ["#/ducks", "Ducks planning"], ["#/summary", "Monthly summary"], ["#/salary", "Salary"]]) {
    more.append(el(`<a class="btn block" href="${href}">${label}</a>`));
  }
  box.append(more);
  return box;
});


// ---- feed per bird (Nov 25) ----

const FEED_NAME = { starter: "Starter", grower: "Grower", layer: "Layer" };
function bagKg(settings, feed) {
  const v = ((settings.feedWeights || {})[feed]) ?? (store.DEFAULT_SETTINGS.feedWeights || {})[feed];
  return Number(v) || 0;
}
function feedRates(data) {
  return ["layer", "grower", "starter"].map((feed) => ({ feed, ...calc.feedRate({ entries: data.entries, feed, bagKg: bagKg(data.settings, feed), heads: calc.feedHeads(feed, data.sections) }) }));
}
const FEED_ADVICE = {
  ok: "Good: inside the usual range.",
  low: "Less than usual. If the birds lose weight or lay fewer eggs, give about 10% more. Also check the bag weight in Settings.",
  high: "More than usual. First look for spilled feed, rats or wild birds; if there are none, give about 10% less.",
};
function feedCard(data, feeds) {
  const card = el('<div class="card stack"><h3>Feed per bird</h3></div>');
  const rows = feedRates(data).filter((x) => feeds.includes(x.feed) && (x.heads || x.feed === "layer"));
  if (!rows.length) return document.createDocumentFragment();
  for (const r of rows) {
    const name = FEED_NAME[r.feed] + " feed";
    if (!r.ready) {
      card.append(el(`<p class="hint">${name}: tap "Opened a feed bag" each time a new bag is opened. After 2 bags the app shows how much each bird eats.</p>`));
      continue;
    }
    const row = el(`<div class="spread"><span>${name}: <strong>${r.perBird} g</strong> a bird a day</span></div>`);
    if (r.verdict) row.append(el(`<span class="badge ${r.verdict === "ok" ? "keep" : "watch"}">${r.verdict === "ok" ? "OK" : r.verdict === "low" ? "Low" : "High"}</span>`));
    card.append(row, el(`<p class="hint">A ${bagKg(data.settings, r.feed)} kg bag lasts ${r.daysPerBag} days for about ${Math.round(r.heads)} ${r.feed === "layer" ? "chicken-sized birds (3 pigeons eat like 1 chicken)" : "birds"}. Usual: ${r.low}–${r.high} g. ${r.verdict ? FEED_ADVICE[r.verdict] : ""}</p>`));
  }
  card.append(el('<p class="hint">Change feed by about 10% at a time, then wait 2 weeks: weigh a few birds and watch the eggs.</p>'));
  return card;
}

// ---- feed in store, sell now, hens (Nov 25) ----

const SET_EGGS = { days: 6, count: 40 };
function addDays(iso, n) { return new Date(Date.parse(iso + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10); }

// One line per feed that was counted: bags left, about how long, and the day to buy by.
// Dates the worker's "Still to do today" needs, kept in the sections doc (he may read it, not settings).
function savePlanForWorker(data) {
  const last = (pred) => data.entries.filter(pred).map((e) => String(e.date).slice(0, 10)).sort().pop();
  const rw = last((e) => e.type === "weighed" && e.kind !== "hens");
  const hw = last((e) => e.type === "weighed" && e.kind === "hens");
  const t = today();
  // Dec 3: candling days 7 and 14 for every batch still inside, until they are recorded.
  const active = data.entries.filter((e) => e.type === "incubatorBatch" && addDays(String(e.date).slice(0, 10), 21) >= t);
  const candle = calc.candleJobs(data.entries, t);
  const inNow = {};
  for (const e of active) {
    const k = e.incubator || "128";
    inNow[k] = inNow[k] || { eggs: 0, hatch: "" };
    inNow[k].eggs += eggsInside(e, data.entries);
    const h = addDays(String(e.date).slice(0, 10), 21);
    if (!inNow[k].hatch || h > inNow[k].hatch) inNow[k].hatch = h;
  }
  // Dec 3: eggs saved since the last batch, so the worker is told to set them by day 6 (or at 40 eggs).
  const lastSet = last((e) => e.type === "incubatorBatch") || "";
  const saved = data.entries.filter((e) => e.type === "eggs" && String(e.date).slice(0, 10) > lastSet);
  const firstEgg = saved.map((e) => addDays(String(e.date).slice(0, 10), 1 - (Number(e.days) || 1))).sort()[0] || "";
  const setEggs = { lastSet, firstEgg, count: saved.reduce((a, e) => a + (Number(e.eggs) || 0), 0),
    ids: saved.filter((e) => String(e.date).slice(0, 10) >= addDays(t, -2)).map((e) => e.id), days: SET_EGGS.days, max: SET_EGGS.count };
  // Stop turning and hatch are ticked by the owner; the farmer only sees them.
  const setDays = [...new Set(data.entries.filter((e) => e.type === "incubatorBatch").map((e) => String(e.date).slice(0, 10)))].sort();
  const steps = setDays.flatMap((d) => calc.incubatorSteps(data.entries, d).filter((s) => (s.day === 18 || s.day === 21) && !s.done)
    .map((s) => ({ date: s.date, title: s.label + ": eggs set " + dayMonthYear(d), setDate: d, day: s.day })));
  const feed = calc.feedChanges(data.entries, data.settings);
  const left = calc.eggsLeftToCandle(data.entries);
  const birds = calc.ringBirds(data.entries).map(({ colour, number, group, kind, last }) => ({ colour, number, group, kind, last }));
  const plan = { birds, left, roosterWeighDue: rw ? addDays(rw, 14) : "", hensWeighDue: hw ? addDays(hw, 30) : "", candle, setEggs, inNow, steps, feed,
    ticks: data.entries.filter((e) => e.type === "jobDone").sort((a, b) => String(a.at).localeCompare(String(b.at))).map((e) => e.id).slice(-40) };
  if (JSON.stringify(plan) === JSON.stringify((data.baseSections || {})._plan || null)) return;
  store.saveSections({ _plan: plan }).catch(() => {});
}

function feedStockRows(data) {
  const rates = Object.fromEntries(feedRates(data).map((r) => [r.feed, r]));
  return ["layer", "grower", "starter"].map((feed) => {
    const st = calc.feedStock({ entries: data.entries, feed });
    if (!st.counted) return null;
    const r = rates[feed];
    const days = r && r.ready ? Math.floor(st.bags * r.daysPerBag) : null;
    return { feed, bags: st.bags, days, buyBy: days != null ? addDays(today(), Math.max(0, days - 3)) : null };
  }).filter(Boolean);
}

// Grower feed cost for one bird over 2 weeks: grams a day (measured, or 85 g) × 14 × price per kg.
function growerCost2w(data) {
  const r = feedRates(data).find((x) => x.feed === "grower");
  const g = r && r.ready && r.perBird ? r.perBird : 85;
  const buy = data.entries.filter((e) => e.type === "bought" && e.what === "grower" && Number(e.price) > 0).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  if (!buy) return 0;
  const perKg = Number(buy.price) / ((Number(buy.qty) || 1) * (bagKg(data.settings, "grower") || 50));
  return (g * 14 / 1000) * perKg;
}

function sellCard(data) {
  const card = el('<div class="card stack"><h3>Sell now or keep growing?</h3></div>');
  const groups = calc.weighByGroup({ entries: data.entries, kind: "roosters" });
  if (!groups.length) {
    card.append(el('<p class="hint">Weigh 4 young roosters of each group every 2 weeks (Add entry → Weighed birds). After 2 weigh-ins the app tells you when to sell.</p>'));
    return card;
  }
  const feedCost2w = growerCost2w(data);
  const kgPrice = calc.chickenKgPrice(data.entries);
  for (const { group, trend } of groups) {
    const adv = calc.sellAdvice({ trend, feedCost2w, kgPrice });
    card.append(el(`<p>${group ? "Group " + group + " · " : ""}${dayMonthYear(trend.last.date)}: <strong>${trend.last.avg} kg</strong> on average (${trend.last.n} birds)</p>`));
    if (!adv.verdict) {
      card.append(el('<p class="hint">One more weigh-in, at least a week later, and the app can compare.</p>'));
      continue;
    }
    const g = Math.round(adv.gain14 * 1000);
    const row = el(`<div class="spread"><span>Growing ${g >= 0 ? "+" : ""}${g} g in 2 weeks</span></div>`);
    row.append(el(`<span class="badge ${adv.verdict === "sell" ? "drop" : "keep"}">${adv.verdict === "sell" ? "Sell now" : "Keep growing"}</span>`));
    card.append(row, el(`<p class="hint">${adv.verdict === "sell"
      ? "The weight they add in 2 weeks is now worth less than the feed."
      : "Still growing well: 2 more weeks add real size."}${adv.feedCost2w ? " 2 more weeks of grower feed cost about " + money(adv.feedCost2w) + " a bird." : ""}</p>`));
  }
  return card;
}

function hensCard(data) {
  const card = el('<div class="card stack"><h3>Hens\' weight</h3></div>');
  const groups = calc.weighByGroup({ entries: data.entries, kind: "hens" });
  if (!groups.length) {
    card.append(el('<p class="hint">Once a month, weigh 3–4 hens of each group (Add entry → Weighed birds → Female). Most mixed hens are 1.6–2.0 kg.</p>'));
    return card;
  }
  for (const { group, trend } of groups) {
    const adv = calc.hensAdvice(trend);
    const change = trend.gain14 != null ? ` · ${trend.gain14 >= 0 ? "+" : ""}${Math.round(trend.gain14 * 1000)} g per 2 weeks` : "";
    const row = el(`<div class="spread"><span>${group ? "Group " + group + " · " : ""}${dayMonthYear(trend.last.date)}: <strong>${trend.last.avg} kg</strong>${change}</span></div>`);
    row.append(el(`<span class="badge ${adv.verdict === "ok" ? "keep" : "watch"}">${adv.verdict === "ok" ? "OK" : adv.verdict === "light" ? "Light" : "Losing"}</span>`));
    card.append(row, el(`<p class="hint">${adv.verdict === "ok" ? "Good weight. Keep the same feed." : "Give about 10% more layer feed for 2 weeks, check the water, then weigh again."}</p>`));
  }
  return card;
}

// ---- owner screen 2: one section ----

function countLines(id, sec) {
  if (!sec) return [];
  if (id === "chickens") return Object.entries(sec.groups || {}).map(([g, v]) => {
    const r = v.roosters || 0, h = v.hens || 0;
    return "Group " + g + ": " + r + " rooster" + (r === 1 ? "" : "s") + ", " + h + " hen" + (h === 1 ? "" : "s");
  });
  if (id === "chicks") return ["Baby chicks: " + (sec.starter || 0), "Medium chickens: " + (sec.grower || 0), "Grown roosters: " + (sec.males || 0), "Grown hens: " + (sec.females || 0)];
  if (id === "pigeons") return ["Males: " + (sec.males || 0), "Females: " + (sec.females || 0), "Young: " + (sec.young || 0), "Flying: " + (sec.flying || 0)];
  if (id === "rabbits") return ["Males: " + (sec.males || 0), "Females: " + (sec.females || 0), "Young: " + (sec.young || 0)];
  if (id === "tilapia") return ["Ponds: " + (sec.ponds || 0)];
  if (id === "figs") return ["Trees: " + (sec.trees || 0)];
  if (id === "incubators") return ["128 incubator: " + (sec.running || 0) + " eggs in it now", "400 incubator: " + (sec.running400 ? sec.running400 + " eggs in it now" : "not in use (on hold)")];
  return [];
}

// Dec 31: fix one number without redoing the whole setup. Saved as an entry, so it shows who,
// when and the old number, and deleting it undoes the fix.
const FIXABLE = {
  chickens: ["A", "B", "C"].flatMap((g) => [[g, "roosters", "Group " + g + " roosters"], [g, "hens", "Group " + g + " hens"]]),
  chicks: [["", "starter", "Baby chicks"], ["", "grower", "Medium chickens"], ["", "males", "Grown roosters"], ["", "females", "Grown hens"]],
  pigeons: [["", "males", "Male pigeons"], ["", "females", "Female pigeons"], ["", "young", "Young pigeons"], ["", "flying", "Flying pigeons"]],
  rabbits: [["", "males", "Male rabbits"], ["", "females", "Female rabbits"], ["", "young", "Young rabbits"]],
  tilapia: [["", "ponds", "Fish ponds"]],
  figs: [["", "trees", "Fig trees"]],
};

function fixCountBox(id, sec) {
  const wrap = el('<div class="stack"></div>');
  const open = el('<button class="btn block" type="button">Fix count</button>');
  const form = el(`<form class="stack" novalidate hidden>
    <div class="field"><label for="fixWhich">Which number is wrong?</label><select class="input" id="fixWhich"></select></div>
    <div class="field"><label for="fixNew">How many are there really?</label><input class="input" id="fixNew" type="number" inputmode="numeric" min="0" step="1"></div>
    <p class="hint" aria-live="polite"></p>
    <button class="btn primary block" type="submit">Save count</button>
  </form>`);
  const which = form.querySelector("#fixWhich"), input = form.querySelector("#fixNew"), msg = form.querySelector("p");
  const now = ([g, key]) => Number((g ? ((sec.groups || {})[g] || {}) : sec)[key]) || 0;
  FIXABLE[id].forEach((row, i) => which.append(el(`<option value="${i}">${row[2]} (now ${now(row)})</option>`)));
  open.addEventListener("click", () => { form.hidden = !form.hidden; });
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const row = FIXABLE[id][Number(which.value)];
    const raw = input.value.trim(), count = Number(raw);
    if (!raw || !Number.isInteger(count) || count < 0) { msg.textContent = "Write a whole number, 0 or more."; return; }
    if (count === now(row)) { msg.textContent = "That is already the number."; return; }
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      await store.addEntry({ type: "countFix", section: id, group: row[0], key: row[1], label: row[2], was: now(row), count, date: today(), note: "" });
      toast("Count fixed");
      render();
    } catch (e) {
      button.disabled = false;
      msg.textContent = e.message;
    }
  });
  wrap.append(open, form);
  return wrap;
}

view("section", async (id) => {
  const data = await loadAll();
  const sec = data.sections[id] || (id === "farm" ? { name: "Farm general" } : undefined);
  if (!sec) return el('<div class="card"><h2>No such section</h2></div>');
  const prices = homePrices(data.settings);
  const allocated = allocatedEntries(data);
  const s = calc.sectionStats({ entries: allocated, section: id, shopPrices: prices, counts: sec });
  const month = calc.sectionStats({ entries: thisMonth(allocated), section: id, shopPrices: prices, counts: sec });
  const margin = id === "figs" ? data.settings.margins.figs : data.settings.margins.liveAnimals;
  const suggested = calc.suggestedPrice({ cost: s.costPerUnit, marginPct: margin });
  const lpKey = id === "pigeons" ? "pigeon" : "rooster";
  const lp = (data.settings.localPrices || {})[lpKey] || { low: 0, high: 0 };
  // Chickens are sold by weight: show cost and prices per kg once a weight is known.
  const birdKg = id === "chicks" && s.costByKind.rooster ? calc.chickenKg(data.entries) : 0;
  const kgCost = birdKg ? calc.round2(s.costByKind.rooster / birdKg) : 0;
  const unitCost = kgCost || s.costPerUnit;
  const check = (kgCost || s.mainKind === lpKey) && unitCost && (lp.high || lp.low) && (lpKey === "pigeon" || kgCost) ? calc.localPriceCheck({ cost: unitCost, low: lp.low, high: lp.high }) : null;
  const KIND_LABEL = { eggs: "egg", figs: "kg", rooster: "rooster", pigeon: "pigeon", rabbit: "rabbit", tilapia: "fish", bird: "bird" };
  const kindLabel = KIND_LABEL[s.mainKind] || s.mainKind;

  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><div class="card-head"><a class="btn small quiet" href="#/home">${ICONS.back} Home</a></div><h2>${sec.name || id} ${data.settings.exampleLoaded ? '<span class="badge example">EXAMPLE</span>' : ""}</h2></div>`));

  const nums = el('<div class="card stack"></div>');
  const line = (label, value, cls = "") => nums.append(el(`<div class="spread"><span class="hint">${label}</span><span class="${cls}">${value}</span></div>`));
  nums.append(el("<h3>This month</h3>"));
  line("Cash profit", money(month.cash), "big-num");
  line("Home value", money(month.home));
  line("Total benefit", money(month.benefit));
  nums.append(el("<h3>Per unit</h3>"));
  if (kgCost) {
    line("Don't sell below", money(kgCost) + " per kg");
    line("Suggested price", money(calc.suggestedPrice({ cost: kgCost, marginPct: margin })) + " per kg");
    line("One chicken weighs about", birdKg + " kg");
  } else if (s.mainKind === "eggs") {
    line("Cost per egg (for home use and incubator eggs)", s.costPerUnit ? money(s.costPerUnit) : "no eggs yet");
  } else {
    line("Don't sell below", s.costPerUnit ? money(s.costPerUnit) + " per " + kindLabel : "no units yet");
    line("Suggested price", s.costPerUnit ? money(suggested) : "—");
  }
  if (check) {
    const rowEl = el('<div class="spread"><span class="hint">Local price ' + lp.low + "–" + lp.high + "</span></div>");
    rowEl.append(el(`<span class="badge ${check === "green" ? "keep" : check === "amber" ? "watch" : "drop"}">${check}</span>`));
    nums.append(rowEl, el(`<p class="hint">${calc.PRICE_ADVICE[check]}</p>`));
  }
  line("Based on", s.weeks + " weeks of entries");
  nums.append(el("<h3>All time</h3>"));
  line("Cash profit", money(s.cash));
  line("Home value kept apart", money(s.home));
  line("Units produced", String(s.units));
  box.append(nums);

  const counts = countLines(id, sec);
  if (counts.length) {
    const card = el('<div class="card stack"><h3>Counts</h3></div>');
    for (const c of counts) card.append(el(`<p class="hint">${c}</p>`));
    if (FIXABLE[id]) card.append(fixCountBox(id, sec));
    box.append(card);
  }

  const feeds = { chickens: ["layer"], pigeons: ["layer"], chicks: ["starter", "grower"] }[id] || [];
  if (feeds.length) box.append(feedCard(data, feeds));
  if (id === "chicks") box.append(sellCard(data));
  if (id === "chickens") box.append(hensCard(data));
  if (id === "incubators") box.append(el('<a class="btn block todo" href="#/incubators">Candling and hatch dates, batches →</a>'));

  const recent = data.entries.filter((e) => (e.section || "farm") === id).slice(0, 8);
  const list = el('<div class="card stack"><h3>Recent entries</h3></div>');
  if (!recent.length) list.append(el('<p class="hint">Nothing yet.</p>'));
  for (const e of recent) list.append(el(`<p class="hint">${dayMonthYear(e.date)} · ${entryTitle(e)}</p>`));
  box.append(list);

  if (id === "chickens") {
    const log = calc.eggLog({ entries: data.entries, counts: sec });
    const card = el('<div class="card stack"><h3>Egg log per group</h3></div>');
    for (const r of log) {
      const row = el(`<div class="spread"><span>Group ${r.group}</span><span class="hint">${r.perDay} eggs a day · ${r.perHen} per hen a day</span></div>`);
      if (r.perHen > 1) row.append(el('<span class="badge watch">check entries</span>'));
      card.append(row);
    }
    box.append(card);
  }
  if (id === "pigeons") {
    const ps = calc.pigeonStats({ entries: allocated, counts: sec });
    const card = el('<div class="card stack"><h3>Pigeons this year</h3></div>');
    card.append(el(`<p class="hint">Costs so far: ${money(ps.costs)}</p>`));
    card.append(el(`<p class="hint">Sales this year: ${money(ps.sales)}</p>`));
    card.append(el(`<p class="hint">Floor price per flying pigeon (last 12 months): ${ps.floorPrice ? money(ps.floorPrice) : "add the flying count in Settings → Correct the animal counts"}</p>`));
    box.append(card);
  }
  return box;
});

// ---- owner screen 4: entries list ----

view("entries", async () => {
  const data = await loadAll();
  const box = el('<div class="stack"></div>');
  box.append(el('<div class="card"><h2>Entries</h2><p class="hint">Everything that was entered, newest first. Tap Fix to change one.</p></div>'));

  const filters = el(`
    <form class="card stack">
      <div class="row">
        <div class="field" style="flex:1"><label for="fFrom">From</label><input class="input" id="fFrom" type="date"></div>
        <div class="field" style="flex:1"><label for="fTo">To</label><input class="input" id="fTo" type="date"></div>
      </div>
      <div class="field"><label for="fSec">Section</label><select class="input" id="fSec"></select></div>
      <div class="field"><label for="fWho">Who entered it</label><select class="input" id="fWho"></select></div>
      <button class="btn block" type="submit">Show</button>
    </form>`);
  const secSel = filters.querySelector("#fSec");
  secSel.append(el('<option value="">All sections</option>'));
  for (const [id, s] of Object.entries(data.sections)) secSel.append(el(`<option value="${id}">${s.name || id}</option>`));
  secSel.append(el('<option value="farm">Farm general</option>'));
  const whoSel = filters.querySelector("#fWho");
  whoSel.append(el('<option value="">Anyone</option>'));
  for (const name of [...new Set(data.entries.map((e) => e.byName))]) whoSel.append(el(`<option value="${name}">${name}</option>`));

  const results = el('<div class="stack"></div>');
  const show = () => {
    const from = filters.querySelector("#fFrom").value;
    const to = filters.querySelector("#fTo").value;
    const sec = secSel.value;
    const who = whoSel.value;
    const rows = data.entries.filter((e) =>
      (!from || e.date >= from) && (!to || e.date <= to) &&
      (!sec || (e.section || "farm") === sec) && (!who || e.byName === who));
    results.innerHTML = "";
    if (!rows.length) results.append(el('<div class="card sunk"><p>No entries for that filter.</p></div>'));
    for (const e of rows.slice(0, 200)) {
      const card = entryCard(e, { canChange: true });
      card.querySelector(".spread .hint").textContent = dayMonthYear(e.date) + " · " + timeOf(e.at) + " · " + e.byName
        + (store.OWNER_TYPES.includes(e.type) ? " · " + ((data.sections[e.section] && data.sections[e.section].name) || e.section || "farm") : "");
      results.append(card);
    }
  };
  filters.addEventListener("submit", (ev) => { ev.preventDefault(); show(); });
  box.append(filters, results);
  show();
  return box;
});

// ---- owner screen 7: salary ----

view("salary", async () => {
  const data = await loadAll();
  const month = thisMonth(data.entries);
  const due = Number(data.settings.salary) || 0;
  const paid = month.filter((e) => e.type === "salaryPaid").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const fromSales = month.filter((e) => e.type === "salaryFromSales").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const fromRent = month.filter((e) => e.type === "salaryFromRent").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const owed = calc.salaryOwed({ due, paidByOwner: paid + fromRent, fromSales });
  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><div class="card-head"><a class="btn small quiet" href="#/home">${ICONS.back} Home</a></div><h2>Salary</h2><p class="hint">${dayMonthYear(today()).replace(/^\d+ /, "")}</p></div>`));
  const card = el('<div class="card stack"></div>');
  const line = (l, v, cls = "") => card.append(el(`<div class="spread"><span class="hint">${l}</span><span class="${cls}">${v}</span></div>`));
  line("Due this month", money(due));
  line("Paid by you", money(paid));
  line("Kept from sales", money(fromSales));
  line("Taken from rent money", money(fromRent));
  line("Still owed", money(owed), "big-num");
  box.append(card);
  const add = el('<button class="btn primary block" type="button">Enter salary paid</button>');
  add.addEventListener("click", () => { editing = null; location.hash = "#/add/salaryPaid"; });
  box.append(add);
  return box;
});

// ---- owner screen 9: settings ----

function setPath(obj, path, value) {
  const parts = path.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    cur[parts[i]] = cur[parts[i]] || {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

// F13: an amber line when a set of % boxes does not add up to 100. Display only:
// the stored numbers are never changed.
function pctWarn(label, inputs) {
  const p = el('<p class="hint" style="color:var(--amber)" aria-live="polite"></p>');
  const update = () => {
    const total = inputs.reduce((a, i) => a + (Number(i.value) || 0), 0);
    const left = calc.round1(100 - total);
    if (Math.abs(left) < 0.05) { p.hidden = true; p.textContent = ""; return; }
    p.hidden = false;
    p.textContent = label + " adds up to " + calc.round1(total) + "%. " +
      (left > 0 ? "The other " + left + "% stays under Farm general." : "That is " + Math.abs(left) + "% more than the whole bill.");
  };
  for (const i of inputs) i.addEventListener("input", update);
  update();
  return p;
}

view("settings", async () => {
  const data = await loadAll();
  const s = data.settings;
  const box = el('<div class="stack"></div>');
  box.append(el('<div class="card"><h2>Settings</h2><p class="hint">Set once, change any time. The numbers feed every screen.</p></div>'));

  const form = el('<form class="card stack" novalidate></form>');
  const groups = [
    ["Electricity %", [
      ["splits.electricity.incubator", "Incubator"],
      ["splits.electricity.ro", "RO machine"],
      ["splits.electricity.house", "Worker's house"],
      ["splits.electricity.other", "Other"],
    ], "Electricity"],
    ["RO water %", [["splits.roFigShare", "Fig trees get"]]],
    ["Labour %", [
      ["splits.labour.chickens", "Chickens"],
      ["splits.labour.chicks", "Chicks"],
      ["splits.labour.pigeons", "Pigeons"],
      ["splits.labour.rabbits", "Rabbits"],
      ["splits.labour.figs", "Figs (in the busy months)"],
      ["splits.labour.tilapia", "Fish pond"],
      ["splits.labour.other", "Other"],
    ], "Labour"],
    ["Figs work by season", [["splits.labourFigsNormal", "Figs % in normal months (only watering)"]]],
    ["Margins %", [["margins.figs", "Figs"], ["margins.liveAnimals", "Live animals"]]],
    ["Local prices (AED)", [["localPrices.rooster.low", "Chicken per kg, low"], ["localPrices.rooster.high", "Chicken per kg, high"], ["localPrices.pigeon.low", "Pigeon low"], ["localPrices.pigeon.high", "Pigeon high"]]],
    ["Shop prices for home use", [["shopPrices.egg", "One egg"], ["shopPrices.figKg", "Fig per kg"], ["shopPrices.chicken", "One chicken"], ["shopPrices.pigeon", "One pigeon"], ["shopPrices.rabbit", "One rabbit"], ["shopPrices.tilapiaKg", "Tilapia per kg"]]],
    ["Feed bag weights (kg)", [["feedWeights.starter", "Starter"], ["feedWeights.grower", "Grower"], ["feedWeights.layer", "Layer"]]],
    ["Money and ages", [["salary", "Salary per month"], ["stageAges.starterWeeks", "Starter stage (weeks)"], ["stageAges.growerWeeks", "Grower stage (weeks)"]]],
  ];
  const inputs = [];
  for (const [title, fields, warnLabel] of groups) {
    form.append(el(`<h3>${title}</h3>`));
    const groupIns = [];
    for (const [path, label] of fields) {
      const wrap = el('<div class="field"></div>');
      wrap.append(el(`<label for="s_${path}">${label}</label>`));
      const inp = el(`<input class="input" id="s_${path}" type="number" inputmode="decimal" min="0" step="any">`);
      inp.value = getPath(s, path) ?? "";
      wrap.append(inp);
      form.append(wrap);
      inputs.push([path, inp]);
      groupIns.push(inp);
    }
    if (warnLabel) form.append(pctWarn(warnLabel, groupIns));
    if (title === "Figs work by season") {
      // Busy fig months: cutting leaves, fertilizer, picking. Figs get the full labour % then.
      form.append(el('<p class="hint">Busy fig months (cutting, fertilizer, picking). In these months figs get the full % above; in the others the rest goes back to the animals.</p>'));
      const busySet = new Set((s.figBusyMonths || []).map(Number));
      const months = el('<div class="seg" role="group" style="flex-wrap:wrap" id="figBusy"></div>');
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].forEach((name, i) => {
        const b = el(`<button type="button" data-m="${i + 1}">${name}</button>`);
        b.setAttribute("aria-pressed", String(busySet.has(i + 1)));
        b.addEventListener("click", () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")));
        months.append(b);
      });
      form.append(months);
    }
  }
  const msg = el('<p class="hint" aria-live="polite"></p>');
  const save = el('<button class="btn primary block" type="submit">Save settings</button>');
  form.append(save, msg);
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const next = JSON.parse(JSON.stringify(s));
    for (const [path, inp] of inputs) {
      // An empty "normal months" box means "no season": figs keep the same % all year.
      if (path === "splits.labourFigsNormal" && inp.value.trim() === "") { setPath(next, path, null); continue; }
      setPath(next, path, Number(inp.value) || 0);
    }
    next.figBusyMonths = [...form.querySelectorAll("#figBusy [data-m]")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => Number(b.dataset.m));
    try {
      await store.saveSettings(next);
      toast("Settings saved");
      render();
    } catch (e) {
      msg.textContent = e.message;
    }
  });
  box.append(form);

  const tools = el('<div class="card stack"><h3>More</h3></div>');
  const salary = el('<button class="btn block" type="button">Salary this month</button>');
  salary.addEventListener("click", () => { location.hash = "#/salary"; });
  const setup = el('<button class="btn block" type="button">Correct the animal counts (setup)</button>');
  setup.addEventListener("click", () => { location.hash = "#/setup"; });
  tools.append(salary, setup);
  const excel = el('<button class="btn primary block" type="button">Download Excel</button>');
  excel.addEventListener("click", async () => {
    try {
      excel.disabled = true;
      await downloadExcel();
      toast("Excel file saved");
    } catch (e) {
      toast(e.message);
    } finally {
      excel.disabled = false;
    }
  });
  tools.append(shareButton(), excel, el('<p class="hint">Every entry plus monthly totals per section. Share backup → Drive saves it in Google Drive. Do it every week.</p>'));
  if (typeof Notification !== "undefined") {
    const state = Notification.permission === "granted" ? "Phone reminders are on." : "Phone reminders are off. They only arrive when you open the app.";
    const notify = el('<button class="btn block" type="button">Turn on phone reminders</button>');
    notify.addEventListener("click", async () => {
      const p = await Notification.requestPermission();
      toast(p === "granted" ? "Phone reminders on" : "Not turned on");
      render();
    });
    tools.append(notify, el(`<p class="hint">${state}</p>`));
  }
  if (store.isDemo()) {
    const example = el('<button class="btn block" type="button">Load example data</button>');
    example.addEventListener("click", async () => {
      if (!confirm("Replace the entries on this device with six weeks of example data?")) return;
      try {
        const mod = await import("./dev/example-data.js");
        await store.clearEntries();
        for (const e of mod.exampleEntries()) await store.addEntry(e);
        await store.saveSections(mod.EXAMPLE_SECTIONS);
        await store.saveSettings({ ...data.settings, exampleLoaded: true });
        toast("Example data loaded");
        location.hash = "#/home";
        render();
      } catch (e) {
        toast(e.message);
      }
    });
    tools.append(example, el('<p class="hint">Example data is only for demo mode; it never goes to Firebase.</p>'));
  }
  box.append(tools);
  return box;
});

// ---- owner-only entry types (PLAN §3) ----

Object.assign(FORMS, {
  bill: { title: "Bill", icon: "house", section: "farm", fields: [
    { k: "kind", l: "Which bill", t: "select", req: true, opts: [["electricity", "Electricity"], ["ro", "RO machine"], ["other", "Other"]] },
    { k: "amount", l: "Amount", t: "number", step: "0.01", req: true },
  ] },
  cashGiven: { title: "Money given to the worker", icon: "coin", section: "cash", fields: [
    { k: "amount", l: "How much you gave", t: "number", step: "0.01", req: true },
  ] },
  cashBack: { title: "Money the worker gave back", icon: "coin", section: "cash", fields: [
    { k: "amount", l: "How much you got back", t: "number", step: "0.01", req: true },
  ] },
  cashCount: { title: "Counted the worker's cash", icon: "coin", section: "cash", fields: [
    { k: "amount", l: "Farm money he has now", t: "number", step: "0.01", req: true },
  ] },
  salaryPaid: { title: "Salary paid", icon: "coin", section: "farm", fields: [
    { k: "amount", l: "Amount paid", t: "number", step: "0.01", req: true },
    { k: "paidFrom", l: "Paid from", t: "seg", opts: [["own", "My own money"], ["rent", "Rent money"]], req: true },
  ] },
  spentBefore: { title: "Spent before 22 Nov", icon: "coin", section: "", fields: [
    { k: "section", l: "Which section", t: "select", req: true, opts: [["chickens", "Chickens"], ["incubators", "Incubators"], ["pigeons", "Pigeons"], ["rabbits", "Rabbits"], ["tilapia", "Fish pond"], ["figs", "Figs"], ["ro", "RO machine"], ["farm", "Farm general"]] },
    { k: "amount", l: "Total spent", t: "number", step: "0.01", req: true },
  ] },
  // Old farm equipment (greenhouses, generator, RO machine, pumps): written down only,
  // never counted in profit, payback or the goal steps.
  oldSpend: { title: "Old farm spending (not counted)", icon: "coin", section: "old", fields: [
    { k: "what", l: "What was it", t: "text", req: true },
    { k: "amount", l: "Amount", t: "number", step: "0.01", req: true },
  ] },
  incubatorBatch: { title: "Eggs put in the incubator", icon: "egg", section: "incubators", fields: [
    { k: "incubator", l: "Which incubator", t: "select", req: true, opts: [["128", "128 eggs"], ["400", "400 eggs"]] },
    { k: "eggs", l: "How many eggs set", t: "number", req: true },
    { k: "group", l: "Eggs from", t: "seg", opts: GROUPS, req: true },
    { k: "clear", l: "Clear eggs at candling (failed eggs)", t: "number", owner: true },
  ] },
  health: { title: "Health", icon: "cross", section: "", fields: [
    { k: "group", l: "Which group", t: "select", req: true, opts: [["A", "Group A"], ["B", "Group B"], ["C", "Group C"], ["chicks", "Chicks"], ["pigeons", "Pigeons"], ["rabbits", "Rabbits"]] },
    { k: "what", l: "Vaccine or medicine", t: "text", req: true },
    { k: "cost", l: "Cost", t: "number", step: "0.01" },
  ] },
  // Nov 25: count the full bags in the store; the app then follows bags bought and opened.
  feedCount: { title: "Counted feed bags", icon: "feed", section: "farm", fields: [
    { k: "feed", l: "Which feed", t: "seg", opts: FEEDS, req: true },
    { k: "bags", l: "Full bags in the store now", t: "number", step: "0.5", req: true },
  ] },
});

// ---- first-use wizard (PLAN §9 step 4) ----

view("setup", async () => {
  const data = await loadAll();
  const sec = JSON.parse(JSON.stringify(data.sections));
  const set = JSON.parse(JSON.stringify(data.settings));
  const box = el('<div class="stack"></div>');
  box.append(el('<div class="card"><h2>Set up the farm</h2><p class="hint">Fill this in once. You can change any of it later in Settings.</p></div>'));

  const form = el('<form class="card stack" novalidate></form>');
  const inputs = [];
  const addNum = (target, path, label, step = "any") => {
    const wrap = el('<div class="field"></div>');
    let id = "w_" + path.replace(/\./g, "_");
    if (inputs.some(([, , i]) => i.id === id)) id += "_" + inputs.length; // e.g. pigeon and rabbit "males"
    wrap.append(el(`<label for="${id}">${label}</label>`));
    const inp = el(`<input class="input" id="${id}" type="number" inputmode="decimal" min="0" step="${step}">`);
    inp.value = getPath(target, path) ?? "";
    wrap.append(inp);
    form.append(wrap);
    inputs.push([target, path, inp]);
    return inp;
  };

  form.append(el("<h3>Animal counts</h3>"));
  form.append(el('<p class="hint">These are today\'s counts. After you save, births, moves, deaths and sales change them by themselves. Come back here only to correct them.</p>'));
  for (const g of ["A", "B", "C"]) {
    addNum(sec.chickens, "groups." + g + ".roosters", "Group " + g + " roosters");
    addNum(sec.chickens, "groups." + g + ".hens", "Group " + g + " hens");
  }
  addNum(sec.pigeons, "males", "Pigeon males");
  addNum(sec.pigeons, "females", "Pigeon females");
  addNum(sec.pigeons, "young", "Young pigeons");
  addNum(sec.pigeons, "flying", "Flying (grown) pigeons for sale");
  addNum(sec.chicks, "starter", "Chicks on starter feed");
  addNum(sec.chicks, "grower", "Growing birds on grower feed");
  addNum(sec.chicks, "males", "Grown young males (for sale)");
  addNum(sec.chicks, "females", "Grown young females (not yet in a group)");
  addNum(sec.rabbits, "males", "Rabbit males");
  addNum(sec.rabbits, "females", "Rabbit females");
  addNum(sec.rabbits, "young", "Young rabbits");
  addNum(sec.tilapia, "ponds", "Fish ponds");
  addNum(sec.figs, "trees", "Fig trees");
  addNum(sec.incubators, "running", "Eggs in the running incubator");
  addNum(sec.incubators, "onHold", "Eggs in the incubator on hold");

  form.append(el("<h3>Your % splits</h3>"));
  const elecIns = [
    addNum(set, "splits.electricity.incubator", "Electricity: incubator %"),
    addNum(set, "splits.electricity.ro", "Electricity: RO machine %"),
    addNum(set, "splits.electricity.house", "Electricity: worker's house %"),
    addNum(set, "splits.electricity.other", "Electricity: other %"),
  ];
  form.append(pctWarn("Electricity", elecIns));
  addNum(set, "splits.roFigShare", "RO water: fig trees get %");
  const labIns = [
    addNum(set, "splits.labour.chickens", "Labour: chickens %"),
    addNum(set, "splits.labour.chicks", "Labour: chicks %"),
    addNum(set, "splits.labour.pigeons", "Labour: pigeons %"),
    addNum(set, "splits.labour.rabbits", "Labour: rabbits %"),
    addNum(set, "splits.labour.figs", "Labour: figs %"),
    addNum(set, "splits.labour.tilapia", "Labour: fish pond %"),
  ];
  form.append(pctWarn("Labour", labIns));

  form.append(el("<h3>Money</h3>"));
  addNum(set, "salary", "Salary per month", "0.01");
  addNum(set, "localPrices.rooster.low", "Chicken sells for per kg, low", "0.01");
  addNum(set, "localPrices.rooster.high", "Chicken sells for per kg, high", "0.01");
  addNum(set, "shopPrices.egg", "One egg costs this much at the shop", "0.01");
  addNum(set, "shopPrices.figKg", "Figs per kg at the shop", "0.01");

  form.append(el("<h3>Spent before 22 Nov 2026</h3>"));
  form.append(el('<p class="hint">Kept apart and used only for payback. Leave 0 if nothing.</p>'));
  // Running the setup again must never add the start-up money twice: a section that already
  // has its "spent before" entry shows it instead of a box (change it in Entries if it is wrong).
  const spent = {};
  const spentIns = {};
  for (const [id, label] of [["chickens", "Chickens"], ["incubators", "Incubators"], ["pigeons", "Pigeons"], ["rabbits", "Rabbits"], ["tilapia", "Fish pond"], ["figs", "Figs"]]) {
    const done = data.entries.filter((e) => e.type === "spentBefore" && e.section === id);
    if (done.length) {
      form.append(el(`<p class="hint">${label}: already entered, ${money(done.reduce((a, e) => a + (Number(e.amount) || 0), 0))}</p>`));
      continue;
    }
    // Empty box = not answered yet (stays on the To do list); a typed 0 = "nothing spent", saved.
    spent[id] = "";
    spentIns[id] = addNum(spent, id, "Spent on " + label + " (0 if nothing)", "0.01");
  }
  form.append(el("<h3>Old farm spending (not counted)</h3>"));
  form.append(el('<p class="hint">Greenhouses, generator, RO machine, pumps. Written down for your records only: never counted in profit, payback or your goal.</p>'));
  const old = { oldTotal: 0 };
  const oldDone = data.entries.filter((e) => e.type === "oldSpend");
  if (oldDone.length) form.append(el(`<p class="hint">Already entered, ${money(oldDone.reduce((a, e) => a + (Number(e.amount) || 0), 0))}. Add more from Add entry.</p>`));
  else addNum(old, "oldTotal", "Old farm equipment, total", "0.01");

  const msg = el('<p class="hint" aria-live="polite"></p>');
  form.append(el('<button class="btn primary block" type="submit">Save and start</button>'), msg);
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    for (const [target, path, inp] of inputs) setPath(target, path, Number(inp.value) || 0);
    set.wizardDone = true;
    set.countsAtMs = Date.now(); // the counts typed now are the new starting point for live counts
    try {
      await store.saveSections(sec);
      await store.saveSettings(set);
      for (const [id, amount] of Object.entries(spent)) {
        if (spentIns[id] && spentIns[id].value.trim() !== "") await store.addEntry({ type: "spentBefore", section: id, amount, date: "2026-11-21", note: "Spent before 22 Nov" });
      }
      if (old.oldTotal > 0) await store.addEntry({ type: "oldSpend", section: "old", what: "Old farm equipment", amount: old.oldTotal, date: "2026-11-21", note: "Not counted" });
      toast("Farm set up");
      location.hash = "#/home";
      render();
    } catch (e) {
      msg.textContent = e.message;
    }
  });
  box.append(form);
  return box;
});

// ---- owner screen 5: incubators and batches ----

function monthlyElectricity(entries) {
  const bills = entries.filter((e) => e.type === "bill" && e.kind === "electricity");
  const months = new Set(bills.map((e) => (e.date || "").slice(0, 7))).size || 1;
  return bills.reduce((a, e) => a + (Number(e.amount) || 0), 0) / months;
}

view("incubators", async () => {
  const data = await loadAll();
  const sec = data.sections.incubators || {};
  const prices = homePrices(data.settings);
  const chickens = calc.sectionStats({ entries: allocatedEntries(data), section: "chickens", shopPrices: prices, counts: data.sections.chickens });
  // An egg from your own hens is worth what it cost to lay. Until a week of daily egg entries
  // exists that figure is not reliable (few eggs carry all the costs), so the shop price is used.
  const eggDays = new Set(data.entries.filter((e) => e.type === "eggs").map((e) => e.date)).size;
  const realEggCost = chickens.costByKind.eggs || 0;
  const useShop = eggDays < 7 || !realEggCost;
  const costPerEgg = useShop ? prices.eggs || 0 : realEggCost;
  const log =calc.eggLog({ entries: data.entries, counts: data.sections.chickens });
  const eggsPerDay = log.reduce((a, r) => a + r.perDay, 0);
  const layingHens = log.reduce((a, r) => a + r.hens, 0);
  // A hen lays at most about one egg a day: a higher figure means the egg entries are off
  // (usually saved-up eggs entered as one day), so the helper falls back to 0.6 and says so.
  const perHenRaw = calc.eggsPerHenPerDay({ eggsPerDay, hens: layingHens });
  const eggsOff = perHenRaw > 1;
  const perHen = eggsOff ? 0.6 : perHenRaw || 0.6;
  const helper = calc.start400Helper({ target: sec.onHold || 400, days: 7, eggsPerDayNow: eggsOff ? layingHens * 0.6 : eggsPerDay, eggsPerHenPerDay: perHen });
  const electric = monthlyElectricity(data.entries) * ((data.settings.splits.electricity.incubator || 0) / 100);

  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><div class="card-head"><a class="btn small quiet" href="#/home">${ICONS.back} Home</a></div><h2>Incubators</h2></div>`));

  const counts = el('<div class="card stack"><h3>Right now</h3></div>');
  counts.append(el(`<p class="hint">128 incubator: ${sec.running || 0} eggs in it now</p>`));
  counts.append(el(`<p class="hint">400 incubator: ${sec.running400 ? sec.running400 + " eggs in it now" : "not in use (on hold)"}</p>`));
  counts.append(el(`<p class="hint">Electricity share this month: ${money(electric)}</p>`));
  box.append(counts);

  // Dec 3: the dates for every batch still inside (and one week after hatch), always shown.
  const setDays = [...new Set(data.entries.filter((e) => e.type === "incubatorBatch").map((e) => String(e.date).slice(0, 10)))]
    .filter((d) => addDays(d, 28) >= today() || calc.incubatorSteps(data.entries, d).some((s) => !s.done)).sort();
  if (setDays.length) {
    const dates = el('<div class="card stack"><h3>Dates</h3></div>');
    for (const d of setDays) {
      const eggs = data.entries.filter((e) => e.type === "incubatorBatch" && String(e.date).slice(0, 10) === d).reduce((a, e) => a + (Number(e.eggs) || 0), 0);
      dates.append(el(`<p><strong>Eggs set ${dayMonthYear(d)}</strong> · ${eggs} eggs</p>`));
      for (const st of calc.incubatorSteps(data.entries, d)) {
        const left = Math.round((Date.parse(st.date) - Date.parse(today())) / 86400000);
        const state = st.done ? "✓ done" : left > 0 ? "in " + left + " day" + (left === 1 ? "" : "s") : (left === 0 ? "today" : "late, do it now") + (st.partly ? ": group " + st.waiting.join(", ") : "");
        const badge = st.done ? "keep" : left <= 0 ? "drop" : "watch";
        dates.append(el(`<p class="spread"><span>${st.label} · day ${st.day} · ${dayMonthYear(st.date)}</span><span class="badge ${badge}">${state}</span></p>`));
      }
    }
    dates.append(el('<p class="hint">Candling: count the clear (failed) eggs and take them out. Candling 1: Fix the batch. Candling 2: Add entry → Candling, once for each group. A late job stays until it is recorded or you tap Done on the home screen.</p>'));
    box.append(dates);
  }

  const batches = data.entries.filter((e) => e.type === "incubatorBatch");
  const batchCard = el('<div class="card stack"><h3>Batches</h3></div>');
  if (!batches.length) batchCard.append(el('<p class="hint">No batch yet. Add one from Add entry → Incubator batch.</p>'));
  else batchCard.append(el('<p class="hint">Batch cost = the eggs (your hens\' feed and care) + the incubator\'s electricity for 21 days + chick feed after hatching. It is what each chick costs you, not money spent on the incubator.</p>'));
  for (const b of batches) {
    // A batch runs 21 days (about 0.7 of a month). Batches set the same day in the same incubator share it by eggs.
    const same = batches.filter((x) => x.date === b.date && x.incubator === b.incubator);
    const sameEggs = same.reduce((a, x) => a + (Number(x.eggs) || 0), 0) || 1;
    const myElectric = electric * (21 / 30) * ((Number(b.eggs) || 0) / sameEggs);
    const st = calc.batchStats({ batch: b, entries: data.entries, costPerEgg, incubatorElectric: myElectric });
    batchCard.append(el(`<div class="stack" style="gap:2px">
      <p><strong>${b.eggs} eggs from group ${b.group}</strong> · ${b.incubator || "?"} incubator · ${dayMonthYear(b.date)}</p>
      <p class="hint">Clear at candling: ${st.clear || 0} · hatched: ${st.hatched} · hatch rate ${st.hatchRate}%</p>
      <p class="hint">Batch cost ${money(st.cost)} = eggs ${money(st.eggsCost)} (${b.eggs} × ${money(costPerEgg)}${useShop ? ", shop price until 7 days of egg entries" : ""}) + electricity ${money(st.electric)} + chick feed ${money(st.feed)}</p>
      <p class="hint">Cost per chick: ${st.costPerChick ? money(st.costPerChick) : "no chicks yet"}</p>
    </div>`));
  }
  box.append(batchCard);

  const help = el('<div class="card stack"><h3>When to start the 400</h3></div>');
  help.append(el(`<p class="hint">To fill ${sec.onHold || 400} eggs in 7 days you need <strong>${helper.needed} eggs a day</strong>.</p>`));
  help.append(el(`<p class="hint">You collect about ${helper.now} a day now, so ${helper.more} more are needed.</p>`));
  help.append(el(`<p class="hint">That is about <strong>${helper.moreHens} more laying hens</strong> (at ${calc.round1(perHen || 0.6)} eggs per hen a day).</p>`));
  if (eggsOff) help.append(el('<p class="hint"><span class="badge watch">check entries</span> The egg entries give more than one egg per hen a day, so 0.6 is used. If eggs were saved up, fix those entries with "over how many days".</p>'));
  box.append(help);
  return box;
});

// ---- owner screen 6: ducks planning ----

view("ducks", async () => {
  const data = await loadAll();
  const chickens = data.sections.chickens || { groups: {} };
  const hens = Object.values(chickens.groups || {}).reduce((a, g) => a + (g.hens || 0) + (g.roosters || 0), 0);
  const p = data.sections.pigeons || {};
  const heads = { chickens: hens, pigeons: (p.males || 0) + (p.females || 0) + (p.young || 0) };
  const cutoff = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const layer30 = data.entries.filter((e) => e.type === "bought" && e.what === "layer" && e.date >= cutoff).reduce((a, e) => a + (Number(e.price) || 0), 0);
  const threeAgo = new Date();
  threeAgo.setMonth(threeAgo.getMonth() - 3);
  const since = threeAgo.toISOString().slice(0, 10);
  const roMonthly = data.entries.filter((e) => e.type === "bill" && e.kind === "ro" && e.date >= since).reduce((a, e) => a + (Number(e.amount) || 0), 0) / 3;

  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><div class="card-head"><a class="btn small quiet" href="#/home">${ICONS.back} Home</a></div><h2>Ducks planning</h2><p class="hint">Nothing is bought or saved. This is only a what-if.</p></div>`));
  const card = el('<div class="card stack"></div>');
  card.append(el('<div class="field"><label for="duckCount">How many ducks are you thinking of?</label></div>'));
  const inp = el('<input class="input" id="duckCount" type="number" inputmode="numeric" min="0" step="1" value="10">');
  card.querySelector(".field").append(inp);
  card.append(el('<div class="field"><label for="duckLabour">Labour % for ducks (of the salary)</label></div>'));
  const labourInp = el('<input class="input" id="duckLabour" type="number" inputmode="decimal" min="0" max="100" step="1" value="5">');
  card.querySelectorAll(".field")[1].append(labourInp);
  const out = el('<div class="stack" data-out></div>');
  card.append(out);
  const calcIt = () => {
    const n = Number(inp.value) || 0;
    const plan = calc.ducksPlan({
      count: n, priceEach: 40, monthlyLayerFeed: layer30, heads, roMonthly,
      figShare: data.settings.splits.roFigShare, labourPct: Number(labourInp.value) || 0, salary: data.settings.salary,
    });
    out.innerHTML = "";
    const line = (l, v, cls = "") => out.append(el(`<div class="spread"><span class="hint">${l}</span><span class="${cls}">${v}</span></div>`));
    line("To buy", money(plan.purchase), "big-num");
    line("Layer feed a month", money(plan.feed));
    line("Water a month", money(plan.water));
    line("Labour share a month", money(plan.labour));
    line("Every month after that", money(plan.monthly), "big-num");
    out.append(el('<p class="hint">Feed is the duck share of the layer feed you bought in the last 30 days, weighted 1.5 per duck against 1 per chicken and 1/3 per pigeon.</p>'));
    out.append(el('<p class="hint">Water is the duck share of the RO bills from the last 3 months, after the fig trees take their %.</p>'));
  };
  inp.addEventListener("input", calcIt);
  labourInp.addEventListener("input", calcIt);
  calcIt();
  box.append(card);
  return box;
});

// ---- owner screen 8: monthly summary ----

view("summary", async () => {
  const data = await loadAll();
  const month = today().slice(0, 7);
  const allocated = allocatedEntries(data);
  const rows = allocated.filter((e) => (e.date || "").startsWith(month));
  const prices = homePrices(data.settings);
  const stats = sectionIds(data)
    .map((id) => calc.sectionStats({ entries: rows, section: id, shopPrices: prices, counts: data.sections[id] }));
  const sum = calc.monthlySummary({ stats });
  const everySection = allStats(data, allocated);
  const startBehind = data.entries.filter((e) => e.type === "spentBefore").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const profitToDate = everySection.reduce((a, s) => a + s.cash, 0);
  const pay = calc.payback({ behind: Math.max(0, startBehind - profitToDate), profitPerMonth: Math.max(0, sum.rows.reduce((a, r) => a + r.cash, 0)) });

  const box = el('<div class="stack"></div>');
  box.append(el(`<div class="card"><div class="card-head"><a class="btn small quiet" href="#/home">${ICONS.back} Home</a></div><h2>Monthly summary</h2><p class="hint">${dayMonthYear(month + "-01").replace(/^\d+ /, "")}</p></div>`));

  const table = el('<div class="card stack"><h3>This month</h3></div>');
  if (!sum.rows.length) table.append(el('<p class="hint">No entries this month yet.</p>'));
  for (const r of sum.rows) {
    table.append(el(`<div class="spread"><span>${sectionName(data, r.section)}</span><span>${money(r.cash)}</span></div>`));
    table.append(el(`<p class="hint">Home value ${money(r.home)} · total benefit ${money(r.benefit)}</p>`));
  }
  box.append(table);
  const rentMonth = calc.rentStats({ entries: thisMonth(data.entries), today: today() });
  box.append(el(`<div class="card stack"><h3>Rent money this month</h3><div class="spread"><span>Received</span><span>${money(rentMonth.received)}</span></div><div class="spread"><span>Paid to the worker from it</span><span>${money(rentMonth.paidToWorker)}</span></div><p class="hint">Not counted in farm profit.</p></div>`));
  const oldTotal = data.entries.filter((e) => e.type === "oldSpend").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  if (oldTotal > 0) {
    box.append(el(`<div class="card stack"><h3>Old farm spending</h3><div class="spread"><span>Greenhouses, generator, RO machine, pumps</span><span>${money(oldTotal)}</span></div><p class="hint">For your records only. Not counted in profit, payback or your goal.</p></div>`));
  }

  if (sum.best) {
    const bw = el('<div class="card stack"><h3>Best and worst</h3></div>');
    bw.append(el(`<p class="hint">Best: ${(data.sections[sum.best.section] && data.sections[sum.best.section].name) || sum.best.section} at ${money(sum.best.benefit)}</p>`));
    bw.append(el(`<p class="hint">Worst: ${(data.sections[sum.worst.section] && data.sections[sum.worst.section].name) || sum.worst.section} at ${money(sum.worst.benefit)}</p>`));
    box.append(bw);
  }

  const payCard = el('<div class="card stack"><h3>Payback</h3></div>');
  payCard.append(el(`<p class="hint">Started ${money(startBehind)} behind. Now ${money(Math.max(0, startBehind - profitToDate))} behind.</p>`));
  payCard.append(el(`<p class="hint">${pay.months ? "About " + pay.months + " months to break even at this month's pace." : "Not making a profit this month, so no break-even date yet."}</p>`));
  box.append(payCard);
  return box;
});

// ---- Excel export (PLAN §8) ----

async function loadXLSX() {
  if (window.XLSX) return window.XLSX;
  await new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    s.onload = res;
    s.onerror = () => rej(new Error("Could not load the Excel library. Check the internet connection."));
    document.head.append(s);
  });
  return window.XLSX;
}

// Dec 4: "Share backup" opens the phone's share menu (Drive, WhatsApp, email…) with the Excel file.
// Building the file can take longer than the browser allows for a share, so a ready file is kept
// for a minute and a second tap shares it at once.
let readyShare = null;
async function shareFile(XLSX, wb) {
  const name = "my-farm-" + today() + ".xlsx";
  const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const file = new File([buf], name, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  if (!(navigator.canShare && navigator.canShare({ files: [file] }))) {
    XLSX.writeFile(wb, name);
    await store.saveSettings({ lastBackupAt: Date.now() });
    return "downloaded";
  }
  readyShare = { file, at: Date.now() };
  return sendShare();
}
async function sendShare() {
  try {
    await navigator.share({ files: [readyShare.file], title: "My Farm backup" });
  } catch (e) {
    if (e && e.name === "AbortError") return "cancelled";
    if (e && e.name === "NotAllowedError") return "again";
    throw e;
  }
  readyShare = null;
  await store.saveSettings({ lastBackupAt: Date.now() });
  return "shared";
}
async function shareBackup() {
  const r = readyShare && Date.now() - readyShare.at < 60000 ? await sendShare() : await downloadExcel({ share: true });
  const say = { shared: "Backup sent. Check it is in Google Drive.", downloaded: "This phone can't share files: the backup was downloaded. Put it in Google Drive.", again: "The file is ready. Tap Share backup again.", cancelled: "Not sent." };
  return say[r] || "";
}
function shareButton(after) {
  const b = el('<button class="btn block" type="button">Share backup (Google Drive)</button>');
  b.addEventListener("click", async () => {
    b.disabled = true;
    try { toast(await shareBackup()); if (after) after(); } catch (e) { toast(e.message); }
    finally { b.disabled = false; }
  });
  return b;
}

async function downloadExcel(opts = {}) {
  const data = await loadAll();
  const XLSX = await loadXLSX();
  const wb = XLSX.utils.book_new();
  const rows = data.entries.map((e) => ({
    Date: e.date, Time: timeOf(e.at), Type: e.type, Section: e.section || "",
    Who: e.byName, Details: entryTitle(e), Note: e.note || "",
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Entries");
  const monthly = [];
  const byMonth = calc.monthlyBySection(allocatedEntries(data), homePrices(data.settings));
  for (const [month, sections] of Object.entries(byMonth)) {
    for (const [section, cell] of Object.entries(sections)) {
      monthly.push({ Month: month, Section: section, Sales: cell.sales, Costs: cell.costs, Cash: cell.cash, "Home value": cell.home });
    }
  }
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(monthly), "Monthly");
  const rentRows = data.entries.filter((e) => e.type === "rentMoney" || e.type === "salaryFromRent" || e.paidFrom === "rent")
    .map((e) => ({ Date: e.date, What: entryTitle(e), "Money in": e.type === "rentMoney" ? Number(e.amount) || 0 : "", "Money out": e.type === "rentMoney" ? "" : Number(e.amount) || 0, Note: e.note || "" }));
  const rentAll = calc.rentStats({ entries: data.entries, today: today() });
  rentRows.push({ Date: "", What: "TOTAL (left: " + rentAll.left + ")", "Money in": rentAll.received, "Money out": rentAll.paidToWorker, Note: "" });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rentRows), "Rent money");
  // Nov 25: a complete copy, so the farm could be rebuilt from this one file.
  // "All data": every field of every entry. "Counts": live and setup counts. "Settings": every setting.
  const keys = [...new Set(data.entries.flatMap((e) => Object.keys(e)))].sort();
  const all = data.entries.map((e) => Object.fromEntries(keys.map((k) => [k, e[k] == null ? "" : typeof e[k] === "object" ? JSON.stringify(e[k]) : e[k]])));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(all.length ? all : [{ note: "no entries" }]), "All data");
  const flat = (obj, pre = "", out = []) => {
    for (const [k, v] of Object.entries(obj || {})) {
      if (v && typeof v === "object" && !Array.isArray(v)) flat(v, pre + k + ".", out);
      else out.push([pre + k, v]);
    }
    return out;
  };
  const base = Object.fromEntries(flat(data.baseSections));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(flat(data.sections).filter(([k]) => !k.endsWith(".name") && !k.startsWith("_"))
    .map(([k, v]) => ({ Count: k, "Now (live)": v, "At last setup": base[k] ?? "" }))), "Counts");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(flat(data.settings).map(([k, v]) => ({ Setting: k, Value: Array.isArray(v) ? JSON.stringify(v) : v }))), "Settings");
  if (opts.share) return shareFile(XLSX, wb);
  XLSX.writeFile(wb, "my-farm-" + today() + ".xlsx");
  await store.saveSettings({ lastBackupAt: Date.now() });
}

// How many whole days since the last Excel backup (null = never).
function daysSinceBackup(settings) {
  const t = Number(settings.lastBackupAt) || 0;
  return t ? Math.floor((Date.now() - t) / 86400000) : null;
}

boot();




