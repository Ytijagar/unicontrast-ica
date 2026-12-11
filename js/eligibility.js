// Feature 4: Admission Requirements & Eligibility Checker
// Owner: Omar Faramawy (16007380)

const PROGRAMS = [
  {
    name: "Cairo University",
    minScore: 82,
    docs: [
      "High school certificate / transcript",
      "National ID or passport",
      "Admission application form"
    ]
  },
  {
    name: "Ain Shams University",
    minScore: 78,
    docs: [
      "High school certificate / transcript",
      "Placement test registration",
      "Personal ID & photos"
    ]
  },
  {
    name: "Alexandria University",
    minScore: 80,
    docs: [
      "Official transcripts",
      "Proof of math/science background",
      "Valid ID or passport"
    ]
  },
  {
    name: "German International University (GIU)",
    minScore: 86,
    docs: [
      "Certified high school diploma",
      "English proficiency proof",
      "Statement / interview prep"
    ]
  }
];

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const scoreInput = document.getElementById("scoreInput");
const uniFocus = document.getElementById("uniFocus");
const checkBtn = document.getElementById("checkBtn");
const eligibleOnly = document.getElementById("eligibleOnly");
const errorBox = document.getElementById("errorBox");
const resultsWrap = document.getElementById("resultsWrap");
const eligibilityBody = document.getElementById("eligibilityBody");
const eligibilitySummary = document.getElementById("eligibilitySummary");
const docsCard = document.getElementById("docsCard");
const docsHeading = document.getElementById("docsHeading");
const docList = document.getElementById("docList");
const docProgress = document.getElementById("docProgress");

let hasChecked = false;

if (resultsWrap) {
  resultsWrap.style.display = "none";
}
if (docsCard) {
  docsCard.style.display = "none";
}

if (menuToggle && sidebar) {
  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}

uniFocus.add(new Option("-- Choose University --", ""));
PROGRAMS.forEach((prog) => {
  uniFocus.add(new Option(prog.name, prog.name));
});

function showError(message) {
  errorBox.textContent = message;
  errorBox.style.display = "block";
  resultsWrap.style.display = "none";
  docsCard.style.display = "none";
  eligibilitySummary.textContent = "";
}

function updateDocProgress() {
  const boxes = docList.querySelectorAll('input[type="checkbox"]');
  const checked = Array.from(boxes).filter((cb) => cb.checked).length;
  docProgress.textContent = `Documents ready: ${checked} of ${boxes.length}`;
}

function renderDocuments(selectedName) {
  const prog = PROGRAMS.find((item) => item.name === selectedName);
  if (!prog) {
    docsCard.style.display = "none";
    return;
  }

  docsCard.style.display = "block";
  docsHeading.textContent = `Required Documents — ${prog.name} (Min: ${prog.minScore}%)`;
  docList.innerHTML = prog.docs
    .map(
      (doc, idx) => `
        <label style="display: flex; align-items: center; gap: 8px; margin: 8px 0; cursor: pointer;">
          <input type="checkbox" class="doc-check" data-doc-index="${idx}" />
          <span>${doc}</span>
        </label>
      `
    )
    .join("");

  docList.querySelectorAll(".doc-check").forEach((cb) => {
    cb.addEventListener("change", updateDocProgress);
  });
  updateDocProgress();
}

function renderEligibility() {
  const rawValue = scoreInput.value.trim();
  const score = Number(rawValue);

  if (rawValue === "" || Number.isNaN(score) || score < 0 || score > 100) {
    showError("Enter a score within the valid range (0 to 100).");
    return;
  }

  hasChecked = true;
  errorBox.style.display = "none";
  resultsWrap.style.display = "block";

  const onlyEligible = eligibleOnly.checked;
  const eligibleCount = PROGRAMS.filter((p) => score >= p.minScore).length;
  const filtered = PROGRAMS.filter((p) => (!onlyEligible ? true : score >= p.minScore));

  eligibilitySummary.textContent = `${filtered.length} shown · ${eligibleCount} of ${PROGRAMS.length} eligible at ${score}%`;

  if (filtered.length === 0) {
    eligibilityBody.innerHTML = `
      <tr>
        <td colspan="4">No universities meet this threshold for ${score}%.</td>
      </tr>
    `;
  } else {
    eligibilityBody.innerHTML = filtered
      .map((prog) => {
        const isEligible = score >= prog.minScore;
        const diff = (score - prog.minScore).toFixed(1);
        const marginText = isEligible ? `+${diff}% above` : `${diff}% below`;
        const badge = isEligible
          ? '<span class="badge badge-teal">Eligible</span>'
          : '<span class="badge badge-amber">Check Threshold</span>';

        return `
          <tr>
            <td><strong>${prog.name}</strong></td>
            <td>${prog.minScore}%</td>
            <td>${marginText}</td>
            <td>${badge}</td>
          </tr>
        `;
      })
      .join("");
  }

  renderDocuments(uniFocus.value);
}

checkBtn.addEventListener("click", renderEligibility);

eligibleOnly.addEventListener("change", () => {
  if (hasChecked) {
    renderEligibility();
  }
});
