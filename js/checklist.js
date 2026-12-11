const UNIVERSITY_META = {
  "Cairo University": {
    program: "BSc Computer Science",
    code: "CU",
    color: "#e8f0ff",
    city: "Giza / Cairo",
    coords: { latitude: 30.0444, longitude: 31.2357 }
  },
  "Ain Shams University": {
    program: "BSc Computer Science",
    code: "ASU",
    color: "#e4f7f3",
    city: "Abbassia, Cairo",
    coords: { latitude: 30.0875, longitude: 31.3244 }
  },
  "Alexandria University": {
    program: "BSc Software Engineering",
    code: "AU",
    color: "#fff1dc",
    city: "Alexandria",
    coords: { latitude: 31.2001, longitude: 29.9187 }
  }
};

const DEFAULT_TASKS = {
  "Cairo University": [
    { id: 1, category: "Deadlines", title: "Submit online application", detail: "Final submission through the university portal", due: "Dec 4", dueSoon: true, done: false },
    { id: 2, category: "Required documents", title: "Upload academic transcript", detail: "Certified secondary school transcript", done: true },
    { id: 3, category: "Required documents", title: "Complete personal statement", detail: "Maximum 650 words", due: "Dec 8", done: false },
    { id: 4, category: "Required documents", title: "Request recommendation letter", detail: "One academic reference required", done: true },
    { id: 5, category: "Campus visits", title: "Attend virtual campus tour", detail: "Computer Science faculty session", due: "Dec 12", done: false },
    { id: 6, category: "Decision tasks", title: "Review tuition and living costs", detail: "Compare against your annual budget", done: true },
    { id: 7, category: "Decision tasks", title: "Confirm course fit", detail: "Review modules and career outcomes", done: true }
  ],
  "Ain Shams University": [
    { id: 8, category: "Deadlines", title: "Submit application fee", detail: "Payment through applicant portal", due: "Dec 6", dueSoon: true, done: false },
    { id: 9, category: "Required documents", title: "Upload academic transcript", detail: "PDF or certified scan", done: true },
    { id: 10, category: "Required documents", title: "Upload language certificate", detail: "IELTS or TOEFL certificate", done: false },
    { id: 11, category: "Campus visits", title: "Book campus open day", detail: "Select an available tour date", done: false },
    { id: 12, category: "Decision tasks", title: "Compare course structure", detail: "Review required and elective modules", done: true }
  ],
  "Alexandria University": [
    { id: 13, category: "Deadlines", title: "Confirm application deadline", detail: "Verify international applicant date", done: false },
    { id: 14, category: "Required documents", title: "Prepare transcript", detail: "Certified academic records", done: false },
    { id: 15, category: "Required documents", title: "Draft personal statement", detail: "Explain your program motivation", done: false },
    { id: 16, category: "Decision tasks", title: "Review accommodation", detail: "Compare campus housing options", done: true }
  ]
};

const STORAGE_KEY = "unicontrast_readiness_tasks_v1";
const PROFILE_KEY = "unicontrast_profile_name_v1";

let selectedUniversity = "Cairo University";
let activeFilter = "All";
let searchQuery = "";
let tasksByUniversity = loadTasks();
let ownerName = loadProfileName();

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_TASKS);
    const parsed = JSON.parse(raw);
    const merged = structuredClone(DEFAULT_TASKS);
    Object.keys(merged).forEach((uni) => {
      if (Array.isArray(parsed[uni])) merged[uni] = parsed[uni];
    });
    return merged;
  } catch {
    return structuredClone(DEFAULT_TASKS);
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksByUniversity));
}

function loadProfileName() {
  try {
    return localStorage.getItem(PROFILE_KEY) || "Abdelrahman Elsayed";
  } catch {
    return "Abdelrahman Elsayed";
  }
}

function saveProfileName(name) {
  ownerName = name;
  localStorage.setItem(PROFILE_KEY, name);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  const msg = document.getElementById("toast-message");
  msg.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

function getVisibleTasks() {
  const tasks = tasksByUniversity[selectedUniversity] || [];
  return tasks.filter((task) => {
    const matchesStatus =
      activeFilter === "All" ||
      (activeFilter === "Completed" ? task.done : !task.done);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      task.title.toLowerCase().includes(q) ||
      task.detail.toLowerCase().includes(q) ||
      task.category.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });
}

function renderAll() {
  renderProfile();
  renderSummaryCards();
  renderChecklistHeader();
  renderTaskList();
  renderUniversitySidebar();
  renderNextPriority();
}

function renderProfile() {
  const initials = ownerName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  document.getElementById("profile-initials").textContent = initials || "AE";
  document.getElementById("profile-name-display").textContent = ownerName;
  document.getElementById("profile-name-input").value = ownerName;
  document.getElementById("footer-owner-text").textContent =
    `PD3 Multi-Page Website · Feature 6 owner: ${ownerName}`;
}

function renderSummaryCards() {
  const uniNames = Object.keys(UNIVERSITY_META);
  const allTasks = Object.values(tasksByUniversity).flat();
  const totalDone = allTasks.filter((t) => t.done).length;

  const decisionTasks = allTasks.filter((t) => t.category === "Decision tasks");
  const decisionDone = decisionTasks.filter((t) => t.done).length;
  const criteriaPct = decisionTasks.length
    ? Math.round((decisionDone / decisionTasks.length) * 100)
    : 0;

  document.getElementById("summary-uni-count").textContent = String(uniNames.length);
  document.getElementById("total-progress-text").textContent = `${totalDone} of ${allTasks.length}`;
  document.getElementById("total-progress-subtext").textContent =
    totalDone === allTasks.length
      ? "All application tasks completed"
      : "Finish the essentials before you submit";

  document.getElementById("criteria-progress-text").textContent =
    `${decisionDone} of ${decisionTasks.length}`;
  document.getElementById("mini-criteria-label").textContent =
    `${decisionDone} of ${decisionTasks.length} reviewed`;
  document.getElementById("mini-criteria-bar").style.width = `${criteriaPct}%`;
}

function renderChecklistHeader() {
  const meta = UNIVERSITY_META[selectedUniversity];
  const tasks = tasksByUniversity[selectedUniversity];
  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const remaining = tasks.length - doneCount;

  const codeEl = document.getElementById("selected-uni-code");
  codeEl.textContent = meta.code;
  codeEl.style.background = meta.color;

  document.getElementById("university-select").value = selectedUniversity;
  document.getElementById("selected-uni-program").textContent =
    `${meta.program} · Undergraduate`;
  document.getElementById("selected-percentage").textContent = `${pct}%`;
  document.getElementById("selected-progress-bar").style.width = `${pct}%`;

  const track = document.querySelector(".progress-track");
  track.setAttribute("aria-valuenow", String(pct));

  document.getElementById("count-all").textContent = String(tasks.length);
  document.getElementById("count-pending").textContent = String(remaining);
  document.getElementById("count-completed").textContent = String(doneCount);
  document.getElementById("remaining-tasks-text").textContent =
    `${remaining} task${remaining === 1 ? "" : "s"} remaining`;

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === activeFilter);
  });
}

function renderTaskList() {
  const listEl = document.getElementById("task-list");
  const visible = getVisibleTasks();

  if (visible.length === 0) {
    listEl.innerHTML = `
      <div class="empty">
        <span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>
        <h3>No tasks match this status filter.</h3>
        <p>Choose a different filter or clear search to see more tasks.</p>
      </div>
    `;
    return;
  }

  const grouped = visible.reduce((acc, task) => {
    (acc[task.category] ||= []).push(task);
    return acc;
  }, {});

  listEl.innerHTML = Object.entries(grouped)
    .map(([category, items]) => {
      const doneInGroup = items.filter((t) => t.done).length;
      const rowsHtml = items
        .map(
          (task) => `
          <button class="task-row ${task.done ? "done" : ""}" type="button" data-task-id="${task.id}" aria-pressed="${task.done}">
            <span class="task-check" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="m5 12 4 4L19 6" />
              </svg>
            </span>
            <span class="task-copy">
              <strong>${escapeHtml(task.title)}</strong>
              <small>${escapeHtml(task.detail)}</small>
            </span>
            ${task.dueSoon && !task.done ? '<em class="due-soon">Due soon</em>' : ""}
            ${
              task.due
                ? `<time>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M8 3v4M16 3v4M3 10h18" />
                    </svg>
                    ${escapeHtml(task.due)}
                  </time>`
                : ""
            }
            <span class="row-arrow" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </span>
          </button>
        `
        )
        .join("");

      return `
        <div class="task-group">
          <div class="task-group-title">
            <h3>${escapeHtml(category)}</h3>
            <span>${doneInGroup}/${items.length}</span>
          </div>
          ${rowsHtml}
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll(".task-row").forEach((row) => {
    row.addEventListener("click", () => {
      toggleTask(Number(row.dataset.taskId));
    });
  });
}

function renderUniversitySidebar() {
  const container = document.getElementById("university-list");
  const entries = Object.entries(UNIVERSITY_META);
  document.getElementById("saved-uni-badge").textContent = `${entries.length} saved`;

  container.innerHTML = entries
    .map(([uniName, meta]) => {
      const tasks = tasksByUniversity[uniName];
      const done = tasks.filter((t) => t.done).length;
      const isSelected = uniName === selectedUniversity;
      const statusText = done === tasks.length ? "Ready" : "In progress";

      return `
        <button type="button" class="${isSelected ? "selected" : ""}" data-uni="${escapeHtml(uniName)}">
          <span class="uni-logo" style="background:${meta.color}">${escapeHtml(meta.code)}</span>
          <span>
            <strong>${escapeHtml(uniName)}</strong>
            <small>${escapeHtml(meta.program)}</small>
            <i>${done} of ${tasks.length} tasks complete</i>
          </span>
          <em>${statusText}</em>
        </button>
      `;
    })
    .join("");

  container.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectUniversity(btn.dataset.uni);
    });
  });
}

function renderNextPriority() {
  const tasks = tasksByUniversity[selectedUniversity];
  const next = tasks.find((t) => !t.done);

  document.getElementById("next-priority-heading").textContent = next
    ? next.title
    : "Application ready";
  document.getElementById("next-priority-uni").textContent = selectedUniversity;
  document.getElementById("next-priority-detail").textContent = next
    ? next.detail
    : "You completed every task.";

  const btn = document.getElementById("mark-next-btn");
  const label = document.getElementById("mark-next-label");
  btn.disabled = !next;
  btn.style.opacity = next ? "1" : "0.55";
  label.textContent = next ? "Mark as complete" : "Review application";
}

function toggleTask(taskId) {
  const tasks = tasksByUniversity[selectedUniversity];
  const target = tasks.find((t) => t.id === taskId);
  if (!target) return;
  target.done = !target.done;
  saveTasks();
  renderAll();
  showToast(target.done ? "Task marked complete." : "Task moved back to pending.");
}

function selectUniversity(uniName) {
  if (!UNIVERSITY_META[uniName]) return;
  selectedUniversity = uniName;
  activeFilter = "All";
  renderAll();
  fetchCampusWeather(uniName);
}

function describeWeatherCode(code) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Light drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 99) return "Thunderstorm";
  return "Variable conditions";
}

async function fetchCampusWeather(uniName) {
  const meta = UNIVERSITY_META[uniName];
  const container = document.getElementById("weather-content");
  const badge = document.getElementById("weather-city-badge");
  badge.textContent = meta.city;
  container.innerHTML = "<p>Loading live campus weather...</p>";

  try {
    const { latitude, longitude } = meta.coords;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather request failed");
    const data = await res.json();
    if (selectedUniversity !== uniName) return;

    const temp = Math.round(data.current.temperature_2m);
    const desc = describeWeatherCode(data.current.weather_code);
    container.innerHTML = `
      <span class="weather-temp">${temp}°C</span>
      <div>
        <strong>${escapeHtml(uniName)}</strong>
        <p>${escapeHtml(desc)} · Open-Meteo Live API</p>
      </div>
    `;
  } catch {
    if (selectedUniversity !== uniName) return;
    container.innerHTML = "<p>Live campus weather is temporarily unavailable.</p>";
  }
}

function openTaskModal() {
  const modal = document.getElementById("task-modal");
  const subtitle = document.getElementById("task-modal-subtitle");
  const err = document.getElementById("task-form-error");
  subtitle.textContent = `Create a task for ${selectedUniversity}.`;
  err.hidden = true;
  err.textContent = "";
  modal.hidden = false;
  document.getElementById("custom-task-name").focus();
}

function closeTaskModal() {
  document.getElementById("task-modal").hidden = true;
  document.getElementById("task-form").reset();
  const err = document.getElementById("task-form-error");
  err.hidden = true;
  err.textContent = "";
}

function openProfileModal() {
  const modal = document.getElementById("profile-modal");
  const err = document.getElementById("profile-form-error");
  document.getElementById("profile-name-input").value = ownerName;
  err.hidden = true;
  err.textContent = "";
  modal.hidden = false;
  document.getElementById("profile-name-input").focus();
}

function closeProfileModal() {
  document.getElementById("profile-modal").hidden = true;
}

function setSidebarOpen(open) {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("mobile-overlay");
  const menuBtn = document.getElementById("menu-button");
  sidebar.classList.toggle("open", open);
  overlay.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
}

document.getElementById("university-select").addEventListener("change", (e) => {
  selectUniversity(e.target.value);
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    renderAll();
  });
});

document.getElementById("task-search-input").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderTaskList();
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    document.getElementById("task-search-input").focus();
  }
  if (e.key === "Escape") {
    closeTaskModal();
    closeProfileModal();
    setSidebarOpen(false);
  }
});

document.getElementById("mark-next-btn").addEventListener("click", () => {
  const next = tasksByUniversity[selectedUniversity].find((t) => !t.done);
  if (next) toggleTask(next.id);
});

document.getElementById("open-task-modal").addEventListener("click", openTaskModal);
document.getElementById("close-task-modal").addEventListener("click", closeTaskModal);
document.getElementById("cancel-task-modal").addEventListener("click", closeTaskModal);
document.getElementById("task-modal").addEventListener("mousedown", (e) => {
  if (e.target === e.currentTarget) closeTaskModal();
});

document.getElementById("task-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const nameInput = document.getElementById("custom-task-name");
  const dateInput = document.getElementById("custom-task-date");
  const err = document.getElementById("task-form-error");

  const title = nameInput.value.trim();
  const dateStr = dateInput.value;
  const todayStr = new Date().toISOString().slice(0, 10);

  if (!title || !dateStr || dateStr < todayStr) {
    err.textContent = "Please enter a valid task name and today or a future deadline date.";
    err.hidden = false;
    return;
  }

  const formattedDue = new Date(`${dateStr}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });

  tasksByUniversity[selectedUniversity].push({
    id: Date.now(),
    category: "Custom tasks",
    title,
    detail: "Personal application task",
    due: formattedDue,
    done: false
  });

  saveTasks();
  closeTaskModal();
  renderAll();
  showToast("Custom task added to checklist.");
});

document.getElementById("profile-button").addEventListener("click", openProfileModal);
document.getElementById("close-profile-modal").addEventListener("click", closeProfileModal);
document.getElementById("cancel-profile-modal").addEventListener("click", closeProfileModal);
document.getElementById("profile-modal").addEventListener("mousedown", (e) => {
  if (e.target === e.currentTarget) closeProfileModal();
});

document.getElementById("profile-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("profile-name-input");
  const err = document.getElementById("profile-form-error");
  const nextName = input.value.trim();

  if (nextName.length < 2) {
    err.textContent = "Please enter a valid name.";
    err.hidden = false;
    return;
  }

  saveProfileName(nextName);
  closeProfileModal();
  renderProfile();
  showToast("Your profile name has been updated.");
});

document.getElementById("notification-button").addEventListener("click", () => {
  showToast("You have an application deadline due soon.");
});

document.getElementById("menu-button").addEventListener("click", () => {
  const isOpen = document.getElementById("sidebar").classList.contains("open");
  setSidebarOpen(!isOpen);
});

document.getElementById("mobile-overlay").addEventListener("click", () => {
  setSidebarOpen(false);
});

renderAll();
fetchCampusWeather(selectedUniversity);
