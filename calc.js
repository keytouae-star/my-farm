// My Farm calculations: pure functions only. No DOM, no storage, no dates from the clock
// unless passed in. Money is AED, rounded to 2 decimals at the end of each step.

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
export const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

// F10: the app's date format everywhere: 22 Oct 2026.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso) {
  if (!iso) return "";
  const [y, m, d] = String(iso).slice(0, 10).split("-");
  return Number(d) + " " + (MONTHS[Number(m) - 1] || "") + " " + y;
}

// PLAN §4: layer feed is shared by head count, weighted chicken 1, duck 1.5, pigeon 1/3.
export const FEED_WEIGHT = { chicken: 1, duck: 1.5, pigeon: 1 / 3 };

export function splitLayerFeed({ amount, chickens = 0, pigeons = 0, ducks = 0 }) {
  const parts = {
    chickens: chickens * FEED_WEIGHT.chicken,
    ducks: ducks * FEED_WEIGHT.duck,
    pigeons: pigeons * FEED_WEIGHT.pigeon,
  };
  const total = parts.chickens + parts.ducks + parts.pigeons;
  const share = (w) => (total ? round2((amount * w) / total) : 0);
  return { chickens: share(parts.chickens), ducks: share(parts.ducks), pigeons: share(parts.pigeons), totalWeight: total };
}

// Nov 25: how much feed each bird really eats, from the days between "Opened a feed bag" entries.
// Layer feed is counted per chicken: a duck counts 1.5, a pigeon 1/3 (FEED_WEIGHT).
// Typical grams per bird a day (mixed backyard birds; the bag label is the final word).
export const FEED_TARGET = { starter: [10, 40], grower: [40, 90], layer: [100, 130] };

export function feedHeads(feed, counts = {}) {
  const h = headCounts(counts);
  const ck = counts.chicks || {};
  if (feed === "starter") return Number(ck.starter) || 0;
  if (feed === "grower") return (Number(ck.grower) || 0) + (Number(ck.males) || 0) + (Number(ck.females) || 0);
  const ducks = Number((counts.ducks || {}).count) || 0;
  return round1(h.chickens * FEED_WEIGHT.chicken + ducks * FEED_WEIGHT.duck + h.pigeons * FEED_WEIGHT.pigeon);
}

export function feedRate({ entries = [], feed, bagKg = 0, heads = 0 }) {
  const opens = entries.filter((e) => e.type === "openedFeed" && e.feed === feed).map((e) => String(e.date).slice(0, 10)).sort().slice(-5);
  if (opens.length < 2) return { ready: false, opens: opens.length };
  const span = (Date.parse(opens[opens.length - 1]) - Date.parse(opens[0])) / 86400000;
  const daysPerBag = span / (opens.length - 1);
  if (!(daysPerBag > 0) || !bagKg) return { ready: false, opens: opens.length };
  const kgPerDay = bagKg / daysPerBag;
  const perBird = heads ? Math.round((kgPerDay * 1000) / heads) : 0;
  const [lo, hi] = FEED_TARGET[feed] || [0, Infinity];
  const verdict = !heads ? null : perBird < lo ? "low" : perBird > hi ? "high" : "ok";
  return { ready: true, opens: opens.length, daysPerBag: round1(daysPerBag), kgPerDay: round2(kgPerDay), perBird, heads, low: lo, high: hi, verdict };
}

// Nov 25: weigh-ins. "weighed" entries hold up to 4 birds (w1..w4, kg); kind "hens" or roosters (default).
export function weighTrend({ entries = [], kind = "roosters", group }) {
  // Ringed birds are saved one entry each, so all weights of one day make one weigh-in.
  const byDate = {};
  for (const e of entries) {
    if (e.type !== "weighed" || (e.kind === "hens" ? "hens" : "roosters") !== kind) continue;
    if (group !== undefined && (e.group || "") !== group) continue;
    const day = String(e.date).slice(0, 10);
    (byDate[day] = byDate[day] || []).push(...[e.w1, e.w2, e.w3, e.w4].map(Number).filter((x) => x > 0));
  }
  const rows = Object.entries(byDate)
    .map(([date, ws]) => ({ date, avg: ws.length ? ws.reduce((a, b) => a + b, 0) / ws.length : 0, n: ws.length }))
    .filter((r) => r.n)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const last = rows[rows.length - 1] || null;
  // Compare with the latest weigh-in at least 7 days earlier, scaled to 14 days.
  const prev = last ? [...rows].reverse().find((r) => (Date.parse(last.date) - Date.parse(r.date)) / 86400000 >= 7) || null : null;
  const days = prev ? (Date.parse(last.date) - Date.parse(prev.date)) / 86400000 : 0;
  const gain14 = prev ? round2(((last.avg - prev.avg) / days) * 14) : null;
  return { rows, last: last && { ...last, avg: round2(last.avg) }, prev: prev && { ...prev, avg: round2(prev.avg) }, gain14 };
}

// Jan 1: ringed birds. A bird is its ring (colour + number). "ringAdd" starts it, "ringOut" ends it,
// and a "weighed" entry with the same ring in between is its weight. A ring used again starts fresh.
export const ringKey = (e) => e.colour + "|" + Number(e.number);
export function ringBirds(entries = []) {
  const birds = new Map();
  const ms = (e) => Number(e.atMs) || 0;
  for (const e of [...entries].sort((a, b) => ms(a) - ms(b))) {
    if (e.type === "ringAdd") birds.set(ringKey(e), { colour: e.colour, number: Number(e.number), group: e.group, kind: e.kind, days: new Map() });
    else if (e.type === "ringOut") birds.delete(ringKey(e));
    else if (e.type === "weighed" && e.ring && Number(e.w1) > 0) {
      const b = birds.get(ringKey(e));
      if (b) b.days.set(String(e.date).slice(0, 10), Number(e.w1)); // weighed twice a day: the later one
    }
  }
  return [...birds.values()].map(({ days, ...b }) => {
    const ws = [...days].map(([date, kg]) => ({ date, kg })).sort((x, y) => (x.date < y.date ? -1 : 1));
    const last = ws[ws.length - 1] || null, prev = ws[ws.length - 2] || null;
    return { ...b, last, prev, change: prev ? round2(last.kg - prev.kg) : null };
  }).sort((a, b) => String(a.group).localeCompare(String(b.group)) || a.colour.localeCompare(b.colour) || a.number - b.number);
}

// Dec 31: chickens are sold by weight. Kg of one bird: from the sales, else the last young-rooster weigh-in.
export function chickenKg(entries = []) {
  let kg = 0, n = 0;
  for (const e of entries) {
    if (e.type === "sold" && e.what === "rooster" && Number(e.weightKg) > 0 && Number(e.count) > 0) { kg += Number(e.weightKg); n += Number(e.count); }
  }
  if (n) return round2(kg / n);
  const t = weighTrend({ entries, kind: "roosters" });
  return t.last ? t.last.avg : 0;
}

// Price per kg of the latest chicken sale that has a weight.
export function chickenKgPrice(entries = []) {
  const last = entries
    .filter((e) => e.type === "sold" && e.what === "rooster" && Number(e.weightKg) > 0 && Number(e.price) > 0)
    .sort((a, b) => (String(a.date) < String(b.date) ? -1 : 1)).pop();
  return last ? round2(Number(last.price) / Number(last.weightKg)) : 0;
}

// Dec 31: weigh-ins are by group, so a group is only compared with itself.
// Old weigh-ins without a group are shown only until the first one with a group.
export function weighByGroup({ entries = [], kind = "roosters" }) {
  const found = [...new Set(entries
    .filter((e) => e.type === "weighed" && (e.kind === "hens" ? "hens" : "roosters") === kind)
    .map((e) => e.group || ""))].sort();
  const named = found.filter(Boolean);
  return (named.length ? named : found).map((group) => ({ group, trend: weighTrend({ entries, kind, group }) })).filter((r) => r.trend.last);
}

// Growing males: sell when they gain under ~100 g in 2 weeks (feed then costs more than they add).
export function sellAdvice({ trend, feedCost2w = 0, kgPrice = 0 }) {
  if (!trend || trend.gain14 == null) return { verdict: null };
  // Sold by weight: keep them while the added weight is worth more than the feed.
  const verdict = (kgPrice && feedCost2w ? trend.gain14 * kgPrice <= feedCost2w : trend.gain14 < 0.1) ? "sell" : "keep";
  return { verdict, gain14: trend.gain14, feedCost2w: round2(feedCost2w) };
}

// Layer hens: most mixed hens are about 1.6–2.0 kg. Light or losing weight = give a little more.
export function hensAdvice(trend) {
  if (!trend || !trend.last) return { verdict: null };
  if (trend.last.avg < 1.4) return { verdict: "light" };
  if (trend.gain14 != null && trend.gain14 <= -0.1) return { verdict: "losing" };
  return { verdict: "ok" };
}

// Feed in store: the last count ("feedCount": bags) plus bags bought after it, minus bags opened after it.
export function feedStock({ entries = [], feed }) {
  const after = (e, c) => e.date > c.date || (e.date === c.date && String(e.at || "") > String(c.at || ""));
  const count = entries.filter((e) => e.type === "feedCount" && e.feed === feed).sort((a, b) => (a.date + (a.at || "") < b.date + (b.at || "") ? -1 : 1)).pop();
  if (!count) return { counted: false };
  const bought = entries.filter((e) => e.type === "bought" && e.what === feed && after(e, count)).reduce((a, e) => a + (Number(e.qty) || 1), 0);
  const opened = entries.filter((e) => e.type === "openedFeed" && e.feed === feed && after(e, count)).length;
  return { counted: true, countDate: count.date, bags: Math.max(0, round1((Number(count.bags) || 0) + bought - opened)) };
}

// PLAN §4: RO water. Fig trees get the owner's %; the rest is split between all animals by head count.
export function splitRO({ amount, figShare, heads = {} }) {
  const figs = round2((amount * (figShare || 0)) / 100);
  const rest = round2(amount - figs);
  const totalHeads = Object.values(heads).reduce((a, b) => a + (Number(b) || 0), 0);
  const shares = {};
  for (const [k, v] of Object.entries(heads)) shares[k] = totalHeads ? round2((rest * (Number(v) || 0)) / totalHeads) : 0;
  return { figs, rest, shares, totalHeads };
}

// PLAN §4: fertilizer and spray are spread evenly over 12 months.
export function fertilizerPerMonth({ amounts = [] }) {
  const total = amounts.reduce((a, b) => a + (Number(b) || 0), 0);
  return round2(total / 12);
}

// F11: shared costs reach the animals. Returns a NEW entries list for the stats only;
// the original entries stay as they are for the Entries list and Excel "Entries" sheet.
const monthOf = (iso) => String(iso || "").slice(0, 7);
const pad2 = (n) => String(n).padStart(2, "0");
function addMonths(key, n) {
  const [y, m] = key.split("-").map(Number);
  const i = y * 12 + (m - 1) + n;
  return Math.floor(i / 12) + "-" + pad2((i % 12) + 1);
}
const nowMonth = (now) => now.getFullYear() + "-" + pad2(now.getMonth() + 1);

// Head counts as they are now, used for every month (F11).
export function headCounts(counts = {}) {
  const ch = counts.chickens || {};
  const chickens = Object.values(ch.groups || {}).reduce((a, g) => a + (Number(g.roosters) || 0) + (Number(g.hens) || 0), 0);
  const ck = counts.chicks || {};
  const chicks = (Number(ck.starter) || 0) + (Number(ck.grower) || 0) + (Number(ck.males) || 0) + (Number(ck.females) || 0);
  const p = counts.pigeons || {};
  const pigeons = (Number(p.males) || 0) + (Number(p.females) || 0) + (Number(p.young) || 0) + (Number(p.flying) || 0);
  const r = counts.rabbits || {};
  const rabbits = (Number(r.males) || 0) + (Number(r.females) || 0) + (Number(r.young) || 0);
  return { chickens, chicks, pigeons, rabbits };
}

export function allocateShared({ entries = [], settings = {}, counts = {}, now = new Date() }) {
  const splits = settings.splits || {};
  const elec = splits.electricity || {};
  const lab = splits.labour || {};
  const figShare = Number(splits.roFigShare) || 0;
  const salary = Number(settings.salary) || 0;
  const heads = headCounts(counts);
  const ducks = Number((counts.ducks || {}).count) || 0;
  const out = [];
  const labourPool = {};
  const roPool = {};
  const push = (section, amount, date, from) => {
    const amt = round2(amount);
    if (amt > 0) out.push({ type: "share", section, amount: amt, date, from });
  };
  const add = (pool, month, amount) => { if (amount) pool[month] = (pool[month] || 0) + amount; };

  // Rent money is not farm income or cost: it never reaches profit, shares or the monthly numbers.
  const farmRows = entries.filter((e) => e.type !== "rentMoney" && e.type !== "salaryFromRent");
  for (const e of farmRows) {
    const month = monthOf(e.date);
    if (e.type === "bill" && e.kind === "electricity") {
      const amt = Number(e.amount) || 0;
      const inc = round2(amt * ((Number(elec.incubator) || 0) / 100));
      const ro = round2(amt * ((Number(elec.ro) || 0) / 100));
      const house = round2(amt * ((Number(elec.house) || 0) / 100));
      const other = round2(amt * ((Number(elec.other) || 0) / 100));
      push("incubators", inc, e.date, "electricity:incubator");
      push("farm", other, e.date, "electricity:other");
      push("farm", round2(amt - inc - ro - house - other), e.date, "electricity:leftover");
      add(roPool, month, ro);
      add(labourPool, month, house);
    } else if (e.type === "bill" && e.kind === "ro") {
      add(roPool, month, Number(e.amount) || 0);
    } else if (e.type === "bought" && (e.what === "roFilters" || e.what === "roChemicals")) {
      add(roPool, month, Number(e.price) || 0);
    } else if (e.type === "bought" && e.what === "layer") {
      const parts = splitLayerFeed({ amount: Number(e.price) || 0, chickens: heads.chickens, pigeons: heads.pigeons, ducks });
      push("chickens", parts.chickens, e.date, "layer feed");
      push("pigeons", parts.pigeons, e.date, "layer feed");
      push("ducks", parts.ducks, e.date, "layer feed");
    } else if (e.type === "bought" && (e.what === "fertilizer" || e.what === "spray")) {
      const per = round2((Number(e.price) || 0) / 12);
      for (let i = 0; i < 12; i++) push("figs", per, addMonths(month, i) + "-01", e.what);
    } else {
      out.push(e);
    }
  }

  // Salary: one labour pool a month, from the first entry's month to now.
  const dated = farmRows.map((e) => e.date).filter(Boolean).sort();
  const first = dated.length ? monthOf(dated[0]) : null;
  if (first && salary) {
    const last = nowMonth(now);
    const end = first > last ? first : last;
    let m = first;
    while (m <= end) { add(labourPool, m, salary); m = addMonths(m, 1); }
  }

  // Labour pool (salary + the house share of electricity), split by the labour %.
  // "other" and anything the boxes leave over stay under Farm general.
  // Figs work is seasonal (Nov 25): the labour % for figs is for the busy months (cutting,
  // fertilizer, picking). In other months figs get splits.labourFigsNormal and the rest goes
  // back to the other boxes in proportion ("other" stays under Farm general).
  const busy = Array.isArray(settings.figBusyMonths) ? settings.figBusyMonths.map(Number) : null;
  const figNormal = splits.labourFigsNormal;
  const pctFor = (month) => {
    const p = {};
    for (const k of Object.keys(lab)) p[k] = Number(lab[k]) || 0;
    const m = Number(month.slice(5, 7));
    if (busy && figNormal != null && figNormal !== "" && !busy.includes(m) && (p.figs || 0) > Number(figNormal)) {
      const freed = (p.figs || 0) - Number(figNormal);
      const others = Object.keys(p).filter((k) => k !== "figs");
      const sum = others.reduce((a, k) => a + p[k], 0);
      for (const k of others) p[k] += sum ? (freed * p[k]) / sum : 0;
      p.figs = Number(figNormal);
    }
    return p;
  };
  for (const [month, pool] of Object.entries(labourPool)) {
    if (!pool) continue;
    let used = 0;
    const pct = pctFor(month);
    for (const key of ["chickens", "chicks", "pigeons", "rabbits", "figs", "tilapia"]) {
      const amt = round2(pool * ((Number(pct[key]) || 0) / 100));
      if (amt > 0) { push(key, amt, month + "-01", "labour"); used += amt; }
    }
    push("farm", round2(pool - used), month + "-01", "labour:other");
  }

  // RO pool (RO bills + filters and chemicals + the RO electricity share).
  for (const [month, pool] of Object.entries(roPool)) {
    if (!pool) continue;
    const split = splitRO({ amount: pool, figShare, heads });
    push("figs", split.figs, month + "-01", "ro:figs");
    for (const [key, amt] of Object.entries(split.shares)) push(key, amt, month + "-01", "ro:heads");
  }
  return out;
}

// Live counts (Nov 25): the counts typed in the setup, moved on by every entry recorded after it.
// Nothing is saved: the setup counts stay as they are, so fixing or deleting an entry fixes the count.
// sinceMs = when the counts were last typed (settings.countsAtMs). Without it, the time the first
// setup ran (its "spent before" entries) is used; with neither, every entry counts.
export function liveCounts({ sections = {}, entries = [], sinceMs = null }) {
  const out = JSON.parse(JSON.stringify(sections || {}));
  const ms = (e) => Number(e.atMs) || new Date(e.at || 0).getTime() || 0;
  let since = Number(sinceMs) || 0;
  if (!since) {
    const setupRows = entries.filter((e) => e.type === "spentBefore" || e.type === "oldSpend").map(ms).filter(Boolean);
    since = setupRows.length ? Math.min(...setupRows) - 1 : 0;
  }
  const n = (v) => Math.max(0, Number(v) || 0);
  const box = (id) => (out[id] = out[id] || {});
  const add = (id, key, v) => { const b = box(id); b[key] = n(b[key]) + n(v); };
  // Take v away, emptying the boxes in order (e.g. young first, then adults).
  const take = (pairs, v) => {
    let left = n(v);
    for (const [obj, key] of pairs) {
      if (!left || !obj) continue;
      const have = n(obj[key]);
      const used = Math.min(have, left);
      obj[key] = have - used;
      left -= used;
    }
  };
  const ch = box("chicks"), pg = box("pigeons"), rb = box("rabbits");
  const groups = (box("chickens").groups = box("chickens").groups || {});
  const rows = entries.filter((e) => ms(e) > since).sort((a, b) => ms(a) - ms(b));
  for (const e of rows) {
    const count = n(e.count);
    if (e.type === "born") {
      if (e.kind === "chicks") add("chicks", "starter", count);
      if (e.kind === "rabbits") add("rabbits", "young", count);
      if (e.kind === "pigeons") add("pigeons", "young", count);
    } else if (e.type === "moved") {
      // Dec 3: baby chick and pigeon moves have one "How many" box (count); grown chickens give roosters + hens.
      const males = n(e.males), females = n(e.females), moved = e.to === "grown" ? males + females : (n(e.count) || males + females);
      const from = { starter: [ch, "starter"], grower: [ch, "grower"], youngPigeons: [pg, "young"] }[e.from];
      if (from) take([from], moved);
      if (e.to === "grower") add("chicks", "grower", moved);
      if (e.to === "grown") { add("chicks", "males", males); add("chicks", "females", females); }
      if (e.to === "flying") add("pigeons", "flying", moved);
    } else if (e.type === "died") {
      if (groups[e.what]) take([[groups[e.what], "hens"], [groups[e.what], "roosters"]], count);
      if (e.what === "chicks") take([[ch, "starter"], [ch, "grower"], [ch, "males"], [ch, "females"]], count);
      if (e.what === "pigeons") take([[pg, "young"], [pg, "flying"], [pg, "males"], [pg, "females"]], count);
      if (e.what === "rabbits") take([[rb, "young"], [rb, "males"], [rb, "females"]], count);
    } else if (e.type === "countFix") {
      // The owner counted the animals: from here on the count is what was counted.
      const b = e.group ? (groups[e.group] = groups[e.group] || {}) : box(e.section);
      b[e.key] = count;
    } else if (e.type === "sold" || e.type === "home") {
      if (e.what === "rooster" || e.what === "bird") take([[ch, "males"]], count);
      if (e.what === "pigeon") take([[pg, "flying"], [pg, "young"]], count);
      if (e.what === "rabbit") take([[rb, "young"], [rb, "males"], [rb, "females"]], count);
    }
  }
  return out;
}

// PLAN §5: cost per unit = all costs of the section ÷ all units produced
// (including those used at home, thrown away or died).
export function costPerUnit({ costs = 0, units = 0 }) {
  return units ? round2(costs / units) : 0;
}

// PLAN §5: cost per egg counts every egg laid, sold, eaten or thrown.
export function costPerEgg({ cost, eggs, sold = 0, home = 0, shopPrice = 0 }) {
  const perEgg = eggs ? round2(cost / eggs) : 0;
  return { perEgg, homeValue: round2(home * shopPrice), sold, home };
}

// PLAN §5: cost per rooster includes the birds that died.
export function costPerRooster({ batchCost, males, died = 0 }) {
  const sold = Math.max(0, males - died);
  return sold ? round2(batchCost / sold) : 0;
}

// PLAN §5: hatch rate = hatched ÷ eggs set (clear eggs at candling do not change the denominator).
export function hatchRate({ set, clear = 0, hatched }) {
  return set ? round1((hatched / set) * 100) : 0;
}

// PLAN §5: green below the local range, amber inside it, red above it.
export function localPriceCheck({ cost, low, high }) {
  if (cost < low) return "green";
  if (cost <= high) return "amber";
  return "red";
}

export const PRICE_ADVICE = {
  green: "Your cost is below what buyers pay. Good.",
  amber: "Your cost is inside the local range: only sales near the top make money.",
  red: "Your cost is above the local range. Sell younger, keep fewer males, or change feed.",
};

// PLAN §5: suggested price = cost per unit + margin.
export function suggestedPrice({ cost, marginPct }) {
  return round2(cost * (1 + (marginPct || 0) / 100));
}

// PLAN §5: cash profit and home value are shown apart, never mixed.
export function cashProfit({ sales = 0, costs = 0 }) {
  return round2(sales - costs);
}

export function homeValue({ home = 0, shopPrice = 0 }) {
  return round2(home * shopPrice);
}

export function totalBenefit({ cash = 0, home = 0 }) {
  return round2(cash + home);
}

// PLAN §5: payback. "started X behind, now Y behind, about Z months to break even at this pace".
export function payback({ behind, profitPerMonth }) {
  const months = profitPerMonth > 0 ? round1(behind / profitPerMonth) : null;
  return { behind: round2(behind), months };
}

export function paybackNow({ startBehind, profitToDate }) {
  const nowBehind = round2(startBehind - profitToDate);
  return { startedBehind: round2(startBehind), nowBehind, months: null };
}

// PLAN §5: sell now when the next 2 weeks' feed costs more than the extra price the bird will fetch.
export function sellNow({ feedCost2w, extraPrice }) {
  return feedCost2w > extraPrice ? "sell now" : "keep growing";
}

// PLAN §3 / §5: salary due, paid by the owner, taken from sales, still owed.
export function salaryOwed({ due, paidByOwner = 0, fromSales = 0 }) {
  return round2(Math.max(0, due - paidByOwner - fromSales));
}

// Rent money (Dec 7): AED 650 a month, collected every 2 months. Paid up to November 2026;
// December + January are due 7 January 2027, then 7 March, and so on.
export const RENT = { monthly: 650, months: 2, firstMonth: "2026-12", day: 7 };

export function rentStats({ entries = [], today, rent = RENT }) {
  const sum = (rows) => round2(rows.reduce((a, e) => a + (Number(e.amount) || 0), 0));
  const got = entries.filter((e) => e.type === "rentMoney");
  const received = sum(got);
  const paidToWorker = sum(entries.filter((e) => e.type === "salaryFromRent" || (e.type === "salaryPaid" && e.paidFrom === "rent")));
  // A payment for months before the first one (up to November) is money in hand, but pays nothing new.
  const toward = sum(got.filter((e) => !e.paidUpTo || e.paidUpTo >= rent.firstMonth));
  const each = rent.monthly * rent.months;
  const dueDate = (i) => addMonths(rent.firstMonth, rent.months * i + rent.months - 1) + "-" + String(rent.day).padStart(2, "0");
  const paidSets = Math.floor(toward / each);
  let passed = 0;
  while (dueDate(passed) < today) passed++;
  return {
    received, paidToWorker, left: round2(received - paidToWorker),
    nextDue: dueDate(paidSets), nextAmount: round2((paidSets + 1) * each - toward),
    late: round2(Math.max(0, passed * each - toward)),
  };
}

// Jan 1: farm cash the worker should be holding. A "cashCount" starts again from what he really has.
// In: sales he saved, money the owner gave him. Out: what he bought, salary he kept, money he gave back.
// The owner's own sales and purchases never touch his cash.
export function workerCash({ entries = [], ownerUid }) {
  const count = entries.filter((e) => e.type === "cashCount")
    .sort((a, b) => (Number(a.atMs) || 0) - (Number(b.atMs) || 0)).pop() || null;
  const r = { start: count ? Number(count.amount) || 0 : 0, countedOn: count ? count.date : "", sales: 0, given: 0, bought: 0, kept: 0, back: 0 };
  for (const e of entries) {
    if (count && !((Number(e.atMs) || 0) > (Number(count.atMs) || 0))) continue;
    const his = e.by !== ownerUid;
    if (e.type === "sold" && his) r.sales += Number(e.price) || 0;
    if (e.type === "bought" && his) r.bought += Number(e.price) || 0;
    if (e.type === "cashGiven") r.given += Number(e.amount) || 0;
    if (e.type === "salaryFromSales") r.kept += Number(e.amount) || 0;
    if (e.type === "cashBack") r.back += Number(e.amount) || 0;
  }
  r.left = round2(r.start + r.sales + r.given - r.bought - r.kept - r.back);
  return r;
}

// PLAN §5: "based on N weeks of entries" = whole weeks since the section's first entry.
export function weeksBasedOn(firstDate, now = new Date()) {
  if (!firstDate) return 0;
  const start = new Date(firstDate + "T00:00:00");
  const days = Math.floor((now - start) / 86400000);
  return Math.max(0, Math.floor(days / 7));
}

// PLAN §6: Keep / Watch / Drop, judged on at least 3 months.
export function keepWatchDrop({ months = 0, cash = 0, home = 0 }) {
  if (months < 3) return null;
  if (cash > 0) return "keep";
  if (cash + home > 0) return "watch";
  return "drop";
}

// PLAN §6 screen 5: "when to start the 400" — eggs per day to fill it in N days,
// against eggs per day now, and how many more laying hens that means.
export function start400Helper({ target = 400, days = 7, eggsPerDayNow = 0, eggsPerHenPerDay = 0.6 }) {
  const needed = round1(target / days);
  const more = round1(Math.max(0, needed - eggsPerDayNow));
  const moreHens = eggsPerHenPerDay > 0 ? Math.ceil(more / eggsPerHenPerDay) : 0;
  return { needed, now: round1(eggsPerDayNow), more, moreHens };
}

// PLAN §6 screen 1: the three goal steps tick off as they are reached.
export function goalSteps({ monthCash = 0, profitToDate = 0, startBehind = 0, totalBenefit = 0 }) {
  return [
    { n: 1, label: "Covers feed and salary", done: monthCash >= 0 },
    { n: 2, label: "Break even on start-up costs", done: startBehind > 0 && profitToDate >= startBehind },
    { n: 3, label: "Profit", done: totalBenefit > 0 },
  ];
}

// PLAN §5 and §6: one section's numbers for a period, from its entries.
export function sectionStats({ entries = [], section, settings = {}, shopPrices = {}, counts = null, now = new Date() }) {
  const rows = entries.filter((e) => (e.section || "farm") === section);
  const realRows = rows.filter((e) => e.type !== "share" && !["countFix", "ringAdd", "ringOut"].includes(e.type));
  let sales = 0, costs = 0, home = 0, died = 0, eggs = 0;
  const byKind = {};
  const bump = (kind, n) => { byKind[kind] = (byKind[kind] || 0) + (Number(n) || 0); };
  const months = new Set(realRows.map((e) => (e.date || "").slice(0, 7)).filter(Boolean));
  for (const e of rows) {
    if (e.type === "share") costs += Number(e.amount) || 0;
    if (e.type === "sold") { sales += Number(e.price) || 0; bump(e.what || "bird", e.count); }
    if (e.type === "bought") costs += Number(e.price) || 0;
    if (e.type === "bill") costs += Number(e.amount) || 0;
    if (e.type === "health") costs += Number(e.cost) || 0;
    if (e.type === "home") {
      home += (Number(e.count) || 0) * (shopPrices[e.what] ?? 0);
      bump(e.what || "bird", e.count);
    }
    if (e.type === "died") { died += Number(e.count) || 0; bump(e.what || "bird", e.count); }
    if (e.type === "eggs") { eggs += Number(e.eggs) || 0; bump("eggs", e.eggs); }
    if (e.type === "figs") bump("figs", (Number(e.kg) || 0) + (Number(e.thrown) || 0));
  }
  const cash = round2(sales - costs);
  const homeVal = round2(home);
  const units = Object.values(byKind).reduce((a, b) => a + b, 0);
  const kinds = Object.entries(byKind).sort((a, b) => b[1] - a[1]);
  const mainKind = kinds.length ? kinds[0][0] : null;
  const costByKind = {};
  // Each product carries the section's costs over its own count. Roosters are the exception:
  // PLAN §5 says the females join the flock, so the males carry the batch cost alone,
  // and the birds that died are still part of the cost (worked example 5).
  for (const [kind, n] of Object.entries(byKind)) {
    let denom = n;
    if (kind === "rooster") {
      // counts.males is the live count (liveCounts): males still here. Sold ones already left it
      // and the dead ones are gone from both, so males raised and still alive = here + sold.
      // Dec 12: young birds not yet sexed share the costs too; about half of them will be roosters.
      const unsexed = (Number(counts && counts.starter) || 0) + (Number(counts && counts.grower) || 0);
      denom = (Number(counts && counts.males) || 0) + n + Math.floor(unsexed / 2);
    }
    costByKind[kind] = denom ? round2(costs / denom) : 0;
  }
  let priceKind = mainKind;
  let perUnit = mainKind ? costByKind[mainKind] : 0;
  // Pigeons are priced per flying bird (PLAN §5), never per bird that happened to die.
  if (section === "pigeons") {
    perUnit = pigeonStats({ entries: rows, counts: counts || {}, now }).floorPrice;
    delete costByKind.pigeons;
    costByKind.pigeon = perUnit;
    priceKind = "pigeon";
  }
  const first = realRows.map((e) => e.date).filter(Boolean).sort()[0];
  const monthCount = months.size;
  return {
    section, entries: realRows.length, sales: round2(sales), costs: round2(costs), home: homeVal,
    cash, benefit: round2(cash + homeVal), units, unitsByKind: byKind, mainKind: priceKind, costByKind,
    died, eggs, costPerUnit: perUnit,
    months: monthCount, weeks: weeksBasedOn(first),
    badge: keepWatchDrop({ months: monthCount, cash, home: homeVal }),
  };
}

// PLAN §7 / §6 screen 1: a sale under the section's "don't sell below" figure for that product.
export function salesBelowMinimum({ entries = [], stats = [] }) {
  const out = [];
  const birdKg = chickenKg(entries);
  for (const e of entries) {
    if (e.type !== "sold" || !e.count) continue;
    const kind = e.what || "bird";
    if (kind === "eggs") continue;
    const s = stats.find((x) => x.section === (e.section || "farm"));
    const minimum = s && s.costByKind ? s.costByKind[kind] || 0 : 0;
    if (!minimum) continue;
    const byKg = kind === "rooster" && Number(e.weightKg) > 0 && birdKg > 0;
    const each = round2((Number(e.price) || 0) / Number(byKg ? e.weightKg : e.count));
    const floor = byKg ? round2(minimum / birdKg) : minimum;
    if (each < floor) out.push({ entry: e, each, minimum: floor, section: s.section, kind, byKg });
  }
  return out;
}

// PLAN §5: egg log per group — eggs per day and eggs per hen per day, side by side.
export function eggLog({ entries = [], counts = {} }) {
  const groups = Object.keys((counts && counts.groups) || { A: {}, B: {}, C: {} });
  return groups.map((g) => {
    const rows = entries.filter((e) => e.type === "eggs" && e.group === g);
    const total = rows.reduce((a, e) => a + (Number(e.eggs) || 0), 0);
    // An entry can cover several days ("collected over N days", saved up for the incubator):
    // it covers its date and the N-1 days before it.
    const covered = new Set();
    for (const e of rows) {
      const n = Math.max(1, Math.round(Number(e.days) || 1));
      const end = Date.parse(String(e.date).slice(0, 10) + "T00:00:00Z");
      for (let i = 0; i < n; i++) covered.add(isNaN(end) ? e.date + ":" + i : new Date(end - i * 86400000).toISOString().slice(0, 10));
    }
    const days = covered.size;
    const hens = Number((counts.groups && counts.groups[g] && counts.groups[g].hens) || 0);
    const perDay = days ? total / days : 0;
    return { group: g, eggs: total, days, perDay: round1(perDay), perHen: hens ? round1(perDay / hens) : 0, hens };
  });
}

// PLAN §5: one incubator batch — hatch rate and cost per chick.
// Each batch owns the chick entries from its own date up to (not including) the next batch's date,
// so a second batch never takes the first batch's chicks, deaths or feed.
export function batchStats({ batch = {}, entries = [], costPerEgg = 0, incubatorElectric = 0 }) {
  const set = Number(batch.eggs) || 0;
  // Clear eggs: candling 1 (day 7) is typed on the batch by the owner or a worker "candled" entry (days 4-11);
  // candling 2 (day 14, Dec 3) adds worker/owner "candled" entries from days 12-21.
  const cAge = (e) => e.step ? Number(e.step) : (Date.parse(String(e.date).slice(0, 10)) - Date.parse(String(batch.date).slice(0, 10))) / 86400000;
  const candled = entries.filter((e) => e.type === "candled" && e.group === batch.group && candleSetDate(entries, e) === String(batch.date).slice(0, 10));
  const sumIn = (a, b) => candled.filter((e) => cAge(e) >= a && cAge(e) <= b).reduce((t, e) => t + (Number(e.clear) || 0), 0);
  const typed = batch.clear !== undefined && batch.clear !== null && batch.clear !== "";
  const clear = (typed ? Number(batch.clear) || 0 : sumIn(0, 11)) + sumIn(12, 21);
  const start = batch.date || "";
  const next = entries
    .filter((e) => e.type === "incubatorBatch" && e !== batch && (e.date || "") > start)
    .map((e) => e.date).sort()[0];
  const inBatch = (e) => (e.date || "") >= start && (!next || (e.date || "") < next);
  // Dec 3: chicks hatch around day 21, so births and chick deaths belong to the batch whose hatch window
  // (day 18 on) they fall in — a new batch set while older eggs are still inside doesn't take their chicks.
  const plus18 = (d) => new Date(Date.parse(String(d).slice(0, 10) + "T00:00:00Z") + 18 * 86400000).toISOString().slice(0, 10);
  const inHatch = (e) => (e.date || "") >= plus18(start) && (!next || (e.date || "") < plus18(next));
  // Batches set on the same day (e.g. one per group) share those chicks, deaths and feed by eggs set.
  const peers = entries.filter((e) => e.type === "incubatorBatch" && (e.date || "") === start);
  const peerEggs = peers.reduce((a, e) => a + (Number(e.eggs) || 0), 0) || set;
  const share = peers.length > 1 && peerEggs ? set / peerEggs : 1;
  const hatched = entries
    .filter((e) => e.type === "born" && e.kind === "chicks" && inHatch(e))
    .reduce((a, e) => a + (Number(e.count) || 0), 0);
  const died = entries
    .filter((e) => e.type === "died" && e.section === "chicks" && inHatch(e))
    .reduce((a, e) => a + (Number(e.count) || 0), 0);
  // Dec 12: chick feed belongs to a batch only from the day its chicks hatched.
  const firstHatch = entries.filter((e) => e.type === "born" && e.kind === "chicks" && inHatch(e)).map(dayOf).sort()[0];
  const feed = entries
    .filter((e) => e.type === "bought" && e.section === "chicks" && inBatch(e) && firstHatch && dayOf(e) >= firstHatch)
    .reduce((a, e) => a + (Number(e.price) || 0), 0);
  const myHatched = Math.round(hatched * share);
  const myDied = Math.round(died * share);
  const myFeed = round2(feed * share);
  const eggsCost = round2(set * costPerEgg);
  const electric = round2(Number(incubatorElectric) || 0);
  const cost = eggsCost + electric + myFeed;
  const alive = Math.max(0, myHatched - myDied);
  return {
    set, clear, hatched: myHatched, died: myDied, hatchRate: hatchRate({ set, clear, hatched: myHatched }),
    eggsCost, electric, feed: myFeed, cost: round2(cost), costPerChick: alive ? round2(cost / alive) : 0,
  };
}

// PLAN §5: pigeons — costs so far this year against the December sales, and the floor price.
// Give it the allocated entries (allocateShared) so the shared feed, salary and water count too.
export function pigeonStats({ entries = [], counts = {}, now = new Date(), year = now.getFullYear() }) {
  const rows = entries.filter((e) => e.section === "pigeons" && (e.date || "").startsWith(String(year)));
  const costs = rows.filter((e) => ["bought", "bill", "health", "share"].includes(e.type)).reduce((a, e) => a + (Number(e.price ?? e.amount ?? e.cost) || 0), 0);
  const sales = rows.filter((e) => e.type === "sold").reduce((a, e) => a + (Number(e.price) || 0), 0);
  const flying = Number(counts.flying) || 0;
  // Jan 1: the floor price uses the last 12 months, so it does not drop to nothing every January.
  const end = now.getFullYear() > year ? new Date(year, 11, 31) : now;
  const from = new Date(end.getTime() - 365 * 86400000).toISOString().slice(0, 10);
  const lastYear = entries.filter((e) => e.section === "pigeons" && (e.date || "") > from);
  const yearCosts = lastYear.filter((e) => ["bought", "bill", "health", "share"].includes(e.type)).reduce((a, e) => a + (Number(e.price ?? e.amount ?? e.cost) || 0), 0);
  // Birds already sold or eaten in that time still carry their share of the costs.
  const gone = lastYear.filter((e) => (e.type === "sold" || e.type === "home") && e.what === "pigeon")
    .reduce((a, e) => a + (Number(e.count) || 0), 0);
  const birds = flying + gone;
  return { costs: round2(costs), sales: round2(sales), flying, floorPrice: birds ? round2(yearCosts / birds) : 0 };
}

// PLAN §6 screen 6: what a number of ducks would cost to buy and to keep.
// F8: a hen lays at most about one egg a day, so the rate is all eggs over all laying hens.
export function eggsPerHenPerDay({ eggsPerDay = 0, hens = 0 }) {
  return hens ? round1(eggsPerDay / hens) : 0;
}

// F9: what a number of ducks would cost to buy and to keep.
// Water is the ducks' head-count share of the RO cost after the fig trees take their %.
// Labour is the share of the salary the owner types on the card (default 5%).
export function ducksPlan({ count = 0, priceEach = 40, monthlyLayerFeed = 0, heads = {}, roMonthly = 0, figShare = 0, labourPct = 5, salary = 0 }) {
  const purchase = round2(count * priceEach);
  const feed = splitLayerFeed({ amount: monthlyLayerFeed, chickens: heads.chickens || 0, pigeons: heads.pigeons || 0, ducks: count }).ducks;
  const water = splitRO({ amount: roMonthly, figShare, heads: { ...heads, ducks: count } }).shares.ducks || 0;
  const labour = round2((Number(salary) || 0) * ((Number(labourPct) || 0) / 100));
  return { purchase, feed, water, labour, monthly: round2(feed + water + labour) };
}

// PLAN §6 screen 8: the month's numbers for every section, best and worst.
export function monthlySummary({ stats = [] }) {
  const rows = stats.filter((s) => s.entries > 0 || s.cash || s.home).map((s) => ({ section: s.section, cash: s.cash, home: s.home, benefit: s.benefit }));
  const sorted = [...rows].sort((a, b) => b.benefit - a.benefit);
  return { rows, best: sorted[0] || null, worst: sorted[sorted.length - 1] || null };
}

// PLAN §7: what is due. Pure: give it the entries and today's date, it returns the list.
// Dec 3: the steps of one incubator day (all batches set that date), with done ticks where the app can tell.
export const INCUBATOR_STEPS = [["Candling 1", 7], ["Candling 2", 14], ["Stop turning, raise humidity", 18], ["Hatch", 21]];
const dayOf = (e) => String(e.date).slice(0, 10);
const plusDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const ageFrom = (set, d) => (Date.parse(String(d).slice(0, 10)) - Date.parse(set)) / 86400000;

// Dec 31: how many eggs of each set date + group are not yet counted as clear, so a candling
// can never take out more eggs than were put in. skipId = the entry being fixed.
export function eggsLeftToCandle(entries, skipId = null) {
  const rows = entries.filter((e) => !skipId || e.id !== skipId);
  const left = {}, typed = {};
  for (const b of rows.filter((e) => e.type === "incubatorBatch")) {
    const key = dayOf(b) + "|" + b.group;
    const hasClear = b.clear !== undefined && b.clear !== null && b.clear !== "";
    left[key] = (left[key] || 0) + (Number(b.eggs) || 0) - (hasClear ? Number(b.clear) || 0 : 0);
    if (hasClear) typed[key] = true;
  }
  for (const c of rows.filter((e) => e.type === "candled")) {
    const set = candleSetDate(rows, c), key = set + "|" + c.group;
    const age = c.step ? Number(c.step) : ageFrom(set, c.date);
    if (!(key in left) || (typed[key] && age < 12)) continue;
    left[key] -= Number(c.clear) || 0;
  }
  for (const k of Object.keys(left)) left[k] = Math.max(0, left[k]);
  return left;
}

// Dec 12: one "candled" entry counts for ONE set date only: the one whose day 7 or day 14 is closest.
export function candleSetDate(entries, c) {
  if (c.setDate) return c.setDate; // the form asked which eggs
  const dist = (set) => Math.min(Math.abs(ageFrom(set, c.date) - 7), Math.abs(ageFrom(set, c.date) - 14));
  return entries
    .filter((e) => e.type === "incubatorBatch" && e.group === c.group && ageFrom(dayOf(e), c.date) >= 0 && ageFrom(dayOf(e), c.date) <= 21)
    .map(dayOf).sort().sort((a, b) => dist(a) - dist(b))[0] || "";
}

// Dec 12: a step is done only when recorded: candling for EVERY group of that day, or a "jobDone" tick.
export function incubatorSteps(entries, setDate) {
  const d0 = String(setDate).slice(0, 10);
  const batches = entries.filter((e) => e.type === "incubatorBatch" && dayOf(e) === d0);
  const groups = [...new Set(batches.map((b) => b.group))].sort();
  // An entry that names its job counts by that job, however late it is typed. A day-14 candling also covers day 7.
  const candled = (g, a, b) => entries.some((e) => e.type === "candled" && e.group === g && candleSetDate(entries, e) === d0
    && (e.step ? a === 0 || Number(e.step) === 14 : ageFrom(d0, e.date) >= a && ageFrom(d0, e.date) <= b));
  const typed = (g) => batches.some((b) => b.group === g && b.clear !== undefined && b.clear !== null && b.clear !== "");
  return INCUBATOR_STEPS.map(([label, n]) => {
    const ticked = entries.some((e) => e.type === "jobDone" && e.setDate === d0 && Number(e.step) === n);
    let waiting = [];
    if (n === 7) waiting = groups.filter((g) => !typed(g) && !candled(g, 0, 11));
    if (n === 14) waiting = groups.filter((g) => !candled(g, 12, 21));
    let done = ticked;
    if (!done && (n === 7 || n === 14)) done = groups.length > 0 && !waiting.length;
    if (!done && n === 21) done = entries.some((e) => e.type === "born" && e.kind === "chicks" && dayOf(e) >= plusDays(d0, 18) && dayOf(e) <= plusDays(d0, 25));
    return { label, day: n, date: plusDays(d0, n), done, waiting: done ? [] : waiting, partly: !done && waiting.length > 0 && waiting.length < groups.length };
  });
}

// The candling jobs of every batch still of interest. Kept for the worker, who cannot read old entries.
export function candleJobs(entries, today) {
  const sets = [...new Set(entries.filter((e) => e.type === "incubatorBatch").map(dayOf))].sort();
  return sets.flatMap((setDate) => {
    const steps = incubatorSteps(entries, setDate);
    const candling = steps.filter((s) => s.day === 7 || s.day === 14);
    if (plusDays(setDate, 21) < today && candling.every((s) => s.done)) return [];
    const all = [...new Set(entries.filter((e) => e.type === "incubatorBatch" && dayOf(e) === setDate).map((e) => e.group))].sort();
    return candling.map((s) => ({ setDate, step: s.day, date: s.date, done: s.done, groups: s.waiting, all }));
  });
}

// "Which eggs?": one choice for each set date that has a candling due by the entry's date (2 days early is fine).
export function candleChoices(jobs, group, date) {
  const due = (jobs || []).filter((j) => j && j.setDate && j.all.includes(group) && plusDays(j.date, -2) <= date);
  return [...new Set(due.map((j) => j.setDate))].map((setDate) => {
    const mine = due.filter((j) => j.setDate === setDate);
    const open = mine.filter((j) => !j.done && j.groups.includes(group));
    return (open.length ? open : mine)[(open.length ? open : mine).length - 1];
  });
}

// Dec 12: when to change the feed. Cleared by recording the next "Moved to next stage".
export const LAYER_WEEKS = 18; // hens go on layer feed at about this age
export function feedChanges(entries, settings = {}) {
  const weeks = Number(settings.stageAges && settings.stageAges.starterWeeks) || 4;
  const moved = (from) => entries.filter((e) => e.type === "moved" && e.from === from).map(dayOf).sort();
  // A "Done" tick on a feed job covers everything that was due by that job's date.
  const ticks = (kind) => entries.filter((e) => e.type === "jobDone" && e.kind === kind).map((e) => e.jobDate).sort();
  const growerTicks = ticks("grower"), layerTicks = ticks("layer");
  const toGrower = [...moved("starter"), ...growerTicks].sort(), toGrown = moved("grower");
  const out = [];
  const born = entries.filter((e) => e.type === "born" && e.kind === "chicks").map(dayOf).sort()
    .find((d) => !moved("starter").some((m) => m >= plusDays(d, weeks * 7 - 7)) && !growerTicks.some((t) => t >= plusDays(d, weeks * 7)));
  if (born) out.push({ kind: "grower", date: plusDays(born, weeks * 7), title: "Change the chicks to grower feed", detail: "Hatched " + fmtDate(born) });
  const young = toGrower.find((m) => !toGrown.some((g) => g >= plusDays(m, (LAYER_WEEKS - weeks) * 7 - 14))
    && !layerTicks.some((t) => t >= plusDays(m, (LAYER_WEEKS - weeks) * 7)));
  if (young) out.push({ kind: "layer", date: plusDays(young, (LAYER_WEEKS - weeks) * 7), title: "Change the young hens to layer feed", detail: "Roosters stay on grower feed" });
  return out;
}

// One name for a job, to match a "Done" tick with the line it closes.
export const jobKey = (j) => j.kind ? j.kind + "|" + (j.jobDate || j.date) : j.setDate + "|" + j.step;

// The farmer's lists: what is due now, and what comes in the next 7 days. "plan" is left by the owner's app.
export function farmerJobs(plan = {}, today) {
  const soonEnd = plusDays(today, 7);
  const dated = [];
  if (plan.roosterWeighDue) dated.push({ date: plan.roosterWeighDue, title: "Weigh the 4 young roosters" });
  if (plan.hensWeighDue) dated.push({ date: plan.hensWeighDue, title: "Weigh 3 or 4 hens" });
  for (const c of plan.candle || []) if (c && c.setDate && !c.done) dated.push({ date: c.date, title: "Check the eggs with a torch: eggs put in on " + fmtDate(c.setDate) });
  for (const s of plan.steps || []) dated.push({ date: s.date, title: s.title, incubator: true, setDate: s.setDate, step: s.day });
  const feed = plan.feed || [];
  for (const f of feed) dated.push({ date: f.date, title: f.title, feed: true, kind: f.kind });
  return {
    now: dated.filter((j) => j.date <= today && (j.incubator || j.feed)),
    soon: dated.filter((j) => j.date > today && j.date <= soonEnd && !j.feed).sort((a, b) => (a.date < b.date ? -1 : 1)),
    feed: feed.filter((f) => f.date > today),
  };
}

export function reminders({ entries = [], settings = {}, now = new Date() }) {
  const dayMs = 86400000;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const parse = (d) => new Date(String(d).slice(0, 10) + "T00:00:00");
  const daysTo = (d) => Math.round((d - today) / dayMs);
  const out = [];
  // Dec 12: a late job stays on the list until it is recorded. Only far-off ones are left out.
  const push = (kind, days, title, detail, extra = {}) => {
    if (days > 7) return;
    out.push({ kind, days, title, detail, due: days <= 0, ...extra });
  };

  // Batches set the same day (one per group) get one reminder with their eggs added up.
  const byDay = {};
  for (const e of entries.filter((x) => x.type === "incubatorBatch")) {
    const k = e.date;
    byDay[k] = byDay[k] || { date: e.date, eggs: 0 };
    byDay[k].eggs += Number(e.eggs) || 0;
  }
  for (const b of Object.values(byDay)) {
    const set = parse(b.date);
    for (const { label, day, done, waiting, partly } of incubatorSteps(entries, b.date)) {
      if (done) continue;
      const left = daysTo(new Date(set.getTime() + day * dayMs));
      push("incubator", left, label + (left < 0 ? " was due " + -left + " days ago" : left === 0 ? " today" : " in " + left + " days"),
        b.eggs + " eggs set " + fmtDate(b.date) + (partly ? " · still to record: group " + waiting.join(", ") : ""),
        { setDate: String(b.date).slice(0, 10), step: day });
    }
  }

  for (const f of feedChanges(entries, settings))
    push("feed-change", daysTo(parse(f.date)), f.title + (daysTo(parse(f.date)) < 0 ? " (late)" : ""), f.detail, { feedKind: f.kind, jobDate: f.date });

  const weighed = entries.filter((e) => e.type === "weighed" && e.kind !== "hens").map((e) => e.date).sort().pop();
  if (weighed) {
    const left = daysTo(new Date(parse(weighed).getTime() + 14 * dayMs));
    push("weigh", left, "Weigh-in day: roosters" + (left < 0 ? " (late)" : ""), "Last weigh-in " + fmtDate(weighed));
  }
  const hensW = entries.filter((e) => e.type === "weighed" && e.kind === "hens").map((e) => e.date).sort().pop();
  if (hensW) {
    const left = daysTo(new Date(parse(hensW).getTime() + 30 * dayMs));
    push("weighHens", left, "Weigh-in day: hens" + (left < 0 ? " (late)" : ""), "Last hens weigh-in " + fmtDate(hensW));
  }

  for (const feed of ["layer", "grower", "starter"]) {
    const opens = entries.filter((e) => e.type === "openedFeed" && e.feed === feed).map((e) => e.date).sort();
    if (opens.length < 2) continue;
    const gaps = [];
    for (let i = 1; i < opens.length; i++) gaps.push((parse(opens[i]) - parse(opens[i - 1])) / dayMs);
    const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    if (!avg) continue;
    const left = daysTo(new Date(parse(opens[opens.length - 1]).getTime() + avg * dayMs));
    if (left <= 3) push("feed", left, "The open " + feed + " bag runs out in about " + Math.max(0, left) + " days", "A bag lasts about " + Math.round(avg) + " days");
  }

  if (settings.roFilterDate) {
    push("ro", daysTo(parse(settings.roFilterDate)), "RO filter change", "Set for " + fmtDate(settings.roFilterDate));
  }

  if (today.getDate() === 1) push("backup", 0, "Save the monthly Excel backup", "The 1st of the month");

  return out.sort((a, b) => a.days - b.days);
}

export function monthlyBySection(entries, shopPrices = {}) {
  const out = {};
  for (const e of entries) {
    const month = (e.date || "").slice(0, 7);
    const section = e.section || "farm";
    out[month] = out[month] || {};
    out[month][section] = out[month][section] || { sales: 0, costs: 0, home: 0 };
    const cell = out[month][section];
    if (e.type === "sold") cell.sales += Number(e.price) || 0;
    if (e.type === "bought" || e.type === "bill" || e.type === "health") cell.costs += Number(e.price ?? e.amount ?? e.cost) || 0;
    if (e.type === "share") cell.costs += Number(e.amount) || 0;
    if (e.type === "home") cell.home += (Number(e.count) || 0) * (shopPrices[e.what] ?? 0);
  }
  for (const month of Object.keys(out)) {
    for (const section of Object.keys(out[month])) {
      const c = out[month][section];
      c.sales = round2(c.sales);
      c.costs = round2(c.costs);
      c.home = round2(c.home);
      c.cash = round2(c.sales - c.costs);
    }
  }
  return out;
}
