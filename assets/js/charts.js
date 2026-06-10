/* ============================================================
   Charts — minimal SVG charting for the eSMART research site.
   No dependencies. All charts re-render on resize / language change.
   ============================================================ */
const Charts = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const COLORS = { sig: "#0e7c66", marg: "#c8772d", ns: "#9aa3ad", navy: "#16324f" };

  /* ---------- helpers ---------- */
  function el(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function fmt(x, d) {
    if (d === undefined) d = 3;
    const s = x.toFixed(d);
    return (x > 0 ? "+" : "") + s;
  }
  function pctFromLog(x) {
    const p = (Math.exp(x) - 1) * 100;
    return (p > 0 ? "+" : "") + p.toFixed(1) + "%";
  }
  function pLabel(p) {
    if (p === null || p === undefined) return "";
    if (p < 0.001) return "p < 0.001";
    return "p = " + p.toFixed(3);
  }
  function sigColor(row) {
    const p = row.p;
    if (p !== undefined && p !== null) {
      if (p < 0.05) return COLORS.sig;
      if (p < 0.10) return COLORS.marg;
      return COLORS.ns;
    }
    if (row.stars >= 2) return COLORS.sig;   // ** or ***
    if (row.stars === 1) return COLORS.marg; // *
    return COLORS.ns;
  }

  /* ---------- shared tooltip ---------- */
  let tipNode = null;
  function tip() {
    if (!tipNode) {
      tipNode = document.createElement("div");
      tipNode.id = "chart-tip";
      document.body.appendChild(tipNode);
    }
    return tipNode;
  }
  function bindTip(target, html) {
    target.style.cursor = "default";
    target.addEventListener("mousemove", (e) => {
      const t = tip();
      t.innerHTML = html();
      t.style.opacity = 1;
      const pad = 14;
      let x = e.clientX + pad, y = e.clientY + pad;
      const r = t.getBoundingClientRect();
      if (x + r.width > window.innerWidth - 8) x = e.clientX - r.width - pad;
      if (y + r.height > window.innerHeight - 8) y = e.clientY - r.height - pad;
      t.style.left = x + "px";
      t.style.top = y + "px";
    });
    target.addEventListener("mouseleave", () => { tip().style.opacity = 0; });
  }

  function niceTicks(min, max, n) {
    const span = max - min;
    const step0 = span / Math.max(n - 1, 1);
    const mag = Math.pow(10, Math.floor(Math.log10(step0)));
    let step = mag;
    for (const m of [1, 2, 2.5, 5, 10]) {
      if (m * mag >= step0) { step = m * mag; break; }
    }
    const ticks = [];
    for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) {
      ticks.push(Math.abs(v) < 1e-9 ? 0 : +v.toFixed(10));
    }
    return ticks;
  }

  /* ============================================================
     Forest plot: rows of estimate +/- 1.96·SE, one or more series.
     opts = {
       series: [{ name, color, rows: [{label, est, se, p, stars, unit}] }],
       width?, labelW?, unitNote?, ciText? (i18n strings)
     }
     ============================================================ */
  function forest(container, opts) {
    container.innerHTML = "";
    const series = opts.series;
    const nRows = series[0].rows.length;
    const multi = series.length > 1;
    const labelW = opts.labelW || Math.min(210, Math.max(180, container.clientWidth * 0.28));
    const W = Math.max(container.clientWidth || 700, 520);
    const rowH = multi ? 18 * series.length + 18 : 36;
    const m = { t: 14, r: 26, b: 44, l: labelW };
    const H = m.t + m.b + nRows * rowH;

    // domain
    let lo = 0, hi = 0;
    series.forEach(s => s.rows.forEach(r => {
      lo = Math.min(lo, r.est - 1.96 * r.se);
      hi = Math.max(hi, r.est + 1.96 * r.se);
    }));
    const pad = (hi - lo) * 0.08;
    lo -= pad; hi += pad;
    const x = v => m.l + (v - lo) / (hi - lo) * (W - m.l - m.r);

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, role: "img" }, container);

    // row bands
    for (let i = 0; i < nRows; i++) {
      if (i % 2 === 0) el("rect", { x: 0, y: m.t + i * rowH, width: W, height: rowH, fill: "#f3f0e9", opacity: .55 }, svg);
    }
    // x ticks
    niceTicks(lo, hi, 6).forEach(v => {
      el("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b, stroke: "#eceae3", "stroke-width": 1 }, svg);
      const t = el("text", { x: x(v), y: H - m.b + 18, "text-anchor": "middle", "font-size": 11, fill: "#5b6672" }, svg);
      t.textContent = v;
    });
    // zero line
    el("line", { x1: x(0), x2: x(0), y1: m.t - 2, y2: H - m.b, stroke: "#16324f", "stroke-width": 1.4, "stroke-dasharray": "4 3" }, svg);
    // axis label
    if (opts.xlabel) {
      const t = el("text", { x: (m.l + W - m.r) / 2, y: H - 6, "text-anchor": "middle", "font-size": 11.5, fill: "#5b6672", "font-weight": 600 }, svg);
      t.textContent = opts.xlabel;
    }

    series.forEach((s, si) => {
      s.rows.forEach((r, i) => {
        const cy = m.t + i * rowH + rowH * (si + 1) / (series.length + 1);
        const color = multi && !opts.colorBySig ? s.color : sigColor(r);
        const ciLo = r.est - 1.96 * r.se, ciHi = r.est + 1.96 * r.se;
        const g = el("g", {}, svg);
        el("line", { x1: x(ciLo), x2: x(ciHi), y1: cy, y2: cy, stroke: color, "stroke-width": 2.2, "stroke-linecap": "round", opacity: .85 }, g);
        el("line", { x1: x(ciLo), x2: x(ciLo), y1: cy - 4, y2: cy + 4, stroke: color, "stroke-width": 2 }, g);
        el("line", { x1: x(ciHi), x2: x(ciHi), y1: cy - 4, y2: cy + 4, stroke: color, "stroke-width": 2 }, g);
        el("circle", { cx: x(r.est), cy: cy, r: multi ? 5 : 6.5, fill: color, stroke: "#fff", "stroke-width": 1.5 }, g);
        // invisible hit area
        const hit = el("rect", { x: m.l, y: cy - rowH / (series.length + 1) / 2 - 4, width: W - m.l - m.r, height: rowH / (series.length + 1) + 8, fill: "transparent" }, g);
        bindTip(hit, () => {
          let html = `<b>${r.label}</b>`;
          if (multi) html += ` · ${s.name}`;
          html += `<br>${opts.estName || "ATT"}: ${fmt(r.est)} &nbsp; [${fmt(ciLo, 3)}, ${fmt(ciHi, 3)}]`;
          if (r.unit === "log") html += `<br>≈ ${pctFromLog(r.est)}`;
          if (r.p !== undefined && r.p !== null) html += `<br>${pLabel(r.p)}`;
          else if (r.stars !== undefined) html += `<br>${"*".repeat(r.stars) || "n.s."}`;
          return html;
        });
      });
    });

    // row labels (drawn last, on top)
    series[0].rows.forEach((r, i) => {
      const cy = m.t + i * rowH + rowH / 2;
      const t = el("text", { x: m.l - 10, y: cy + 4, "text-anchor": "end", "font-size": 12.5, fill: "#232c36", "font-weight": 600 }, svg);
      t.textContent = r.label;
    });
  }

  /* ============================================================
     Dose-response: categories on x, estimate + CI whiskers, connected.
     opts = { points: [{label, sub, est, se, p, unit}], color?, xlabel?, estName? }
     ============================================================ */
  function dose(container, opts) {
    container.innerHTML = "";
    const pts = opts.points;
    const W = Math.max(container.clientWidth || 700, 480);
    const H = 300;
    const m = { t: 18, r: 26, b: 58, l: 56 };

    let lo = 0, hi = 0;
    pts.forEach(p => {
      lo = Math.min(lo, p.est - 1.96 * p.se);
      hi = Math.max(hi, p.est + 1.96 * p.se);
    });
    const pad = (hi - lo) * 0.1;
    lo -= pad; hi += pad;
    const y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
    const x = i => m.l + (i + 0.5) / pts.length * (W - m.l - m.r);

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, role: "img" }, container);

    niceTicks(lo, hi, 6).forEach(v => {
      el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: "#eceae3" }, svg);
      const t = el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 11, fill: "#5b6672" }, svg);
      t.textContent = v;
    });
    el("line", { x1: m.l, x2: W - m.r, y1: y(0), y2: y(0), stroke: "#16324f", "stroke-width": 1.4, "stroke-dasharray": "4 3" }, svg);

    // connecting line
    const path = pts.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.est)}`).join("");
    el("path", { d: path, fill: "none", stroke: "#0e7c66", "stroke-width": 2, opacity: .45 }, svg);

    pts.forEach((p, i) => {
      const color = sigColor(p);
      const ciLo = p.est - 1.96 * p.se, ciHi = p.est + 1.96 * p.se;
      el("line", { x1: x(i), x2: x(i), y1: y(ciLo), y2: y(ciHi), stroke: color, "stroke-width": 2.4, "stroke-linecap": "round" }, svg);
      el("line", { x1: x(i) - 5, x2: x(i) + 5, y1: y(ciLo), y2: y(ciLo), stroke: color, "stroke-width": 2 }, svg);
      el("line", { x1: x(i) - 5, x2: x(i) + 5, y1: y(ciHi), y2: y(ciHi), stroke: color, "stroke-width": 2 }, svg);
      const c = el("circle", { cx: x(i), cy: y(p.est), r: 7, fill: color, stroke: "#fff", "stroke-width": 2 }, svg);
      bindTip(c, () => {
        let html = `<b>${p.label}</b>`;
        if (p.sub) html += `<br>${p.sub}`;
        html += `<br>${opts.estName || "ATT"}: ${fmt(p.est)} [${fmt(ciLo)}, ${fmt(ciHi)}]`;
        if (p.unit === "log") html += `<br>≈ ${pctFromLog(p.est)}`;
        html += `<br>${pLabel(p.p)}`;
        return html;
      });
      const t1 = el("text", { x: x(i), y: H - m.b + 20, "text-anchor": "middle", "font-size": 12, fill: "#232c36", "font-weight": 600 }, svg);
      t1.textContent = p.label;
      if (p.sub) {
        const t2 = el("text", { x: x(i), y: H - m.b + 36, "text-anchor": "middle", "font-size": 10.5, fill: "#5b6672" }, svg);
        t2.textContent = p.sub;
      }
    });
    if (opts.ylabel) {
      const t = el("text", { x: 14, y: (m.t + H - m.b) / 2, "font-size": 11.5, fill: "#5b6672", "font-weight": 600, transform: `rotate(-90 14 ${(m.t + H - m.b) / 2})`, "text-anchor": "middle" }, svg);
      t.textContent = opts.ylabel;
    }
  }

  /* ============================================================
     Line chart for the DiD simulator.
     opts = { years, series: [{name, color, dash?, values}], vline,
              vlineLabel, shade? {from, name}, ylabel }
     ============================================================ */
  function lines(container, opts) {
    container.innerHTML = "";
    const W = Math.max(container.clientWidth || 700, 480);
    const H = 320;
    const m = { t: 24, r: 26, b: 40, l: 52 };
    const years = opts.years;

    let lo = Infinity, hi = -Infinity;
    opts.series.forEach(s => s.values.forEach(v => { if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }));
    const pad = (hi - lo) * 0.12;
    lo -= pad; hi += pad;
    const xi = i => m.l + i / (years.length - 1) * (W - m.l - m.r);
    const y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, role: "img" }, container);

    niceTicks(lo, hi, 5).forEach(v => {
      el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: "#eceae3" }, svg);
      const t = el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 11, fill: "#5b6672" }, svg);
      t.textContent = v.toFixed(2);
    });
    years.forEach((yr, i) => {
      const t = el("text", { x: xi(i), y: H - m.b + 18, "text-anchor": "middle", "font-size": 11.5, fill: "#5b6672" }, svg);
      t.textContent = yr;
    });

    // treatment vline
    if (opts.vline !== undefined) {
      const vi = years.indexOf(opts.vline);
      el("line", { x1: xi(vi), x2: xi(vi), y1: m.t - 6, y2: H - m.b, stroke: "#c8772d", "stroke-width": 1.6, "stroke-dasharray": "5 4" }, svg);
      const t = el("text", { x: xi(vi) + 6, y: m.t + 4, "font-size": 10.5, fill: "#c8772d", "font-weight": 700 }, svg);
      t.textContent = opts.vlineLabel || "";
    }

    opts.series.forEach(s => {
      const d = s.values.map((v, i) => v === null ? "" : `${s.values.slice(0, i).every(u => u === null) ? "M" : "L"}${xi(i)},${y(v)}`).join("");
      el("path", { d: d, fill: "none", stroke: s.color, "stroke-width": s.dash ? 2 : 2.6, "stroke-dasharray": s.dash ? "6 5" : "none", opacity: s.dash ? .75 : 1 }, svg);
      s.values.forEach((v, i) => {
        if (v === null) return;
        const c = el("circle", { cx: xi(i), cy: y(v), r: s.dash ? 3 : 4.2, fill: s.color, stroke: "#fff", "stroke-width": 1.4 }, svg);
        bindTip(c, () => `<b>${s.name}</b><br>${years[i]}: ${v.toFixed(2)}`);
      });
    });
  }

  /* ============================================================
     Horizontal bars with a benchmark line (sensitivity RV chart).
     opts = { rows: [{label, value, robust}], benchmark, unit, benchLabel }
     ============================================================ */
  function rvBars(container, opts) {
    container.innerHTML = "";
    const rows = opts.rows;
    const W = Math.max(container.clientWidth || 700, 480);
    const rowH = 34;
    const m = { t: 12, r: 60, b: 40, l: Math.min(210, Math.max(180, W * 0.28)) };
    const H = m.t + m.b + rows.length * rowH;
    const maxV = Math.max(opts.benchmark, ...rows.map(r => r.value)) * 1.18;
    const x = v => m.l + v / maxV * (W - m.l - m.r);

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, role: "img" }, container);

    rows.forEach((r, i) => {
      const cy = m.t + i * rowH;
      if (i % 2 === 0) el("rect", { x: 0, y: cy, width: W, height: rowH, fill: "#f3f0e9", opacity: .55 }, svg);
      const color = r.value >= opts.benchmark ? "#0e7c66" : "#c8772d";
      const bar = el("rect", { x: m.l, y: cy + 8, width: Math.max(x(r.value) - m.l, 2), height: rowH - 16, rx: 4, fill: color, opacity: .85 }, svg);
      bindTip(bar, () => `<b>${r.label}</b><br>RV = ${r.value.toFixed(1)}%<br>${r.note || ""}`);
      const lt = el("text", { x: m.l - 10, y: cy + rowH / 2 + 4, "text-anchor": "end", "font-size": 12.5, fill: "#232c36", "font-weight": 600 }, svg);
      lt.textContent = r.label;
      const vt = el("text", { x: x(r.value) + 8, y: cy + rowH / 2 + 4, "font-size": 12, fill: color, "font-weight": 700 }, svg);
      vt.textContent = r.value.toFixed(1) + "%";
    });

    // benchmark line
    el("line", { x1: x(opts.benchmark), x2: x(opts.benchmark), y1: m.t - 2, y2: H - m.b + 4, stroke: "#16324f", "stroke-width": 1.6, "stroke-dasharray": "5 4" }, svg);
    const bt = el("text", { x: x(opts.benchmark), y: H - m.b + 22, "text-anchor": "middle", "font-size": 11, fill: "#16324f", "font-weight": 700 }, svg);
    bt.textContent = opts.benchLabel || (opts.benchmark + "%");
  }

  /* re-render hooks */
  const renderers = [];
  function register(fn) { renderers.push(fn); fn(); }
  let rT;
  window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => renderers.forEach(fn => fn()), 160); });
  document.addEventListener("langchange", () => renderers.forEach(fn => fn()));

  return { forest, dose, lines, rvBars, register, COLORS };
})();
