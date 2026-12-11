// Feature 1: Side-by-Side University Contrast Matrix
// Owner: Ahmed Adel (16003910)

const UNIVERSITIES = {
  "Cairo University": {
    tuition: "EGP 85,000 / year",
    city: "Giza (Urban)",
    focus: "Computer Science",
    length: "4 years",
    strength: "Research & broad academic heritage"
  },
  "Ain Shams University": {
    tuition: "EGP 72,000 / year",
    city: "Cairo (Urban)",
    focus: "Computer Science",
    length: "4 years",
    strength: "Industry links & lower annual fee"
  },
  "Alexandria University": {
    tuition: "EGP 78,000 / year",
    city: "Alexandria (Coastal)",
    focus: "Software Engineering",
    length: "4 years",
    strength: "Coastal campus & focused software track"
  }
};

const CRITERIA = [
  { key: "tuition", label: "Annual Tuition" },
  { key: "city", label: "Campus City & Setting" },
  { key: "focus", label: "Degree Focus" },
  { key: "length", label: "Program Length" },
  { key: "strength", label: "Primary Strength" }
];

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const selectA = document.getElementById("uniA");
const selectB = document.getElementById("uniB");
const compareBtn = document.getElementById("compareBtn");
const contrastsOnly = document.getElementById("contrastsOnly");
const errorBox = document.getElementById("errorBox");
const tableWrap = document.getElementById("tableWrap");
const headA = document.getElementById("headA");
const headB = document.getElementById("headB");
const matrixBody = document.getElementById("matrixBody");
const summaryText = document.getElementById("summaryText");

if (menuToggle && sidebar) {
  menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
}

const names = Object.keys(UNIVERSITIES);
names.forEach((name) => {
  selectA.add(new Option(name, name));
  selectB.add(new Option(name, name));
});
selectA.value = "Cairo University";
selectB.value = "Ain Shams University";

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.style.display = "block";
  tableWrap.style.display = "none";
  summaryText.textContent = "";
}

function renderMatrix() {
  const a = selectA.value;
  const b = selectB.value;
  const onlyDiff = contrastsOnly.checked;

  if (!a || !b) {
    showError("Please select two universities to compare.");
    return;
  }
  if (a === b) {
    showError("Please select two different universities to compare.");
    return;
  }

  errorBox.style.display = "none";
  tableWrap.style.display = "block";
  headA.textContent = a;
  headB.textContent = b;

  const dataA = UNIVERSITIES[a];
  const dataB = UNIVERSITIES[b];
  let diffCount = 0;

  const rows = CRITERIA.filter((item) => {
    const isDifferent = dataA[item.key] !== dataB[item.key];
    if (isDifferent) diffCount++;
    return !onlyDiff || isDifferent;
  });

  summaryText.textContent = `${rows.length} shown · ${diffCount} contrasting criteria`;

  if (rows.length === 0) {
    matrixBody.innerHTML = `
      <tr>
        <td colspan="4">No contrasting attributes found for this pair.</td>
      </tr>
    `;
    return;
  }

  matrixBody.innerHTML = rows
    .map((item) => {
      const valA = dataA[item.key];
      const valB = dataB[item.key];
      const isDiff = valA !== valB;
      const badge = isDiff
        ? '<span class="badge badge-amber">Contrast</span>'
        : '<span class="badge badge-teal">Same</span>';

      return `
        <tr>
          <td><strong>${item.label}</strong></td>
          <td>${valA}</td>
          <td>${valB}</td>
          <td>${badge}</td>
        </tr>
      `;
    })
    .join("");
}

compareBtn.addEventListener("click", renderMatrix);
selectA.addEventListener("change", renderMatrix);
selectB.addEventListener("change", renderMatrix);
contrastsOnly.addEventListener("change", renderMatrix);

renderMatrix();
