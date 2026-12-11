// Populate the currency selectors.
const currencies = {
  USD: "US Dollar", GBP: "British Pound", EUR: "Euro",
  EGP: "Egyptian Pound", CAD: "Canadian Dollar",
  AUD: "Australian Dollar", AED: "UAE Dirham",
  SAR: "Saudi Riyal", CHF: "Swiss Franc", JPY: "Japanese Yen",
  TRY: "Turkish Lira"
};

const get = (id) => document.getElementById(id);
const form = get("cost-form");
const base = get("base");
const target = get("target");
const button = get("convert");
const status = get("status");
const resultIds = [
  "tuition-original", "tuition-converted",
  "living-original", "living-converted",
  "total-original", "total-converted"
];

for (const [code, name] of Object.entries(currencies)) {
  base.add(new Option(code + " — " + name, code));
  target.add(new Option(code + " — " + name, code));
}
base.value = "USD";
target.value = "GBP";

let requestNumber = 0;

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("uc-error", isError);
}

function clearResults() {
  resultIds.forEach((id) => get(id).textContent = "—");
  get("rate").textContent = "—";
  get("rate-date").textContent = "Source: Frankfurter API";
  get("base-heading").textContent = "Original amount — " + base.value;
  get("target-heading").textContent = "Converted amount — " + target.value;
  get("living-label").textContent = get("frequency").value === "12"
    ? "Living expenses · 12 months" : "Living expenses · annual";
}

function validateAmount(id) {
  const field = get(id);
  const value = Number(field.value);
  let message = "";
  if (field.validity.badInput) {
    message = "Enter a valid number.";
  } else if (field.value.trim() === "") {
    message = "Enter an amount to convert.";
  } else if (!Number.isFinite(value) || value <= 0) {
    message = "Enter an amount greater than zero.";
  }
  get(id + "-error").textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  return message === "" ? value : null;
}

function formatCost(amount, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, currencyDisplay: "code",
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(amount);
}

// Fetch the latest available reference rate from a free public API.
async function getRate(from, to) {
  if (from === to) return { rate: 1, date: null };
  const url = "https://api.frankfurter.dev/v2/rates?base="
    + encodeURIComponent(from) + "&quotes=" + encodeURIComponent(to);
  const response = await fetch(url);
  if (!response.ok) throw new Error("Rate request failed");
  const data = await response.json();
  const pair = Array.isArray(data) ? data.find((row) =>
    row.base === from && row.quote === to) : null;
  if (!pair || !Number.isFinite(pair.rate) || pair.rate <= 0) {
    throw new Error("Rate unavailable");
  }
  return pair;
}

// Editing an input clears old totals so they never represent outdated inputs.
form.addEventListener("input", () => {
  requestNumber++;
  button.disabled = false;
  button.textContent = "Convert Costs";
  clearResults();
  setStatus("Select Convert Costs to calculate your updated estimate.");
  for (const id of ["tuition", "living"]) {
    get(id + "-error").textContent = "";
    get(id).removeAttribute("aria-invalid");
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const currentRequest = ++requestNumber;
  clearResults();

  const tuition = validateAmount("tuition");
  const living = validateAmount("living");
  if (tuition === null || living === null) {
    setStatus("Please correct the highlighted amounts.", true);
    get(tuition === null ? "tuition" : "living").focus();
    return;
  }

  const from = base.value;
  const to = target.value;
  const annualLiving = living * Number(get("frequency").value);
  const total = tuition + annualLiving;
  if (!Number.isFinite(total)) {
    setStatus("The amounts are too large. Enter smaller values.", true);
    return;
  }

  button.disabled = true;
  button.textContent = "Converting...";
  setStatus("Retrieving the latest exchange rate...");

  try {
    const { rate, date } = await getRate(from, to);
    if (currentRequest !== requestNumber) return;

    if (!Number.isFinite(total * rate)) throw new Error("Amount too large");

    get("tuition-original").textContent = formatCost(tuition, from);
    get("tuition-converted").textContent = formatCost(tuition * rate, to);
    get("living-original").textContent = formatCost(annualLiving, from);
    get("living-converted").textContent = formatCost(annualLiving * rate, to);
    get("total-original").textContent = formatCost(total, from);
    get("total-converted").textContent = formatCost(total * rate, to);
    get("rate").textContent = "1 " + from + " = "
      + rate.toLocaleString("en-US", { maximumSignificantDigits: 8 }) + " " + to;
    get("rate-date").textContent = date
      ? "Frankfurter API · Rate date: " + date
      : "Same currency — no exchange rate required.";
    setStatus("Conversion complete. Annual estimate shown below.");
  } catch (error) {
    if (currentRequest !== requestNumber) return;
    clearResults();
    setStatus("Unable to retrieve the current rate. Please try again.", true);
  } finally {
    if (currentRequest === requestNumber) {
      button.disabled = false;
      button.textContent = "Convert Costs";
    }
  }
});
