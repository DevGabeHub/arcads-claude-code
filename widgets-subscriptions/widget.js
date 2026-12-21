// Abonamentele mele: suma pe lună, ce urmează la plată și luna ca o linie cu câte un punct pentru fiecare plată.
// Sumele și zilele sunt aproximative (prețuri de listă): schimbă-le aici.
const SUBS = [
  { name: "Claude", cost: 20, day: 3 },
  { name: "Arcads", cost: 110, day: 7 },
  { name: "vidIQ", cost: 39, day: 10 },
  { name: "HeyGen", cost: 29, day: 14 },
  { name: "ElevenLabs", cost: 22, day: 18 },
  { name: "Higgsfield", cost: 29, day: 21 },
  { name: "Epidemic Sound", cost: 17, day: 25 },
  { name: "Storyblocks", cost: 30, day: 28 },
];
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, MINE = { monospacedDigit: true, privacy: true };
const S = system({ ground: P("#99EBAA", "#042F12"), well: P("#7CDD93", "#0D401E"), ink: P("#04270F", "#E7F7E9"), gray: P("#04270FBF", "#E7F7E9B8"), accent: P("#005725", "#86DF9A"), muted: P("#04270FB8", "#E7F7E99E") });
const { ground, well, ink, gray, accent, t, second, tile, hero, pair, chip, root } = S;
const PAID = P("#04270F59", "#E7F7E966");
const money = (ctx, v) => new Intl.NumberFormat(ctx.locale, { style: "currency", currency: "USD", maximumFractionDigits: v % 1 ? 2 : 0 }).format(v);
const zile = n => (n === 1 ? "1 zi" : n % 100 >= 20 || n % 100 === 0 ? n + " de zile" : n + " zile");
const when = s => (s.wait === 0 ? "azi" : s.wait === 1 ? "mâine" : "în " + zile(s.wait));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const plan = ctx => {
  const now = new Date(ctx.now), y = now.getFullYear(), m = now.getMonth(), today = now.getDate(), days = new Date(y, m + 1, 0).getDate();
  const list = SUBS.map(s => { const here = Math.min(s.day, days) >= today, at = new Date(y, m + (here ? 0 : 1), Math.min(s.day, new Date(y, m + (here ? 1 : 2), 0).getDate()));
    return { ...s, at, paid: !here, wait: Math.round((at - new Date(y, m, today)) / 86400000) }; }).sort((a, b) => a.at - b.at);
  const total = SUBS.reduce((sum, s) => sum + s.cost, 0), left = list.filter(s => !s.paid).reduce((sum, s) => sum + s.cost, 0);
  return { list, next: list[0], total, left, today, days };
};

widget = {
  layout: 2,
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family;
    const { list, next, total, left, today, days } = plan(ctx);
    const date = s => new Intl.DateTimeFormat(ctx.locale, { month: "short", day: "numeric" }).format(s.at);
    const most = Math.max(...SUBS.map(s => s.cost));
    const month = (w, d, all) => { const place = n => d / 2 + (w - d) * (Math.min(n, days) - 1) / (days - 1), at = { height: 4, offset: { y: d / 2 - 2 } };
      return ZStack({ width: w, height: d + 22, label: "Plățile lunii, pe zile" }, pin(
        Capsule({ fill: well, width: w, ...at }), Capsule({ fill: PAID, width: place(today), ...at }),
        [...SUBS].sort((a, b) => b.cost - a.cost).map(s => { const on = s.name === next.name, r = Math.max(on ? d * 0.8 : d / 2, Math.sqrt(s.cost / most) * d), x = place(s.day);
          return [[ground, r + 4], [on ? accent : Math.min(s.day, days) < today ? PAID : ink, r]].map(([fill, n]) => Circle({ fill, width: n, height: n, privacy: true, offset: { x: x - n / 2, y: (d - n) / 2 }, accentable: on && n === r })).concat(
            all || on ? Text(String(s.day), { font: 13, weight: "semibold", color: on ? accent : gray, width: 20, offset: { x: Math.min(w - 20, Math.max(0, x - 10)), y: d + 6 } }) : []); }))); };
    const col = { ...root, align: "leading", spacing: 0 }, high = { ...col, padding: { horizontal: 4, bottom: 4 } }, xl = f === "extraLarge";
    const sum = hero("Pe lună", money(ctx, total), 34, { minScale: 0.8, privacy: true });
    const price = (s, font, o) => chip(money(ctx, s.cost), font, { padding: 0, cornerRadius: 12, accentable: true, ...MINE, ...o });
    const cap = Header({ height: 32, spacing: 4 }, t("Plăți", 17, "semibold", { ...LEFT, minScale: 0.8 }));
    if (f === "small") return VStack(high, List({ id: "subs", spacing: 0 }, cap, list.map(s => VStack({ align: "leading", spacing: 0, height: H - 68, padding: { top: 2 }, maxWidth: "infinity" }, price(s, 17, { width: 84 }), Spacer({ minLength: 0 }), pair(s.name, when(s))))));
    if (f === "medium") return HStack({ ...high, spacing: 20, align: "top" }, VStack({ align: "leading", spacing: 0, width: 122, height: H - 36, padding: { top: 8 }, frameAlign: "leading" }, sum, Spacer({ minLength: 0 }), month(122, 12)),
      List({ id: "subs", spacing: 0 }, cap, list.map(s => VStack({ align: "leading", spacing: 0, height: (H - 68) / 2, maxWidth: "infinity", frameAlign: "leading" }, pair(s.name, money(ctx, s.cost) + " · " + when(s), 13, s === next ? {} : {})))));
    const soon = t(next.name + " " + when(next), 15, "regular", { color: accent });
    const rest = second(money(ctx, left) + " rămas de plătit luna asta", 15, MINE);
    if (f === "extraWide") {
      const cw = (W - 40 - 32) / 2, h = (H - 40 - 32) / 5;
      return HStack({ ...col, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity", frameAlign: "topLeading" },
          HStack({ spacing: 12, height: 44, align: "top", margin: { bottom: 16 } }, tile("credit-card"), VStack({ align: "leading", spacing: 6 }, t("Abonamente", 17, "semibold"), soon)),
          sum, VStack({ margin: { top: 6 } }, rest), Spacer({ minLength: 0 }), month(cw, 22, true)),
        List({ id: "subs", spacing: 0 }, Header({ height: 32 }, t("Toate abonamentele", 17, "semibold", { ...LEFT, minScale: 0.8 })),
          list.map(s => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, price(s, 15, { width: 72, height: 36 }), pair(s.name, when(s)), second(date(s), 15, { fixedSize: true, color: s === next ? accent : gray })))));
    }
    const d = xl ? 22 : 18, head = xl ? 148 : 66, avail = H - 40 - head - (d + 22) - 8 - 24, n = Math.max(1, Math.floor(avail / (xl ? 56 : 40))), h = avail / n;
    const row = s => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, price(s, 15, { width: 72, height: xl ? 40 : 32, cornerRadius: xl ? 12 : 10 }), xl ? pair(s.name, when(s)) : t(s.name, 15, "semibold", LEFT), second(date(s), 15, { fixedSize: true, color: s === next ? accent : gray }));
    return VStack(col, VStack({ align: "leading", spacing: 6, height: head, maxWidth: "infinity", frameAlign: "topLeading" },
        xl ? HStack({ spacing: 12, height: 44, align: "top", margin: { bottom: 10 } }, tile("credit-card"), VStack({ align: "leading", spacing: 6 }, t("Abonamente", 17, "semibold"), soon)) : null, sum,
        xl ? rest : null),
      List({ id: "subs", spacing: 0 }, list.map(row)), VStack({ margin: { top: 8 } }, month(W - 40, d, true)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const { next } = plan(ctx); return VStack({ spacing: 0 }, Icon("credit-card", { font: 17, label: "Următoarea plată" }), Text(next.wait === 0 ? "azi" : next.wait === 1 ? "mâine" : next.wait + " z", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const { next, total } = plan(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Abonamente", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(next.name + " " + when(next), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(money(ctx, next.cost) + " · " + money(ctx, total) + "/lună", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6, monospacedDigit: true })); },
    inline: ctx => { const { next } = plan(ctx); return Text(next.name.split(" ")[0] + " " + (next.wait === 0 ? "azi" : next.wait === 1 ? "mâine" : "în " + next.wait + " zile"), { lineLimit: 1 }); },
  },
};
