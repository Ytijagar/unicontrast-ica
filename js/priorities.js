// Feature 5: Priority & Trade-Off Weighting Tool
// Owner: Adham Ayman (19001798)

document.addEventListener("DOMContentLoaded", () => {
  const FACTORS = ["cost", "eligibility", "location", "programs"];
  const STORAGE_KEY = "unicontrast_priority_weights_v1";

  const DEFAULT_WEIGHTS = {
    cost: 40,
    eligibility: 30,
    location: 20,
    programs: 10
  };

  const LABELS = {
    cost: "Cost",
    eligibility: "Eligibility",
    location: "Location",
    programs: "Programs"
  };

  const TRADE_OFFS = {
    cost: "Prioritizes lower tuition & living costs over campus prestige.",
    eligibility: "Prioritizes achievable entry thresholds over selective tracks.",
    location: "Prioritizes preferred city & setting over lower fees.",
    programs: "Prioritizes specialized academic tracks over lower cost."
  };

  const SLICE_COLORS = {
    cost: "#244F82",
    eligibility: "#527DAA",
    location: "#8CA9C8",
    programs: "#B9CBDD"
  };

  const UNIVERSITIES = [
    { name: "Cairo University", cost: 85, eligibility: 90, location: 80, programs: 95 },
    { name: "Ain Shams University", cost: 90, eligibility: 85, location: 85, programs: 88 },
    { name: "Alexandria University", cost: 80, eligibility: 80, location: 95, programs: 85 },
    { name: "German International University (GIU)", cost: 72, eligibility: 84, location: 88, programs: 94 }
  ];

  // Mobile sidebar toggle
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  function sanitizeWeight(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  function loadWeights() {
    const params = new URLSearchParams(window.location.search);
    const hasQuery = FACTORS.some((key) => params.has(key));

    if (hasQuery) {
      const fromUrl = {};
      FACTORS.forEach((key) => {
        fromUrl[key] = sanitizeWeight(params.get(key));
      });
      return fromUrl;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved === "object") {
        const fromStorage = {};
        FACTORS.forEach((key) => {
          fromStorage[key] = sanitizeWeight(saved[key]);
        });
        return fromStorage;
      }
    } catch (err) {
      // Ignore storage read errors
    }

    return { ...DEFAULT_WEIGHTS };
  }

  function persistWeights(weights) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(weights));
    } catch (err) {
      // Ignore storage write errors
    }
  }

  function buildQueryString(weights) {
    const params = new URLSearchParams();
    FACTORS.forEach((key) => params.set(key, String(weights[key])));
    return params.toString();
  }

  // =========================================================
  // PAGE 1: SET YOUR PRIORITIES (pages/priorities.html)
  // =========================================================
  const pieChart = document.getElementById("priority-chart");
  if (pieChart) {
    const errorBox = document.getElementById("errorBox");
    const totalEl = document.getElementById("total");
    const messageEl = document.getElementById("priority-message");
    const calculateBtn = document.getElementById("calculate-btn");
    const resetBtn = document.getElementById("reset-btn");

    const initialWeights = loadWeights();
    FACTORS.forEach((key) => {
      const input = document.getElementById(key);
      if (input) input.value = String(initialWeights[key]);
    });

    function showError(text) {
      if (!errorBox) return;
      errorBox.textContent = text;
      errorBox.style.display = "block";
    }

    function hideError() {
      if (!errorBox) return;
      errorBox.textContent = "";
      errorBox.style.display = "none";
    }

    function getCurrentSliderWeights() {
      const weights = {};
      FACTORS.forEach((key) => {
        const input = document.getElementById(key);
        weights[key] = input ? sanitizeWeight(input.value) : 0;
      });
      return weights;
    }

    function renderPrioritiesUI() {
      const weights = getCurrentSliderWeights();
      const total = FACTORS.reduce((sum, key) => sum + weights[key], 0);

      // Update numbers next to sliders and in chart legend
      FACTORS.forEach((key) => {
        const valueLabel = document.getElementById(`${key}-value`);
        const legendLabel = document.getElementById(`chart-${key}`);
        if (valueLabel) valueLabel.textContent = `${weights[key]}%`;
        if (legendLabel) legendLabel.textContent = `${weights[key]}%`;
      });

      if (totalEl) {
        totalEl.textContent = `${total}%`;
        totalEl.style.color = total === 100 ? "var(--teal)" : "var(--error)";
      }

      // Validation & status messaging
      if (total === 0) {
        showError("Set at least one priority weight above 0 to rank universities.");
        if (messageEl) messageEl.textContent = "All weights are 0%. Increase sliders to reach 100%.";
        if (calculateBtn) calculateBtn.disabled = true;
      } else if (total < 100) {
        hideError();
        if (messageEl) {
          messageEl.textContent = `Current total is ${total}%. Add ${100 - total}% more to reach 100%.`;
        }
        if (calculateBtn) calculateBtn.disabled = true;
      } else if (total > 100) {
        showError(`Total is ${total}%. Reduce weights by ${total - 100}% so the total equals 100%.`);
        if (messageEl) messageEl.textContent = "Weights must stay within 100% total before viewing rankings.";
        if (calculateBtn) calculateBtn.disabled = true;
      } else {
        hideError();
        if (messageEl) messageEl.textContent = "Your priorities total 100% and are ready!";
        if (calculateBtn) calculateBtn.disabled = false;
      }

      // Update pie chart slices proportionally
      if (total === 0) {
        pieChart.style.background = "#E5EAF0";
      } else {
        const scale = total > 100 ? 360 / total : 3.6;
        let angle = 0;
        const stops = [];

        FACTORS.forEach((key) => {
          const w = weights[key];
          if (w > 0) {
            const nextAngle = angle + w * scale;
            stops.push(`${SLICE_COLORS[key]} ${angle.toFixed(1)}deg ${nextAngle.toFixed(1)}deg`);
            angle = nextAngle;
          }
        });

        if (total < 100) {
          stops.push(`#E5EAF0 ${angle.toFixed(1)}deg 360deg`);
        }

        pieChart.style.background = `conic-gradient(${stops.join(", ")})`;
      }

      persistWeights(weights);
    }

    FACTORS.forEach((key) => {
      const input = document.getElementById(key);
      if (!input) return;
      input.addEventListener("input", renderPrioritiesUI);
      input.addEventListener("change", renderPrioritiesUI);
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        FACTORS.forEach((key) => {
          const input = document.getElementById(key);
          if (input) input.value = String(DEFAULT_WEIGHTS[key]);
        });
        hideError();
        renderPrioritiesUI();
      });
    }

    if (calculateBtn) {
      calculateBtn.addEventListener("click", () => {
        const weights = getCurrentSliderWeights();
        const total = FACTORS.reduce((sum, key) => sum + weights[key], 0);

        if (total === 0) {
          showError("Set at least one priority weight above 0 to rank universities.");
          return;
        }
        if (total !== 100) {
          showError(`Total is ${total}%. Adjust weights to equal 100% before viewing rankings.`);
          return;
        }

        persistWeights(weights);
        window.location.href = `university-rankings.html?${buildQueryString(weights)}`;
      });
    }

    renderPrioritiesUI();
  }

  // =========================================================
  // PAGE 2: UNIVERSITY RANKINGS (pages/university-rankings.html)
  // =========================================================
  const rankingsContainer = document.getElementById("rankings-container");
  if (rankingsContainer) {
    const weights = loadWeights();
    const totalWeight = FACTORS.reduce((sum, key) => sum + weights[key], 0);
    const rankingsError = document.getElementById("rankings-error");
    const editLink = document.getElementById("edit-priorities");
    const selectedPriorities = document.getElementById("selected-priorities");
    const comparisonBody = document.getElementById("comparison-body");

    if (editLink) {
      editLink.href = `priorities.html?${buildQueryString(weights)}`;
    }

    if (selectedPriorities) {
      selectedPriorities.innerHTML = FACTORS
        .map((key) => `<span class="badge badge-teal">${LABELS[key]}: ${weights[key]}%</span>`)
        .join(" ");
    }

    if (totalWeight === 0) {
      if (rankingsError) {
        rankingsError.textContent = "Set at least one priority weight above 0 to rank universities.";
        rankingsError.style.display = "block";
      }
      rankingsContainer.innerHTML = "";
      return;
    }

    const ranked = UNIVERSITIES.map((uni) => {
      let weightedSum = 0;
      let topKey = "cost";
      let topContribution = -1;

      FACTORS.forEach((key) => {
        const contribution = uni[key] * weights[key];
        weightedSum += contribution;
        if (contribution > topContribution) {
          topContribution = contribution;
          topKey = key;
        }
      });

      return {
        ...uni,
        match: Math.round(weightedSum / totalWeight),
        topLabel: LABELS[topKey],
        tradeOff: TRADE_OFFS[topKey]
      };
    }).sort((a, b) => b.match - a.match);

    rankingsContainer.innerHTML = ranked
      .map(
        (uni, idx) => `
          <div class="card university-card">
            <div class="university-card-header">
              <div>
                <span class="badge badge-teal">#${idx + 1}</span>
                <h2>${uni.name}</h2>
                <p class="subtitle"><strong>Top strength:</strong> ${uni.topLabel} &middot; ${uni.tradeOff}</p>
              </div>
              <div class="match-score">
                <strong>${uni.match}%</strong>
                <span>Match</span>
              </div>
            </div>
            <div class="factor-grid">
              <div class="factor-item"><span>Cost</span><strong>${uni.cost}%</strong></div>
              <div class="factor-item"><span>Eligibility</span><strong>${uni.eligibility}%</strong></div>
              <div class="factor-item"><span>Location</span><strong>${uni.location}%</strong></div>
              <div class="factor-item"><span>Programs</span><strong>${uni.programs}%</strong></div>
            </div>
          </div>
        `
      )
      .join("");

    if (comparisonBody) {
      comparisonBody.innerHTML = ranked
        .map(
          (uni, idx) => `
            <tr>
              <td>#${idx + 1}</td>
              <td><strong>${uni.name}</strong></td>
              <td>${uni.cost}%</td>
              <td>${uni.eligibility}%</td>
              <td>${uni.location}%</td>
              <td>${uni.programs}%</td>
              <td><strong>${uni.match}%</strong></td>
            </tr>
          `
        )
        .join("");
    }
  }
});
