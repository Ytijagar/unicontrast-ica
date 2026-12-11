// UniContrast · Feature 8: Final Shortlist
// One script for the Shortlist, Compare and Choose pages.
// Each page has <body data-page="...">, and only that page's code runs.

// ================= Shared: data and saved state =================
// Illustrative universities and example data only.

const UNIVERSITIES = [
  { id: "northbridge", name: "Northbridge University", program: "MSc Data Science", tuition: 24500, rank: 72,   city: "Bristol, UK",    months: 12, degree: "Bachelor's 2:1", ielts: 6.5 },
  { id: "lakeside",    name: "Lakeside University",    program: "MSc Data Science", tuition: 19800, rank: 110,  city: "Leeds, UK",      months: 18, degree: "Bachelor's 2:1", ielts: 6.5 },
  { id: "westhaven",   name: "Westhaven University",   program: "MSc Data Science", tuition: 22000, rank: 90,   city: "York, UK",       months: 12, degree: "Bachelor's 2:1", ielts: 7.0 },
  { id: "hillcrest",   name: "Hillcrest University",   program: "MSc Data Science", tuition: 27000, rank: null, city: "Bath, UK",       months: 24, degree: "Bachelor's 2:1", ielts: 7.0 },
  { id: "eastvale",    name: "Eastvale University",    program: "MSc Data Science", tuition: 21500, rank: 135,  city: "Norwich, UK",    months: 12, degree: "Bachelor's 2:1", ielts: 6.5 },
  { id: "stonebrook",  name: "Stonebrook University",  program: "MSc Data Science", tuition: 25800, rank: 64,   city: "Edinburgh, UK",  months: 12, degree: "Bachelor's 2:1", ielts: 7.0 }
];

const MAX_COMPARE = 4;
const NOT_AVAILABLE = "Not available";

function findUni(id) {
  return UNIVERSITIES.find(u => u.id === id);
}

function money(amount) {
  return "£" + amount.toLocaleString("en-GB");
}

function rankText(uni) {
  return uni.rank === null ? NOT_AVAILABLE : "#" + uni.rank;
}

// ---- Compare selection (kept in the browser so every page sees it) ----
function getCompareIds() {
  const saved = localStorage.getItem("ucx-compare");
  return saved ? JSON.parse(saved) : ["northbridge", "lakeside"];
}

function setCompareIds(ids) {
  localStorage.setItem("ucx-compare", JSON.stringify(ids));
}

function getCompared() {
  return getCompareIds().map(findUni).filter(Boolean);
}

// ---- Saved provisional choice (stands in for the student account) ----
function getSavedChoice() {
  const saved = localStorage.getItem("ucx-choice");
  return saved ? JSON.parse(saved) : null;
}

function saveChoice(id, notes) {
  localStorage.setItem("ucx-choice", JSON.stringify({ id: id, notes: notes }));
}

// ---- Best value helpers ----
function lowestTuition(list) {
  return Math.min(...list.map(u => u.tuition));
}

function bestRank(list) {
  const ranks = list.filter(u => u.rank !== null).map(u => u.rank);
  return ranks.length ? Math.min(...ranks) : null;
}

function shortestLength(list) {
  return Math.min(...list.map(u => u.months));
}

function lowestIelts(list) {
  return Math.min(...list.map(u => u.ielts));
}

function namesWhere(list, test) {
  return list.filter(test).map(u => u.name.replace(" University", "")).join(" + ");
}

// Short name, e.g. "Northbridge"
function shortName(uni) {
  return uni.name.replace(" University", "");
}

// The highest-ranked university is the reference point for trade-offs.
function referenceUni(list) {
  const best = bestRank(list);
  return best === null ? list[0] : list.find(u => u.rank === best);
}

// One-line trade-off used on the compare page.
function keyTradeOff(list) {
  const ref = referenceUni(list);
  const others = list.filter(u => u !== ref);
  // Prefer a cheaper option that is just as short, otherwise the cheapest one.
  const sameLength = others.filter(u => u.months <= ref.months && u.tuition < ref.tuition);
  const pool = sameLength.length ? sameLength : others;
  const alt = pool.reduce((a, b) => (b.tuition < a.tuition ? b : a));

  if (alt.tuition >= ref.tuition) {
    return shortName(ref) + " ranks highest and is also the cheapest option here.";
  }
  const saving = money(ref.tuition - alt.tuition);
  if (alt.months <= ref.months) {
    return shortName(alt) + " is " + saving + " less per year than " + shortName(ref) +
      " and equally short, but ranks lower (" + rankText(alt) + " vs " + rankText(ref) + ").";
  }
  return shortName(alt) + " costs " + saving + " less per year; " + shortName(ref) +
    " ranks higher and is " + (alt.months - ref.months) + " months shorter.";
}

// Bullet describing what you gain and give up versus the reference.
// ["a", "b", "c"] -> "a, b and c"
function joinList(items) {
  if (items.length < 2) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

function gainGiveUp(uni, ref) {
  const gains = [];
  const losses = [];

  const diff = ref.tuition - uni.tuition;
  if (diff > 0) gains.push("saves " + money(diff) + " per year vs " + shortName(ref));
  if (diff < 0) losses.push("costs " + money(-diff) + " more per year than " + shortName(ref));

  const monthDiff = uni.months - ref.months;
  if (monthDiff < 0) gains.push("is " + (-monthDiff) + " months shorter");
  if (monthDiff === 0) gains.push("matches its " + ref.months + "-month length");
  if (monthDiff > 0) losses.push("takes " + monthDiff + " months longer");

  if (uni.rank === null) losses.push("its ranking cannot be compared because it is not available");
  else if (ref.rank !== null && uni.rank > ref.rank) losses.push("ranks lower (" + rankText(uni) + " vs " + rankText(ref) + ")");
  if (uni.ielts > ref.ielts) losses.push("requires IELTS " + uni.ielts.toFixed(1));

  if (!gains.length) return shortName(uni) + " " + joinList(losses) + ".";
  let text = shortName(uni) + " " + joinList(gains);
  if (losses.length) text += ", but " + joinList(losses);
  return text + ".";
}

// ================= Shared: live currency rates (API) =================
// Lets students see GBP tuition in their own currency.

const RATES_URL = "https://open.er-api.com/v6/latest/GBP";
let rates = null;              // filled in after the fetch
let currentCurrency = localStorage.getItem("ucx-currency") || "GBP";

async function loadRates() {
  const status = document.getElementById("rate-status");
  try {
    const response = await fetch(RATES_URL);
    const data = await response.json();
    if (data.result !== "success") throw new Error("Bad response");
    rates = data.rates;
    const updated = new Date(data.time_last_update_unix * 1000);
    status.textContent = "Live rates · updated " + updated.toLocaleDateString("en-GB");
  } catch (error) {
    status.textContent = "Live rates unavailable right now. Showing GBP only.";
    currentCurrency = "GBP";
  }
}

// Returns "" when showing GBP, otherwise e.g. "≈ EGP 1,560,000"
function converted(amountGbp) {
  if (currentCurrency === "GBP" || !rates) return "";
  const value = Math.round(amountGbp * rates[currentCurrency]);
  return "≈ " + currentCurrency + " " + value.toLocaleString("en-GB");
}

// Wire up the <select id="currency"> on a page; onChange re-renders that page.
async function setupCurrency(onChange) {
  const select = document.getElementById("currency");
  select.value = currentCurrency;
  select.addEventListener("change", () => {
    currentCurrency = select.value;
    localStorage.setItem("ucx-currency", currentCurrency);
    onChange();
  });
  await loadRates();
  select.value = currentCurrency;
  onChange();
}

// ================= Shortlist page =================

function sorted(by) {
  const list = UNIVERSITIES.slice();
  if (by === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  if (by === "tuition") list.sort((a, b) => a.tuition - b.tuition);
  if (by === "months") list.sort((a, b) => a.months - b.months);
  // Missing rankings go last.
  if (by === "rank") list.sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999));
  return list;
}

function toggleShortlist(id) {
  let ids = getCompareIds();
  if (ids.includes(id)) ids = ids.filter(x => x !== id);
  else if (ids.length < MAX_COMPARE) ids.push(id);
  setCompareIds(ids);
  renderShortlist();
}

function renderShortlist() {
  const ids = getCompareIds();
  const full = ids.length >= MAX_COMPARE;

  document.getElementById("status").textContent =
    ids.length + " of 4 selected" + (full ? " · maximum reached" : "");

  document.getElementById("cards").innerHTML = sorted(document.getElementById("sort").value).map(u => {
    const picked = ids.includes(u.id);
    return `
      <div class="feature-card">
        <div>
          <h3>${u.name}</h3>
          <p>${u.program} · ${u.city}<br>
             ${money(u.tuition)} / year · Ranking: ${rankText(u)}<br>
             ${u.months} months · IELTS ${u.ielts.toFixed(1)}</p>
        </div>
        <button type="button" class="${picked ? "primary-button" : "secondary-button"}"
          onclick="toggleShortlist('${u.id}')" ${!picked && full ? "disabled" : ""}>
          ${picked ? "✓ In comparison" : "Add to compare"}
        </button>
      </div>`;
  }).join("");
}

function initShortlist() {
  document.getElementById("sort").addEventListener("change", renderShortlist);
  renderShortlist();
}

// ================= Compare page =================

const ROWS = [
  { label: "Program", show: u => u.program },
  { label: "Tuition / year", show: u => money(u.tuition) + (converted(u.tuition) ? `<span class="conv">${converted(u.tuition)}</span>` : ""), best: "tuition" },
  { label: "Global ranking¹", show: u => rankText(u), best: "rank" },
  { label: "Location", show: u => u.city },
  { label: "Program length", show: u => u.months + " months", best: "months" },
  { label: "Admission requirements", show: u => u.degree + "<br>IELTS " + u.ielts.toFixed(1) }
];

function bestTag(row, uni, list) {
  if (row.best === "tuition" && uni.tuition === lowestTuition(list)) return "Lowest";
  if (row.best === "rank" && uni.rank !== null && uni.rank === bestRank(list)) return "Highest";
  if (row.best === "months" && uni.months === shortestLength(list)) return "Shortest";
  return "";
}

function removeUni(id) {
  setCompareIds(getCompareIds().filter(x => x !== id));
  renderCompare();
}

function addUni(id) {
  const ids = getCompareIds();
  if (ids.length >= MAX_COMPARE) return;
  ids.push(id);
  setCompareIds(ids);
  renderCompare();
}

function renderTable(list) {
  let head = "<th>Criterion</th>";
  list.forEach(u => {
    head += `<th>${u.name}<br>
      <button type="button" class="secondary-button" style="height: 30px; margin-top: 8px;"
        onclick="removeUni('${u.id}')">Remove</button></th>`;
  });
  document.getElementById("head-row").innerHTML = head;

  document.getElementById("table-body").innerHTML = ROWS.map(row => {
    const cells = list.map(u => {
      const tag = bestTag(row, u, list);
      return `<td>${row.show(u)}${tag ? `<div><span class="badge badge-teal">${tag}</span></div>` : ""}</td>`;
    }).join("");
    return `<tr><td><strong>${row.label}</strong></td>${cells}</tr>`;
  }).join("");
}

function renderAddList(ids) {
  const full = ids.length >= MAX_COMPARE;
  const rest = UNIVERSITIES.filter(u => !ids.includes(u.id));
  document.getElementById("add-list").innerHTML = rest.map(u => `
    <div class="feature-card">
      <div>
        <h3>${u.name}</h3>
        <p>${money(u.tuition)} / year · ${u.city}</p>
      </div>
      <button type="button" class="secondary-button" onclick="addUni('${u.id}')"
        ${full ? "disabled title='Remove a university first'" : ""}>Add</button>
    </div>`).join("");
}

function renderCompare() {
  const ids = getCompareIds();
  const list = getCompared();
  const enough = list.length >= 2;

  document.getElementById("title").textContent =
    list.length === 4 ? "Your four-university comparison" : "Compare your universities";
  document.getElementById("count").textContent = list.length + " of 4 universities selected";
  document.getElementById("limit-msg").classList.toggle("hidden", list.length < MAX_COMPARE);
  document.getElementById("empty-msg").classList.toggle("hidden", enough);
  document.getElementById("table-area").classList.toggle("hidden", !enough);
  document.getElementById("summary-box").classList.toggle("hidden", !enough);

  if (enough) {
    renderTable(list);
    document.getElementById("trade-off").textContent = keyTradeOff(list);
  }
  renderAddList(ids);
}

function initCompare() {
  renderCompare();
  setupCurrency(renderCompare);
}

// ================= Choose page =================

let compared = [];
let selectedId = null;

// Options = the compared universities, plus a saved choice that is no longer compared.
function optionList() {
  const saved = getSavedChoice();
  const list = compared.slice();
  if (saved && !list.some(u => u.id === saved.id)) list.push(findUni(saved.id));
  return list;
}

// ---------- Screen 03: highlights ----------
function renderHighlights() {
  const list = compared;
  const best = bestRank(list);
  const cards = [
    { label: "Lowest tuition / year", value: money(lowestTuition(list)), who: namesWhere(list, u => u.tuition === lowestTuition(list)) },
    { label: "Highest global rank", value: best === null ? NOT_AVAILABLE : "#" + best, who: namesWhere(list, u => u.rank === best) },
    { label: "Shortest program", value: shortestLength(list) + " months", who: namesWhere(list, u => u.months === shortestLength(list)) },
    { label: "Lowest IELTS threshold", value: lowestIelts(list).toFixed(1), who: namesWhere(list, u => u.ielts === lowestIelts(list)) }
  ];
  document.getElementById("best-cards").innerHTML = cards.map(c => `
    <div class="feature-card">
      <p class="mini-label">${c.label}</p>
      <p class="big-value">${c.value}</p>
      <p style="margin: 0;">${c.who}</p>
    </div>`).join("");

  const missing = list.filter(u => u.rank === null).map(u => shortName(u) + "'s ranking: Not available.").join(" ");
  document.getElementById("best-note").textContent =
    "Program: all offer MSc Data Science. Location: personal preference, no universal best. Bachelor's 2:1 is required by all. " + missing;

  const ref = referenceUni(list);
  document.getElementById("gain-list").innerHTML = list
    .filter(u => u !== ref)
    .map(u => `<li>${gainGiveUp(u, ref)}</li>`).join("");

  document.getElementById("back-link").textContent = "← Back to comparison · " + list.length + " universities";
}

function renderOptions() {
  document.getElementById("options").innerHTML = optionList().map(u => `
    <label class="option">
      <input type="radio" name="uni" value="${u.id}" ${u.id === selectedId ? "checked" : ""}>
      <strong>${u.name}</strong>
      <div class="note">${money(u.tuition)} / year · ${u.rank === null ? "Rank not available" : "#" + u.rank} · ${u.months} months</div>
    </label>`).join("");
}

function updateSelectedLabel() {
  const uni = findUni(selectedId);
  document.getElementById("selected-label").textContent = "Selected: " + (uni ? uni.name : "none");
}

function markDraft() {
  document.getElementById("draft-msg").textContent = "Unsaved changes · your choice is only provisional.";
}

// Fill the form from the saved record (or empty if nothing is saved).
function loadForm() {
  const saved = getSavedChoice();
  selectedId = saved ? saved.id : null;
  document.getElementById("notes").value = saved ? saved.notes : "";
  document.getElementById("draft-msg").textContent = "No changes yet.";
  renderOptions();
  updateSelectedLabel();
}

// ---------- Screen 04: saved record ----------
function glanceText(uni) {
  const ref = referenceUni(compared.concat(uni));
  const cheapest = compared.reduce((a, b) => (b.tuition < a.tuition ? b : a), uni);
  let text = "";

  if (uni === ref) {
    text = "You chose the highest-ranked option (" + rankText(uni) + "). ";
  } else {
    const keep = [];
    const accept = [];
    if (uni.months <= shortestLength(compared)) keep.push("the shortest program length");
    if (uni.tuition < ref.tuition) keep.push("pay less than " + shortName(ref));
    if (uni.rank === null) accept.push("a ranking that is not available");
    else accept.push("a lower ranking");
    if (uni.ielts > ref.ielts) accept.push("a higher IELTS threshold");
    if (keep.length) text += "You keep " + keep.join(" and ") + ". ";
    text += "In return, you accept " + accept.join(" and ") + ". ";
  }
  if (cheapest !== uni) {
    text += shortName(cheapest) + " remains the lowest annual-tuition option at " +
      money(cheapest.tuition) + ", but takes " + cheapest.months + " months.";
  } else {
    text += "It is also the lowest annual-tuition option.";
  }
  return text;
}

function showSaved(banner) {
  const saved = getSavedChoice();
  const uni = findUni(saved.id);

  document.getElementById("saved-name").textContent = uni.name;
  document.getElementById("saved-meta").textContent = uni.program + " / " + uni.city;
  document.getElementById("saved-stats").innerHTML = `
    <div><span class="mini-label">Tuition / year</span><strong>${money(uni.tuition)}</strong></div>
    <div><span class="mini-label">Global ranking</span><strong>${rankText(uni)}</strong></div>
    <div><span class="mini-label">Program length</span><strong>${uni.months} months</strong></div>
    <div><span class="mini-label">Admission</span><strong>2:1 · IELTS ${uni.ielts.toFixed(1)}</strong></div>`;
  document.getElementById("saved-notes").textContent = saved.notes || "No notes written.";
  document.getElementById("glance").textContent = glanceText(uni);

  // The banner appears only right after saving, not on later visits.
  document.getElementById("banner").classList.toggle("hidden", !banner);
  if (banner) {
    document.getElementById("banner-title").textContent = banner.title;
    document.getElementById("banner-text").textContent = banner.text;
  }

  document.getElementById("choose-view").classList.add("hidden");
  document.getElementById("saved-view").classList.remove("hidden");
  window.scrollTo(0, 0);
}

function showChoose() {
  loadForm();
  document.getElementById("saved-view").classList.add("hidden");
  document.getElementById("choose-view").classList.remove("hidden");
}

function initChoose() {
  compared = getCompared();

  // ---------- Events ----------
  document.getElementById("options").addEventListener("change", event => {
    selectedId = event.target.value;
    updateSelectedLabel();
    markDraft();
  });

  document.getElementById("notes").addEventListener("input", markDraft);

  document.getElementById("save-btn").addEventListener("click", () => {
    if (!selectedId) {
      document.getElementById("draft-msg").textContent = "Please pick one university before saving.";
      return;
    }
    const previous = getSavedChoice();
    const uni = findUni(selectedId);
    saveChoice(selectedId, document.getElementById("notes").value.trim());

    let banner;
    if (!previous) {
      banner = { title: "Choice saved", text: uni.name + " is now your provisional choice. Your notes are saved." };
    } else if (previous.id !== selectedId) {
      banner = { title: "Choice updated successfully", text: uni.name + " replaced " + findUni(previous.id).name + ". Your latest notes are saved." };
    } else {
      banner = { title: "Choice updated successfully", text: "Your latest notes for " + uni.name + " are saved." };
    }
    showSaved(banner);
  });

  document.getElementById("cancel-btn").addEventListener("click", () => {
    if (getSavedChoice()) showSaved(null);   // back to the saved record
    else loadForm();                         // nothing saved: clear the draft
  });

  document.getElementById("edit-btn").addEventListener("click", showChoose);

  // ---------- Start ----------
  if (compared.length < 2) {
    document.getElementById("too-few").classList.remove("hidden");
    document.getElementById("choose-content").classList.add("hidden");
  } else {
    renderHighlights();
  }

  if (getSavedChoice()) showSaved(null);
  else showChoose();
}

// ================= Start the right page =================
const PAGES = { shortlist: initShortlist, compare: initCompare, choose: initChoose };
PAGES[document.body.dataset.page]();
