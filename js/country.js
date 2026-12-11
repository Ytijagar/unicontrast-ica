// Feature 3: Campus Country & Region Snapshot
// Owner: Abdallah Mohammed (19005473)

document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "unicontrast-campus-regions-v2";

  const REGIONS = [
    {
      id: "cairo",
      num: 1,
      name: "Cairo, Egypt",
      region: "North Africa",
      language: "Arabic",
      currency: "Egyptian Pound (EGP)",
      campus: "Urban"
    },
    {
      id: "alexandria",
      num: 2,
      name: "Alexandria, Egypt",
      region: "Mediterranean Coast",
      language: "Arabic",
      currency: "Egyptian Pound (EGP)",
      campus: "Coastal"
    },
    {
      id: "giza",
      num: 3,
      name: "Giza, Egypt",
      region: "Greater Cairo",
      language: "Arabic",
      currency: "Egyptian Pound (EGP)",
      campus: "Metropolitan"
    }
  ];

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const searchInput = document.getElementById("searchInput");
  const bellBtn = document.getElementById("bellBtn");
  const saveBtn = document.getElementById("saveBtn");
  const prefsBtn = document.getElementById("prefsBtn");
  const prefsPanel = document.getElementById("prefsPanel");
  const regionList = document.getElementById("regionList");
  const noResults = document.getElementById("noResults");
  const insightTitle = document.getElementById("insightTitle");
  const insightText = document.getElementById("insightText");
  const statusEl = document.getElementById("status");

  const defaultInsightTitle = insightTitle ? insightTitle.textContent : "Personalized insight";
  const defaultInsightText = insightText ? insightText.textContent : "";

  let selectedId = null;
  let statusTimeout = null;

  function setStatus(msg) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => {
      if (statusEl) statusEl.textContent = "";
    }, 3000);
  }

  function getCheckedCampusTypes() {
    if (!prefsPanel) return ["Urban", "Coastal", "Metropolitan"];
    return [...prefsPanel.querySelectorAll('input[type="checkbox"]:checked')].map((el) => el.value);
  }

  function getFilteredRegions() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const allowed = getCheckedCampusTypes().map((t) => t.toLowerCase());

    return REGIONS.filter((item) => {
      const matchesCampus =
        allowed.length === 0 || allowed.some((type) => item.campus.toLowerCase().includes(type));
      const haystack = `${item.name} ${item.region} ${item.language} ${item.currency} ${item.campus}`.toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      return matchesCampus && matchesSearch;
    });
  }

  function renderInsight(item) {
    if (!insightTitle || !insightText) return;
    if (!item) {
      insightTitle.textContent = defaultInsightTitle;
      insightText.textContent = defaultInsightText;
      return;
    }
    insightTitle.textContent = `Personalized insight: ${item.name}`;
    insightText.textContent = `${item.name} (${item.region}) features a ${item.campus.toLowerCase()} campus setting, with ${item.language} spoken locally and costs referenced in ${item.currency}.`;
  }

  function renderRegions() {
    if (!regionList) return;
    const filtered = getFilteredRegions();

    if (selectedId && !filtered.some((r) => r.id === selectedId)) {
      selectedId = null;
      renderInsight(null);
    }

    if (noResults) {
      noResults.hidden = filtered.length > 0;
    }

    regionList.innerHTML = "";

    filtered.forEach((item) => {
      const li = document.createElement("li");
      li.className = "region";

      const link = document.createElement("a");
      link.href = `#${item.id}`;
      link.setAttribute("aria-current", String(item.id === selectedId));

      const numSpan = document.createElement("span");
      numSpan.className = "num";
      numSpan.textContent = String(item.num);

      const textWrap = document.createElement("div");
      const h3 = document.createElement("h3");
      h3.textContent = item.name;
      const p = document.createElement("p");
      p.textContent = `${item.language} · ${item.currency} · ${item.campus} campus`;

      textWrap.appendChild(h3);
      textWrap.appendChild(p);
      link.appendChild(numSpan);
      link.appendChild(textWrap);

      link.addEventListener("click", (e) => {
        e.preventDefault();
        selectedId = selectedId === item.id ? null : item.id;
        renderRegions();
        renderInsight(selectedId ? item : null);
      });

      li.appendChild(link);
      regionList.appendChild(li);
    });
  }

  function saveState() {
    const payload = {
      search: searchInput ? searchInput.value : "",
      campusTypes: getCheckedCampusTypes(),
      selectedId
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setStatus("Progress saved.");
    } catch {
      setStatus("Could not save progress to browser storage.");
    }
  }

  function restoreState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;

      if (searchInput && typeof parsed.search === "string") {
        searchInput.value = parsed.search;
      }

      if (prefsPanel && Array.isArray(parsed.campusTypes)) {
        prefsPanel.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
          cb.checked = parsed.campusTypes.includes(cb.value);
        });
      }

      if (typeof parsed.selectedId === "string" && REGIONS.some((r) => r.id === parsed.selectedId)) {
        selectedId = parsed.selectedId;
      }
    } catch {
      // Ignore storage parsing errors
    }
  }

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  if (prefsBtn && prefsPanel) {
    prefsBtn.addEventListener("click", () => {
      const nowHidden = prefsPanel.toggleAttribute("hidden");
      prefsBtn.setAttribute("aria-expanded", String(!nowHidden));
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", renderRegions);
  }

  if (prefsPanel) {
    prefsPanel.addEventListener("change", renderRegions);
    prefsPanel.addEventListener("reset", () => {
      setTimeout(() => {
        renderRegions();
      }, 0);
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener("click", saveState);
  }

  if (bellBtn) {
    bellBtn.addEventListener("click", () => {
      setStatus("No new notifications.");
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    } else if (e.key === "Escape" && searchInput && document.activeElement === searchInput) {
      searchInput.value = "";
      renderRegions();
      searchInput.blur();
    }
  });

  restoreState();
  renderRegions();
  if (selectedId) {
    const activeItem = REGIONS.find((r) => r.id === selectedId) || null;
    renderInsight(activeItem);
  }
});

