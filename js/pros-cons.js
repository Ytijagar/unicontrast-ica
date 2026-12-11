// Feature 7: Pros, Cons & Dealbreakers Comparison
// Owner: Marwan Walid (19002492)

const INITIAL_NOTES = {
  "Cairo University": [
    { id: 1, type: "Pro", text: "Strong research reputation and broad alumni network" },
    { id: 2, type: "Con", text: "Heavy commuting traffic around campus" }
  ],
  "Ain Shams University": [
    { id: 3, type: "Pro", text: "Lower annual tuition compared to private options" },
    { id: 4, type: "Dealbreaker", text: "Cannot exceed 75,000 EGP annual budget cap" }
  ],
  "Alexandria University": [
    { id: 5, type: "Pro", text: "Coastal city environment and focused software track" }
  ]
};

let nextId = 100;
const notesByUni = structuredClone
  ? structuredClone(INITIAL_NOTES)
  : JSON.parse(JSON.stringify(INITIAL_NOTES));

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const uniSelect = document.getElementById("uniSelect");
const noteType = document.getElementById("noteType");
const typeFilter = document.getElementById("typeFilter");
const noteInput = document.getElementById("noteInput");
const notesSummary = document.getElementById("notesSummary");
const errorBox = document.getElementById("errorBox");
const notesWrap = document.getElementById("notesWrap");
const notesBody = document.getElementById("notesBody");

if (menuToggle && sidebar) {
  menuToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
}

Object.keys(notesByUni).forEach((uni) => {
  uniSelect.add(new Option(uni, uni));
});
uniSelect.value = Object.keys(notesByUni)[0];

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.style.display = "block";
}

function clearError() {
  errorBox.textContent = "";
  errorBox.style.display = "none";
}

function badgeClass(type) {
  if (type === "Dealbreaker") return "badge badge-amber";
  if (type === "Pro") return "badge badge-teal";
  return "badge";
}

function renderNotes() {
  const uni = uniSelect.value;
  const filter = typeFilter.value;
  const allUniNotes = notesByUni[uni] || [];

  const filtered = allUniNotes.filter((item) => {
    if (filter === "All") return true;
    if (filter === "Pros") return item.type === "Pro";
    if (filter === "Cons") return item.type === "Con";
    if (filter === "Dealbreakers") return item.type === "Dealbreaker";
    return true;
  });

  notesSummary.textContent = `${filtered.length} shown · ${allUniNotes.length} total notes for ${uni}`;

  if (filtered.length === 0) {
    const emptyText =
      filter === "Dealbreakers"
        ? "No dealbreakers recorded yet."
        : `No ${filter.toLowerCase()} notes recorded for ${uni}.`;
    notesBody.innerHTML = `
      <tr>
        <td colspan="3">${emptyText}</td>
      </tr>
    `;
    return;
  }

  notesBody.innerHTML = filtered
    .map(
      (item) => `
        <tr>
          <td><span class="${badgeClass(item.type)}">${item.type}</span></td>
          <td>${item.text}</td>
          <td>
            <button type="button" class="secondary-button" data-delete-id="${item.id}">
              Remove
            </button>
          </td>
        </tr>
      `
    )
    .join("");
}

noteInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();

  const cleaned = noteInput.value.trim();
  if (!cleaned) {
    showError("Please enter a note before adding.");
    return;
  }

  clearError();
  const uni = uniSelect.value;
  notesByUni[uni].push({
    id: nextId++,
    type: noteType.value,
    text: cleaned
  });
  noteInput.value = "";
  renderNotes();
});

noteInput.addEventListener("input", () => {
  if (noteInput.value.trim()) {
    clearError();
  }
});

notesBody.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-delete-id]");
  if (!btn) return;

  const idToRemove = Number(btn.getAttribute("data-delete-id"));
  const uni = uniSelect.value;
  notesByUni[uni] = (notesByUni[uni] || []).filter((item) => item.id !== idToRemove);
  renderNotes();
});

uniSelect.addEventListener("change", () => {
  clearError();
  renderNotes();
});

typeFilter.addEventListener("change", () => {
  clearError();
  renderNotes();
});

renderNotes();
