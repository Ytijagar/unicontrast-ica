

document.addEventListener("DOMContentLoaded", () => {
  const ids = ["cost", "eligibility", "location", "programs"];

  const labels = {
    cost: "Cost",
    eligibility: "Eligibility",
    location: "Location",
    programs: "Programs"
  };

  const tradeOffNotes = {
    cost: "Higher weight favors lower tuition & living cost; trade-off is potential campus/program compromises.",
    eligibility: "Higher weight favors accessible entry thresholds; trade-off is potentially narrower program prestige.",
    location: "Higher weight favors preferred city/setting; trade-off is potentially higher cost or stricter entry.",
    programs: "Higher weight favors specialized tracks; trad…
[10:26 PM, 12/11/2026] Ahmed 3adel: // Feature 5: Priority & Trade-Off Weighting Tool
// Owner: Adham Ayman (19001798)

document.addEventListener("DOMContentLoaded", () => {
  const ids = ["cost", "eligibility", "location", "programs"];

  const labels = {
    cost: "Cost",
    eligibility: "Eligibility",
    location: "Location",
    programs: "Programs"
  };

  const tradeOffNotes = {
    cost: "Higher weight favors lower tuition & living cost; trade-off is potential campus/program compromises.",
    eligibility: "Higher weight favors accessible entry thresholds; trade-off is potentially narrower program prestige.",
    location: "Higher weight favors preferred city/setting; trade-off is potentially higher cost or stricter entry.",
    programs: "Higher weight favors specialized tracks; trade-off is potentially stricter admission or higher fees."
  };

  const colors = ["#244F82", "#527DAA", "#8CA9C8", "#B9CBDD"];

  const universities = [
    { name: "Cairo University", cost: 85, eligibility: 90, location: 80, programs: 95 },
    { name: "Ain Shams University", cost: 90, eligibility: 85, location: 85, programs: 88 },
    { name: "Alexandria University", cost: 80, eligibility: 80, location: 95, programs: 85 }
  ];

  const defaultWeights = { cost: 40, eligibility: 30, location: 20, programs: 10 };

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  function clampWeight(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 0;
    return Math.min(100, Math.max(0, Math.round(num)));
  }

  function getWeights() {
    const params = new URLSearchParams(window.location.search);
    const weights = {};
    ids.forEach((id) => {
      weights[id] = params.has(id) ? clampWeight(params.get(id)) : defaultWeights[id];
    });
    return weights;
  }

  function makeQuery(weights) {
    const params = new URLSearchParams();
    ids.forEach((id) => {
      params.set(id, String(weights[id]));
    });
    return params.toString();
  }

  // SCREEN 1: SET YOUR PRIORITIES
  const chart = document.getElementById("priority-chart");
  if (chart) {
    const errorBox = document.getElementById("errorBox");
    const weights = getWeights();

    ids.forEach((id) => {
      const slider = document.getElementById(id);
      if (slider) {
        slider.value = String(weights[id]);
      }
    });

    function showWeightError(msg) {
      if (errorBox) {
        errorBox.textContent = msg;
        errorBox.style.display = "block";
      }
    }

    function clearWeightError() {
      if (errorBox) {
        errorBox.textContent = "";
        errorBox.style.display = "none";
      }
    }

    function updatePage() {
      const currentWeights = {};
      let total = 0;

      ids.forEach((id) => {
        const slider = document.getElementById(id);
        if (!slider) return;
        currentWeights[id] = clampWeight(slider.value);
        total += currentWeights[id];

        const valueEl = document.getElementById(${id}-value);
        const chartLabelEl = document.getElementById(chart-${id});
        if (valueEl) valueEl.textContent = ${currentWeights[id]}%;
        if (chartLabelEl) chartLabelEl.textContent = ${currentWeights[id]}%;
      });

      const totalElement = document.getElementById("total");
      const message = document.getElementById("priority-message");
      const calculateButton = document.getElementById("calculate-btn");

      if (totalElement) totalElement.textContent = ${total}%;

      if (total === 0) {
        showWeightError("Set at least one priority weight above 0 to rank universities.");
        if (message) message.textContent = "Weights must total 100% and cannot all be 0.";
        if (calculateButton) calculateButton.disabled = true;
      } else if (total === 100) {
        clearWeightError();
        if (message) message.textContent = "Your priorities are ready!";
        if (calculateButton) calculateButton.disabled = false;
      } else {
        clearWeightError();
        if (message) message.textContent = Current total is ${total}%. Adjust weights to equal 100%.;
        if (calculateButton) calculateButton.disabled = true;
      }

      let currentDeg = 0;
      const sections = [];

      ids.forEach((id, index) => {
        const w = currentWeights[id] || 0;
        const nextDeg = currentDeg + w * 3.6;
        if (w > 0) {
          sections.push(${colors[index]} ${currentDeg}deg ${nextDeg}deg);
        }
        currentDeg = nextDeg;
      });

      if (total < 100) {
        sections.push(#E5EAF0 ${currentDeg}deg 360deg);
      }

      chart.style.background = conic-gradient(${sections.join(", ")});
    }

    ids.forEach((id) => {
      const slider = document.getElementById(id);
      if (!slider) return;

      slider.addEventListener("input", () => {
        const raw = Number(slider.value);
        if (raw < 0 || raw > 100) {
          showWeightError("Weights must stay within the allowed range (0–100).");
        }

        let otherTotal = 0;
        ids.forEach((otherId) => {
          if (otherId !== id) {
            const otherSlider = document.getElementById(otherId);
            if (otherSlider) otherTotal += clampWeight(otherSlider.value);
          }
        });

        const clamped = clampWeight(slider.value);
        slider.value = String(Math.min(clamped, Math.max(0, 100 - otherTotal)));
        updatePage();
      });
    });

    const calculateButton = document.getElementById("calculate-btn");
    if (calculateButton) {
      calculateButton.addEventListener("click", () => {
        const currentWeights = {};
        ids.forEach((id) => {
          const slider = document.getElementById(id);
          currentWeights[id] = slider ? clampWeight(slider.value) : 0;
        });
        const total = Object.values(currentWeights).reduce((sum, v) => sum + v, 0);

        if (total === 0) {
          showWeightError("Set at least one priority weight above 0 to rank universities.");
          return;
        }
        if (total === 100) {
          window.location.href = university-rankings.html?${makeQuery(currentWeights)};
        }
      });
    }

    const resetButton = document.getElementById("reset-btn");
    if (resetButton) {
      resetButton.addEventListener("click", () => {
        ids.forEach((id) => {
          const slider = document.getElementById(id);
          if (slider) slider.value = String(defaultWeights[id]);
        });
        clearWeightError();
        updatePage();
      });
    }

    updatePage();
  }

  // SCREEN 2: UNIVERSITY RANKINGS
  const rankingsContainer = document.getElementById("rankings-container");
  if (rankingsContainer) {
    const weights = getWeights();
    const totalWeight = ids.reduce((sum, id) => sum + weights[id], 0);
    const rankingsError = document.getElementById("rankings-error");
    const editLink = document.getElementById("edit-priorities");

    if (editLink) {
      editLink.href = priorities.html?${makeQuery(weights)};
    }

    const selectedPriorities = document.getElementById("selected-priorities");
    if (selectedPriorities) {
      selectedPriorities.innerHTML = ids
        .map((id) => <span class="badge badge-teal">${labels[id]}: ${weights[id]}%</span>)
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

    const results = universities.map((uni) => {
      let totalScore = 0;
      let strongestFactor = labels.cost;
      let strongestId = "cost";
      let highestContribution = -1;

      ids.forEach((id) => {
        const contribution = uni[id] * weights[id];
        totalScore += contribution;
        if (contribution > highestContribution) {
          highestContribution = contribution;
          strongestFactor = labels[id];
          strongestId = id;
        }
      });

      return {
        ...uni,
        match: Math.round(totalScore / Math.max(1, totalWeight)),
        strongestFactor,
        tradeOffNote: tradeOffNotes[strongestId]
      };
    });

    results.sort((a, b) => b.match - a.match);

    rankingsContainer.innerHTML = results
      .map(
        (uni, index) => `
          <div class="card university-card">
            <div class="university-card-header">
              <div>
                <span class="badge badge-teal">#${index + 1}</span>
                <h2>${uni.name}</h2>
                <p class="subtitle"><strong>Top strength:</strong> ${uni.strongestFactor} &middot; ${uni.tradeOffNote}</p>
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

    const comparisonBody = document.getElementById("comparison-body");
    if (comparisonBody) {
      comparisonBody.innerHTML = results
        .map(
          (uni, index) => `
            <tr>
              <td>#${index + 1}</td>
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
