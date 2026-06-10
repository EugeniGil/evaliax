/* ============================================================
   Investment subsidies page — data straight from the paper's
   tables (Gil-Ocaña, García-Bernabeu & De Pedraza, 2026,
   doi:10.21203/rs.3.rs-9498631/v1) + page interactivity.
   p = 0.0001 encodes "0.000" (p < 0.001) as reported.
   ============================================================ */
(function () {
  const OUTCOMES = [
    { key: "o_rev",  unit: "log" },
    { key: "o_emp",  unit: "log" },
    { key: "o_va",   unit: "log" },
    { key: "o_solv", unit: "ratio" },
    { key: "o_lev",  unit: "ratio" },
    { key: "o_liq",  unit: "log" },
    { key: "o_fa",   unit: "log" }
  ];

  /* Table 2 — average ATT */
  const MAIN = {
    dr: [
      { est: 0.017,  se: 0.040, p: 0.670 },
      { est: 0.037,  se: 0.030, p: 0.218 },
      { est: 0.010,  se: 0.192, p: 0.960 },
      { est: -0.002, se: 0.003, p: 0.499 },
      { est: 0.011,  se: 0.010, p: 0.243 },
      { est: 0.033,  se: 0.048, p: 0.488 },
      { est: 0.198,  se: 0.056, p: 0.0001 }
    ],
    or: [
      { est: 0.017,  se: 0.038, p: 0.666 },
      { est: 0.036,  se: 0.028, p: 0.201 },
      { est: 0.009,  se: 0.187, p: 0.962 },
      { est: -0.002, se: 0.003, p: 0.481 },
      { est: 0.011,  se: 0.010, p: 0.238 },
      { est: 0.033,  se: 0.046, p: 0.475 },
      { est: 0.199,  se: 0.055, p: 0.0001 }
    ]
  };

  /* Table 3 — by firm size (doubly robust) */
  const SIZE = {
    micro: [
      { est: 0.080,  se: 0.061, p: 0.190 },
      { est: 0.069,  se: 0.034, p: 0.043 },
      { est: 0.050,  se: 0.348, p: 0.886 },
      { est: -0.004, se: 0.005, p: 0.373 },
      { est: 0.029,  se: 0.017, p: 0.078 },
      { est: 0.112,  se: 0.079, p: 0.156 },
      { est: 0.337,  se: 0.112, p: 0.003 }
    ],
    larger: [
      { est: -0.021, se: 0.055, p: 0.704 },
      { est: 0.017,  se: 0.044, p: 0.696 },
      { est: 0.016,  se: 0.249, p: 0.949 },
      { est: 0.000,  se: 0.003, p: 0.979 },
      { est: -0.001, se: 0.012, p: 0.943 },
      { est: -0.016, se: 0.063, p: 0.797 },
      { est: 0.092,  se: 0.055, p: 0.098 }
    ]
  };

  /* Table 4 — dose-response among micro-enterprises [low, med, high] */
  const DOSE = {
    o_rev:  [{ est: 0.028, se: 0.094, p: 0.770 }, { est: 0.020,  se: 0.064, p: 0.756 }, { est: 0.118,  se: 0.060, p: 0.050 }],
    o_emp:  [{ est: 0.031, se: 0.036, p: 0.396 }, { est: 0.038,  se: 0.039, p: 0.319 }, { est: 0.090,  se: 0.053, p: 0.090 }],
    o_va:   [{ est: -0.085, se: 0.519, p: 0.870 }, { est: -0.336, se: 0.404, p: 0.406 }, { est: 0.136, se: 0.233, p: 0.561 }],
    o_solv: [{ est: 0.001, se: 0.005, p: 0.924 }, { est: -0.002, se: 0.005, p: 0.715 }, { est: -0.015, se: 0.010, p: 0.128 }],
    o_lev:  [{ est: 0.056, se: 0.024, p: 0.019 }, { est: -0.014, se: 0.020, p: 0.474 }, { est: 0.029,  se: 0.028, p: 0.290 }],
    o_liq:  [{ est: 0.098, se: 0.097, p: 0.313 }, { est: -0.018, se: 0.104, p: 0.860 }, { est: 0.258,  se: 0.114, p: 0.024 }],
    o_fa:   [{ est: 0.239, se: 0.100, p: 0.017 }, { est: 0.338,  se: 0.136, p: 0.013 }, { est: 0.619,  se: 0.224, p: 0.006 }]
  };

  /* Table 5 — robustness: alternative matching */
  const ROB = {
    nn2: [
      { est: -0.018, se: 0.040, p: 0.653 }, { est: 0.031, se: 0.026, p: 0.227 },
      { est: -0.071, se: 0.172, p: 0.679 }, { est: -0.003, se: 0.003, p: 0.340 },
      { est: 0.010,  se: 0.009, p: 0.293 }, { est: 0.019, se: 0.044, p: 0.674 },
      { est: 0.180,  se: 0.050, p: 0.0001 }
    ],
    nn3: [
      { est: -0.011, se: 0.038, p: 0.769 }, { est: 0.033, se: 0.025, p: 0.191 },
      { est: -0.064, se: 0.162, p: 0.692 }, { est: 0.003, se: 0.005, p: 0.631 },
      { est: 0.008,  se: 0.009, p: 0.393 }, { est: 0.015, se: 0.043, p: 0.719 },
      { est: 0.174,  se: 0.049, p: 0.0001 }
    ],
    mahal: [
      { est: 0.013,  se: 0.048, p: 0.787 }, { est: 0.046, se: 0.020, p: 0.021 },
      { est: -0.088, se: 0.082, p: 0.286 }, { est: -0.005, se: 0.003, p: 0.063 },
      { est: 0.037,  se: 0.012, p: 0.003 }, { est: 0.079, se: 0.056, p: 0.159 },
      { est: 0.219,  se: 0.075, p: 0.003 }
    ]
  };

  /* Table 6 — placebo (fictitious treatment two years earlier) */
  const PLACEBO = [
    { est: 0.058, se: 0.028, p: 0.037 }, { est: 0.018, se: 0.019, p: 0.344 },
    { est: 0.108, se: 0.180, p: 0.547 }, { est: 0.001, se: 0.002, p: 0.746 },
    { est: 0.011, se: 0.013, p: 0.377 }, { est: 0.028, se: 0.040, p: 0.483 },
    { est: 0.052, se: 0.042, p: 0.215 }
  ];

  function rows(data) {
    return data.map((d, i) => Object.assign({ label: t(OUTCOMES[i].key), unit: OUTCOMES[i].unit }, d));
  }

  /* ---------------- state ---------------- */
  let estMode = "dr";
  let doseOutcome = "o_fa";
  let simMode = "naive";

  /* ---------------- DiD simulator (synthetic, illustrative) ---------------- */
  const SIM_YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024];
  const SIM = {
    treated: [0.00, 0.05, 0.10, 0.15, 0.40, 0.45, 0.50],
    naive:   [-0.10, -0.08, -0.06, -0.04, -0.02, 0.00, 0.02],
    matched: [0.00, 0.05, 0.10, 0.15, 0.20, 0.25, 0.30],
    counterfactual: [null, null, null, 0.15, 0.20, 0.25, 0.30]
  };

  function renderSim() {
    const elc = document.getElementById("sim-chart");
    if (!elc) return;
    const series = [
      { name: t("sim_treated"), color: "#0e7c66", values: SIM.treated },
      simMode === "naive"
        ? { name: t("sim_control_naive"), color: "#c8772d", values: SIM.naive }
        : { name: t("sim_control_matched"), color: "#16324f", values: SIM.matched },
      { name: t("sim_cf"), color: "#9aa3ad", dash: true, values: SIM.counterfactual }
    ];
    Charts.lines(elc, { years: SIM_YEARS, series: series, vline: 2022, vlineLabel: t("sim_award") });
    document.getElementById("sim-verdict").innerHTML =
      t(simMode === "naive" ? "sim_verdict_naive" : "sim_verdict_matched");
  }

  /* ---------------- charts ---------------- */
  function renderMain() {
    const elc = document.getElementById("chart-main");
    if (!elc) return;
    Charts.forest(elc, {
      series: [{ name: "ATT", rows: rows(MAIN[estMode]) }],
      xlabel: t("xlabel_att")
    });
  }

  function renderSize() {
    const elc = document.getElementById("chart-size");
    if (!elc) return;
    const sMicro = { name: t("size_micro"), color: "#0e7c66", rows: rows(SIZE.micro) };
    const sLarge = { name: t("size_large"), color: "#9aa3ad", rows: rows(SIZE.larger) };
    Charts.forest(elc, { series: [sMicro, sLarge], xlabel: t("xlabel_att") });
    document.getElementById("size-legend").innerHTML =
      `<span><i style="background:#0e7c66"></i>${t("size_micro")}</span>` +
      `<span><i style="background:#9aa3ad"></i>${t("size_large")}</span>`;
  }

  function renderDose() {
    const elc = document.getElementById("chart-dose");
    if (!elc) return;
    const sel = document.getElementById("dose-outcome");
    /* rebuild selector options in current language */
    const current = doseOutcome;
    sel.innerHTML = "";
    OUTCOMES.forEach(o => {
      const opt = document.createElement("option");
      opt.value = o.key;
      opt.textContent = t(o.key);
      if (o.key === current) opt.selected = true;
      sel.appendChild(opt);
    });
    const d = DOSE[doseOutcome];
    const labels = [["dose_low", "dose_low_sub"], ["dose_med", "dose_med_sub"], ["dose_high", "dose_high_sub"]];
    Charts.dose(elc, {
      points: d.map((p, i) => Object.assign({ label: t(labels[i][0]), sub: t(labels[i][1]), unit: OUTCOMES.find(o => o.key === doseOutcome).unit }, p)),
      ylabel: t("ylabel_att")
    });
  }

  function renderRob() {
    const elc = document.getElementById("chart-rob");
    if (!elc) return;
    Charts.forest(elc, {
      series: [
        { name: t("rob_nn2"), color: "#0e7c66", rows: rows(ROB.nn2) },
        { name: t("rob_nn3"), color: "#16324f", rows: rows(ROB.nn3) },
        { name: t("rob_mahal"), color: "#c8772d", rows: rows(ROB.mahal) }
      ],
      xlabel: t("xlabel_att")
    });
    document.getElementById("rob-legend").innerHTML =
      `<span><i style="background:#0e7c66"></i>${t("rob_nn2")}</span>` +
      `<span><i style="background:#16324f"></i>${t("rob_nn3")}</span>` +
      `<span><i style="background:#c8772d"></i>${t("rob_mahal")}</span>`;
    Charts.forest(document.getElementById("chart-plac"), {
      series: [{ name: "Placebo", rows: rows(PLACEBO) }],
      xlabel: t("xlabel_att")
    });
  }

  /* ---------------- wiring ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    /* tabs */
    const tabs = document.getElementById("res-tabs");
    const panels = { main: "panel-main", size: "panel-size", dose: "panel-dose", rob: "panel-rob" };
    const renderByTab = { main: renderMain, size: renderSize, dose: renderDose, rob: renderRob };
    tabs.querySelectorAll("button").forEach(b => {
      b.addEventListener("click", () => {
        tabs.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
        for (const k in panels) document.getElementById(panels[k]).hidden = (k !== b.dataset.tab);
        renderByTab[b.dataset.tab]();
      });
    });

    /* estimator toggle */
    document.querySelectorAll("#est-seg button").forEach(b => {
      b.addEventListener("click", () => {
        estMode = b.dataset.est;
        document.querySelectorAll("#est-seg button").forEach(x => x.classList.toggle("active", x === b));
        renderMain();
      });
    });

    /* simulator toggle */
    document.querySelectorAll("#sim-seg button").forEach(b => {
      b.addEventListener("click", () => {
        simMode = b.dataset.mode;
        document.querySelectorAll("#sim-seg button").forEach(x => x.classList.toggle("active", x === b));
        renderSim();
      });
    });

    /* dose outcome selector */
    document.getElementById("dose-outcome").addEventListener("change", e => {
      doseOutcome = e.target.value;
      renderDose();
    });

    /* copy citation */
    document.querySelectorAll(".copy-btn").forEach(b => {
      b.addEventListener("click", () => {
        const text = document.getElementById(b.dataset.copy).textContent.trim();
        navigator.clipboard.writeText(text).then(() => {
          b.textContent = t("btn_copied");
          setTimeout(() => { b.textContent = t("btn_copy"); }, 1600);
        });
      });
    });

    /* initial render + re-render on resize/lang via Charts.register */
    Charts.register(renderSim);
    Charts.register(() => {
      /* re-render whichever panel is visible */
      for (const k of ["main", "size", "dose", "rob"]) {
        if (!document.getElementById(panels[k]).hidden) renderByTab[k]();
      }
    });
  });
})();
