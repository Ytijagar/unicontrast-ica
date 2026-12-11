const get = id => document.getElementById(id);
const form = get('converterForm');
const errorMessage = get('errorMessage');
const convertButton = get('convertButton');
const sidebar = get('sidebar');
const menuButton = get('menuButton');
let requestId = 0;
const currencies = {USD:'US Dollar', EGP:'Egyptian Pound', EUR:'Euro', GBP:'British Pound', AED:'UAE Dirham', SAR:'Saudi Riyal', CAD:'Canadian Dollar', AUD:'Australian Dollar'};
for (const [code, name] of Object.entries(currencies)) {
    get('baseCurrency').add(new Option(`${code} - ${name}`, code, code === 'USD', code === 'USD'));
    get('targetCurrency').add(new Option(`${code} - ${name}`, code, code === 'GBP', code === 'GBP'));
}
menuButton.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', sidebar.classList.toggle('open'));
});
document.addEventListener('click', event => {
    if (!sidebar.contains(event.target) && !menuButton.contains(event.target)) {
        sidebar.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
    }
});
function formatCurrency(amount, currency) {
    return currency + ' ' + amount.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
}
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}
function clearResults() {
    ['originalTuition','convertedTuition','originalLiving','convertedLiving','originalTotal','convertedTotal'].forEach(id => get(id).textContent = '—');
    get('exchangeRate').textContent = 'No conversion yet.';
    get('lastUpdated').textContent = '';
}
form.addEventListener('submit', async event => {
    event.preventDefault();
    const currentRequest = ++requestId;
    errorMessage.hidden = true;
    clearResults();
    const tuitionInput = get('tuition');
    const livingInput = get('living');
    const tuition = Number(tuitionInput.value);
    const living = Number(livingInput.value);
    for (const [input, amount, label] of [[tuitionInput, tuition, 'Annual tuition'], [livingInput, living, 'Living expenses']]) {
        if (!input.value.trim() || !Number.isFinite(amount) || amount <= 0) {
            showError(label + ' must be an amount greater than zero.');
            input.focus();
            return;
        }
    }
    const base = get('baseCurrency').value;
    const target = get('targetCurrency').value;
    const annualLiving = living * (get('frequency').value === 'monthly' ? 12 : 1);
    const total = tuition + annualLiving;
    convertButton.disabled = true;
    convertButton.textContent = 'Converting...';
    get('exchangeRate').textContent = 'Retrieving exchange rate...';
    try {
        let rate = 1;
        let updated = 'Same currency selected. No exchange rate needed.';
        if (base !== target) {
            const response = await fetch(`https://open.er-api.com/v6/latest/${base}`);
            if (!response.ok) throw new Error('API unavailable');
            const data = await response.json();
            rate = data.rates?.[target];
            if (data.result !== 'success' || !Number.isFinite(rate) || rate <= 0) throw new Error('Rate unavailable');
            updated = 'Last updated: ' + data.time_last_update_utc;
        }
        if (currentRequest !== requestId) return;
        get('exchangeRate').textContent = `1 ${base} = ${Number(rate.toPrecision(7))} ${target}`;
        get('lastUpdated').textContent = updated;
        for (const [name, amount] of [['Tuition',tuition],['Living',annualLiving],['Total',total]]) {
            get('original'+name).textContent = formatCurrency(amount,base);
            get('converted'+name).textContent = formatCurrency(amount*rate,target);
        }
    } catch (error) {
        if (currentRequest !== requestId) return;
        clearResults();
        showError('Unable to retrieve the current exchange rate. Please try again.');
    } finally {
        if (currentRequest === requestId) {
            convertButton.disabled = false;
            convertButton.textContent = 'Convert Costs';
        }
    }
});
form.addEventListener('reset', () => {
    requestId++;
    clearResults();
    errorMessage.hidden = true;
    convertButton.disabled = false;
    convertButton.textContent = 'Convert Costs';
});
