// Feature 3: Campus Country & Region Snapshot
// Owner: Abdallah Mohammed (19005473)

document.addEventListener("DOMContentLoaded", () => {
  const elements = {
    shortlistLink: document.getElementById("shortlistLink"),
    searchInput: document.getElementById("searchInput"),
    bellBtn: document.getElementById("bellBtn"),
    saveBtn: document.getElementById("saveBtn"),
    prefsBtn: document.getElementById("prefsBtn"),
    prefsPanel: document.getElementById("prefsPanel"),
    regionList: document.getElementById("regionList"),
    noResults: document.getElementById("noResults"),
    insightTitle: document.getElementById("insightTitle"),
    insightText: document.getElementById("insightText"),
    statusEl: document.getElementById("status")
  };

  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  const sidebarLinks = document.querySelectorAll(".sidebar nav a");
  const STORAGE_KEY = "unicontrast-campus-regions";
  const defaultTitle = elements.insightTitle?.textContent || "Personalized insight";
  const defaultText = elements.insightText?.textContent || "";

  let statusTimer;

  function showStatus(message) {
    if (!elements.statusEl) return;
    elements.statusEl.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      if (elements.statusEl) {
        elements.statusEl.textContent = "";
      }
    }, 3000);
  }

  const regions = [...document.querySelectorAll(".region")].map((li) => {
    const pText = li.querySelector("p")?.textContent || "";
    const parts = pText.split("·").map((s) => s.trim());

    return {
      li,
      link: li.querySelector("a"),
      name: li.querySelector("h3")?.textContent.trim() || "Unknown Region",
      language: parts[0] || "Unknown",
      currency: parts[1] || "Unknown",
      campus: parts[2] || "Unknown"
    };
  });

  let selected = null;

  sidebarLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href") || "";
      if (href === "#" || href === "") {
        e.preventDefault();
        sidebarLinks.forEach((l) => {
          l.classList.remove("active");
          l.removeAttribute("aria-current");
        });
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
        showStatus(`Navigated to: ${link.textContent.trim()}`);
      }
    });
  });

  elements.shortlistLink?.addEventListener("click", (e) => {
    const href = elements.shortlistLink.getAttribute("href") || "";
    if (href === "#" || href === "") {
      e.preventDefault();
    }
    const visibleNames = regions.filter((r) => !r.li.hidden).map((r) => r.name);
    const label = visibleNames.length > 0 ? visibleNames.join(", ") : "No matching regions";
    showStatus(`Visible regions: ${label}`);
  });

  function clearSelection() {
    selected = null;
    regions.forEach((r) => {
      r.link?.setAttribute("aria-current", "false");
    });
    if (elements.insightTitle) {
      elements.insightTitle.textContent = defaultTitle;
    }
    if (elements.insightText) {
      elements.insightText.textContent = defaultText;
    }
  }

  function applyFilters() {
    const query = (elements.searchInput?.value || "").trim().toLowerCase();
    const checkedInputs = elements.prefsPanel
      ? elements.prefsPanel.querySelectorAll('input[type="checkbox"]:checked')
      : [];
    const allowed = [...checkedInputs].map((c) => c.value.toLowerCase());

    let visibleCount = 0;

    regions.forEach((r) => {
      const matchesSearch = !query || r.li.textContent.toLowerCase().includes(query);
      const matchesPrefs =
        allowed.length === 0 || allowed.some((type) => r.campus.toLowerCase().includes(type));

      const isVisible = matchesSearch && matchesPrefs;
      r.li.hidden = !isVisible;
      if (isVisible) {
        visibleCount++;
      }
    });

    if (elements.noResults) {
      elements.noResults.hidden = visibleCount !== 0;
    }

    if (selected && selected.li.hidden) {
      clearSelection();
    }
  }

  elements.searchInput?.addEventListener("input", applyFilters);
  elements.prefsPanel?.addEventListener("change", applyFilters);
  elements.prefsPanel?.addEventListener("reset", () => {
    setTimeout(applyFilters, 0);
  });

  elements.prefsBtn?.addEventListener("click", () => {
    if (!elements.prefsPanel) return;
    const isHidden = elements.prefsPanel.toggleAttribute("hidden");
    elements.prefsBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      elements.searchInput?.focus();
      elements.searchInput?.select();
    }
    if (e.key === "Escape" && document.activeElement === elements.searchInput) {
      elements.searchInput.value = "";
      applyFilters();
      elements.searchInput.blur();
    }
  });

  function selectRegion(region) {
    selected = region;
    regions.forEach((r) => {
      r.link?.setAttribute("aria-current", String(r === region));
    });

    if (elements.insightTitle) {
      elements.insightTitle.textContent = `Personalized insight: ${region.name}`;
    }
    if (elements.insightText) {
      elements.insightText.textContent = `${region.name} offers a ${region.campus.toLowerCase()} context where people speak ${region.language} and use ${region.currency}.`;
    }
  }

  regions.forEach((r) => {
    r.link?.addEventListener("click", (e) => {
      const href = r.link.getAttribute("href") || "";
      if (href === "#" || href === "" || href.startsWith("#") || href.startsWith("region-")) {
        e.preventDefault();
        selectRegion(r);
      }
    });
  });

  elements.saveBtn?.addEventListener("click", () => {
    const checkedBoxes = elements.prefsPanel
      ? [...elements.prefsPanel.querySelectorAll('input[type="checkbox"]:checked')]
      : [];

    const data = {
      selectedRegion: selected ? selected.name : null,
      search: elements.searchInput?.value || "",
      campusTypes: checkedBoxes.map((c) => c.value)
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      showStatus("Progress saved successfully.");
    } catch (err) {
      showStatus("Local storage is disabled or full.");
    }
  });

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      if (elements.searchInput) {
        elements.searchInput.value = typeof saved.search === "string" ? saved.search : "";
      }
      const savedTypes = Array.isArray(saved.campusTypes) ? saved.campusTypes : [];
      elements.prefsPanel?.querySelectorAll('input[type="checkbox"]').forEach((c) => {
        c.checked = savedTypes.includes(c.value);
      });

      applyFilters();

      const match = regions.find((r) => r.name === saved.selectedRegion);
      if (match && !match.li.hidden) {
        selectRegion(match);
      }
    }
  } catch (e) {
    console.warn("Could not restore saved session.");
  }

  elements.bellBtn?.addEventListener("click", () => {
    showStatus("No new notifications.");
  });
});
