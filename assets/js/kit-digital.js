/* ============================================================
   Kit Digital page — data straight from the paper's tables
   (Gil-Ocaña, García-Bernabeu & de Pedraza, 2026,
   doi:10.21203/rs.3.rs-9912144/v1) + page interactivity.
   ============================================================ */
(function () {

  /* Table 2 — ATE by outcome and horizon (+ % positive CATEs, Table 3) */
  const ATE = [
    { o: "o_rev", hz: "hz1_short", est: 0.0229, se: 0.0209, p: 0.273, pos: 86.4 },
    { o: "o_rev", hz: "hz2_short", est: 0.0285, se: 0.0225, p: 0.206, pos: 85.7 },
    { o: "o_va",  hz: "hz1_short", est: 0.0190, se: 0.0209, p: 0.363, pos: 85.3 },
    { o: "o_va",  hz: "hz2_short", est: 0.0286, se: 0.0250, p: 0.253, pos: 83.6 },
    { o: "o_emp", hz: "hz1_short", est: 0.0265, se: 0.0150, p: 0.078, pos: 87.0 },
    { o: "o_emp", hz: "hz2_short", est: 0.0435, se: 0.0169, p: 0.010, pos: 92.9 }
  ];

  /* Table 5 (lower panel) — group average effects by size segment.
     stars: 0 = n.s., 2 = p<0.05, 3 = p<0.01 (as reported) */
  const SEG = {
    h1: {
      micro: [{ est: 0.055, se: 0.039, stars: 0 }, { est: 0.038, se: 0.040, stars: 0 }, { est: 0.050, se: 0.025, stars: 2 }],
      small: [{ est: 0.032, se: 0.022, stars: 0 }, { est: 0.027, se: 0.022, stars: 0 }, { est: 0.039, se: 0.017, stars: 2 }],
      med:   [{ est: 0.012, se: 0.016, stars: 0 }, { est: 0.011, se: 0.016, stars: 0 }, { est: 0.015, se: 0.012, stars: 0 }]
    },
    h2: {
      micro: [{ est: 0.039, se: 0.040, stars: 0 }, { est: 0.059, se: 0.048, stars: 0 }, { est: 0.072, se: 0.027, stars: 3 }],
      small: [{ est: 0.039, se: 0.024, stars: 0 }, { est: 0.039, se: 0.026, stars: 0 }, { est: 0.059, se: 0.018, stars: 3 }],
      med:   [{ est: 0.020, se: 0.017, stars: 0 }, { est: 0.017, se: 0.018, stars: 0 }, { est: 0.029, se: 0.014, stars: 2 }]
    }
  };
  const SEG_OUTCOMES = ["o_rev", "o_va", "o_emp"];

  /* Table 6 — robustness values (RV, %) for unobserved confounding */
  const RV = [
    { o: "o_rev", hz: "hz1_short", rv: 2.2 },
    { o: "o_rev", hz: "hz2_short", rv: 2.5 },
    { o: "o_va",  hz: "hz1_short", rv: 1.6 },
    { o: "o_va",  hz: "hz2_short", rv: 2.1 },
    { o: "o_emp", hz: "hz1_short", rv: 3.1 },
    { o: "o_emp", hz: "hz2_short", rv: 4.5 }
  ];

  /* Table 7 — three estimators (stars as reported) */
  const ALT = {
    forest: [
      { est: 0.023, se: 0.021, stars: 0 }, { est: 0.028, se: 0.023, stars: 0 },
      { est: 0.019, se: 0.021, stars: 0 }, { est: 0.029, se: 0.025, stars: 0 },
      { est: 0.026, se: 0.015, stars: 1 }, { est: 0.043, se: 0.017, stars: 2 }
    ],
    mdid: [
      { est: 0.007, se: 0.005, stars: 0 }, { est: 0.026, se: 0.006, stars: 3 },
      { est: 0.014, se: 0.006, stars: 2 }, { est: 0.021, se: 0.006, stars: 3 },
      { est: 0.024, se: 0.004, stars: 3 }, { est: 0.029, se: 0.005, stars: 3 }
    ],
    did: [
      { est: 0.009, se: 0.004, stars: 2 }, { est: 0.009, se: 0.005, stars: 1 },
      { est: 0.003, se: 0.005, stars: 0 }, { est: 0.008, se: 0.005, stars: 0 },
      { est: 0.005, se: 0.003, stars: 0 }, { est: 0.014, se: 0.004, stars: 3 }
    ]
  };

  let hz = "h2";

  function specLabel(o, hzKey) { return t(o) + " · " + t(hzKey); }

  /* ---------------- charts ---------------- */
  function renderATE() {
    const elc = document.getElementById("chart-ate");
    if (!elc) return;
    Charts.forest(elc, {
      series: [{
        name: "ATE",
        rows: ATE.map(r => ({ label: specLabel(r.o, r.hz), est: r.est, se: r.se, p: r.p, unit: "log" }))
      }],
      xlabel: t("xlabel_ate"),
      estName: "ATE"
    });
    /* % positive bars */
    const pb = document.getElementById("pos-bars");
    pb.innerHTML = "";
    ATE.forEach(r => {
      const row = document.createElement("div");
      row.className = "pos-row";
      row.innerHTML =
        `<span>${specLabel(r.o, r.hz)}</span>` +
        `<div class="pos-track"><div class="pos-fill" style="width:${r.pos}%"></div></div>` +
        `<span class="pos-val">${r.pos.toFixed(1).replace(".", window.LANG === "es" ? "," : ".")}%</span>`;
      pb.appendChild(row);
    });
  }

  function renderSeg() {
    const elc = document.getElementById("chart-seg");
    if (!elc) return;
    const d = SEG[hz];
    const mk = (seg) => SEG_OUTCOMES.map((o, i) => Object.assign({ label: t(o), unit: "log" }, d[seg][i]));
    Charts.forest(elc, {
      series: [
        { name: t("seg_micro"), color: "#0e7c66", rows: mk("micro") },
        { name: t("seg_small"), color: "#16324f", rows: mk("small") },
        { name: t("seg_med"),   color: "#9aa3ad", rows: mk("med") }
      ],
      xlabel: t("xlabel_ate"),
      estName: "ATE"
    });
    document.getElementById("seg-legend").innerHTML =
      `<span><i style="background:#0e7c66"></i>${t("seg_micro")}</span>` +
      `<span><i style="background:#16324f"></i>${t("seg_small")}</span>` +
      `<span><i style="background:#9aa3ad"></i>${t("seg_med")}</span>`;
  }

  function renderRV() {
    const elc = document.getElementById("chart-rv");
    if (!elc) return;
    Charts.rvBars(elc, {
      rows: RV.map(r => ({
        label: specLabel(r.o, r.hz),
        value: r.rv,
        note: r.rv >= 3 ? t("rv_robust") : t("rv_fragile")
      })),
      benchmark: 3,
      benchLabel: t("rv_bench")
    });
  }

  function renderAlt() {
    const elc = document.getElementById("chart-alt");
    if (!elc) return;
    const labels = ATE.map(r => specLabel(r.o, r.hz));
    const mk = (arr) => arr.map((d, i) => Object.assign({ label: labels[i], unit: "log" }, d));
    Charts.forest(elc, {
      series: [
        { name: t("alt_forest"), color: "#0e7c66", rows: mk(ALT.forest) },
        { name: t("alt_mdid"),   color: "#16324f", rows: mk(ALT.mdid) },
        { name: t("alt_did"),    color: "#c8772d", rows: mk(ALT.did) }
      ],
      xlabel: t("xlabel_ate"),
      estName: "ATE"
    });
    document.getElementById("alt-legend").innerHTML =
      `<span><i style="background:#0e7c66"></i>${t("alt_forest")}</span>` +
      `<span><i style="background:#16324f"></i>${t("alt_mdid")}</span>` +
      `<span><i style="background:#c8772d"></i>${t("alt_did")}</span>`;
  }

  /* ---------------- wiring ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("#hz-seg button").forEach(b => {
      b.addEventListener("click", () => {
        hz = b.dataset.hz;
        document.querySelectorAll("#hz-seg button").forEach(x => x.classList.toggle("active", x === b));
        renderSeg();
      });
    });

    document.querySelectorAll(".copy-btn").forEach(b => {
      b.addEventListener("click", () => {
        const text = document.getElementById(b.dataset.copy).textContent.trim();
        navigator.clipboard.writeText(text).then(() => {
          b.textContent = t("btn_copied");
          setTimeout(() => { b.textContent = t("btn_copy"); }, 1600);
        });
      });
    });

    Charts.register(renderATE);
    Charts.register(renderSeg);
    Charts.register(renderRV);
    Charts.register(renderAlt);
  });
})();
