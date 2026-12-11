<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Readiness Checklist — UniContrast</title>

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet" />

  <link rel="stylesheet" href="../css/styles.css" />
  <script src="../js/checklist.js" defer></script>
</head>
<body>
  <div class="app">
    <div id="mobile-overlay" class="mobile-overlay" hidden></div>

    <aside class="sidebar" id="sidebar">
      <a class="brand" href="../index.html">
        <span>UC</span>
        <div>
          UniContrast
          <small>Team ID 24 · ICA</small>
        </div>
      </a>

      <nav aria-label="Main navigation">
        <div class="nav-group-label">Workspace</div>
        <a href="../index.html">Home Overview</a>

        <div class="nav-group-label">Feature Pages</div>
        <a href="matrix.html">1. Contrast Matrix</a>
        <a href="currency.html">2. Currency Converter</a>
        <a href="country.html">3. Country Snapshot</a>
        <a href="eligibility.html">4. Eligibility Checker</a>
        <a href="priorities.html">5. Priority Weighting</a>
        <a class="active" aria-current="page" href="checklist.html">6. Readiness Checklist</a>
        <a href="pros-cons.html">7. Pros, Cons &amp; Deals</a>
        <a href="shortlist.html">8. Final Shortlist</a>
      </nav>

      <div class="owner-box">
        <span id="profile-initials">AE</span>
        <div>
          <strong id="profile-name-display">Abdelrahman Elsayed</strong>
          <small>ID: 19003431 · Feature 6</small>
        </div>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <button class="menu-button" id="menu-button" type="button" aria-label="Toggle navigation menu" aria-expanded="false">
          &#9776;
        </button>

        <div class="search-container">
          <label for="task-search-input" class="sr-only">Search checklist tasks</label>
          <input type="search" id="task-search-input" placeholder="Search tasks, documents, or categories" />
          <kbd aria-hidden="true">Ctrl K</kbd>
        </div>

        <div class="user">
          <button type="button" id="notification-button" class="bell" aria-label="Notifications">&#128276;</button>
          <button type="button" id="profile-button" class="secondary-button" style="padding: 6px 10px;">
            Edit Profile
          </button>
          <span class="badge badge-teal">Owner: Abdelrahman Elsayed (19003431)</span>
        </div>
      </header>

      <main class="content">
        <div class="page-head">
          <div>
            <p class="breadcrumb">UniContrast / Readiness Checklist</p>
            <h1>Application &amp; Decision Readiness Checklist</h1>
            <p class="subtitle">
              Track deadlines, required documents, campus visits, and decision tasks per university.
            </p>
          </div>
          <div class="page-actions">
            <button type="button" id="open-task-modal" class="primary-button">+ Add Custom Task</button>
            <a class="secondary-button" href="../index.html">Back to Home</a>
          </div>
        </div>

        <!-- Summary Metrics -->
        <section class="summary-grid">
          <div class="card summary-card">
            <span class="subtitle">Tracked Universities</span>
            <strong id="summary-uni-count">3</strong>
            <small class="subtitle">Active application profiles</small>
          </div>

          <div class="card summary-card">
            <span class="subtitle">Overall Task Progress</span>
            <strong id="total-progress-text">0 of 0</strong>
            <small id="total-progress-subtext" class="subtitle">Finish the essentials before you submit</small>
          </div>

          <div class="card summary-card">
            <span class="subtitle">Decision Criteria Reviewed</span>
            <strong id="criteria-progress-text">0 of 0</strong>
            <div class="progress-track" style="margin-top: 8px; height: 7px;">
              <div id="mini-criteria-bar" class="progress-fill" style="width: 0%;"></div>
            </div>
            <small id="mini-criteria-label" class="subtitle" style="margin-top: 4px;">0 of 0 reviewed</small>
          </div>
        </section>

        <!-- Main Workspace Grid -->
        <div class="checklist-layout">
          <div>
            <!-- Selected University Header & Progress -->
            <section class="card">
              <div class="panel-head" style="flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <span id="selected-uni-code" class="uni-logo" style="background: #e8f0ff;">CU</span>
                  <div>
                    <label for="university-select" class="sr-only">Select University</label>
                    <select id="university-select" class="uni-select-heading">
                      <option value="Cairo University">Cairo University</option>
                      <option value="Ain Shams University">Ain Shams University</option>
                      <option value="Alexandria University">Alexandria University</option>
                    </select>
                    <p id="selected-uni-program" class="subtitle">BSc Computer Science · Undergraduate</p>
                  </div>
                </div>

                <div style="text-align: right;">
                  <strong id="selected-percentage" style="font: 800 22px 'Manrope', sans-serif; color: var(--navy);">0%</strong>
                  <p id="remaining-tasks-text" class="subtitle">0 tasks remaining</p>
                </div>
              </div>

              <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div id="selected-progress-bar" class="progress-fill" style="width: 0%;"></div>
              </div>

              <div class="filter-bar" role="group" aria-label="Filter tasks by status">
                <button type="button" class="filter-btn active" data-filter="All">
                  All (<span id="count-all">0</span>)
                </button>
                <button type="button" class="filter-btn" data-filter="Pending">
                  Pending (<span id="count-pending">0</span>)
                </button>
                <button type="button" class="filter-btn" data-filter="Completed">
                  Completed (<span id="count-completed">0</span>)
                </button>
              </div>

              <div id="task-list" style="margin-top: 16px;"></div>
            </section>
          </div>

          <!-- Right Column: Universities, Next Priority & Live Campus Weather API -->
          <aside class="checklist-side">
            <section class="card">
              <div class="panel-head">
                <h2>Universities</h2>
                <span id="saved-uni-badge" class="badge badge-teal">3 saved</span>
              </div>
              <div id="university-list" class="uni-sidebar-list"></div>
            </section>

            <section class="card">
              <span class="badge badge-amber">Next Priority</span>
              <h2 id="next-priority-heading" style="margin-top: 8px;">Submit online application</h2>
              <p id="next-priority-uni" class="subtitle" style="font-weight: 700; color: var(--blue);">Cairo University</p>
              <p id="next-priority-detail" class="subtitle" style="margin: 6px 0 14px;">Final submission through the university portal</p>
              <button type="button" id="mark-next-btn" class="primary-button" style="width: 100%;">
                <span id="mark-next-label">Mark as complete</span>
              </button>
            </section>

            <section class="card">
              <div class="panel-head">
                <h2>Campus Weather</h2>
                <span id="weather-city-badge" class="badge">Giza / Cairo</span>
              </div>
              <div id="weather-content" class="weather-box">
                <p class="subtitle">Loading live campus weather...</p>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <footer class="footer">
        <span>UniContrast · Team ID 24</span>
        <span id="footer-owner-text">Feature 6: Readiness Checklist · Owner: Abdelrahman Elsayed (19003431)</span>
      </footer>
    </div>
  </div>

  <!-- Add Custom Task Modal -->
  <div id="task-modal" class="modal-backdrop" hidden>
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <div class="panel-head">
        <div>
          <h2 id="task-modal-title">Add Custom Task</h2>
          <p id="task-modal-subtitle" class="subtitle">Create a task for Cairo University.</p>
        </div>
        <button type="button" id="close-task-modal" class="btn-ghost" aria-label="Close modal">&times;</button>
      </div>

      <form id="task-form">
        <div class="form-group" style="margin-bottom: 12px;">
          <label for="custom-task-name">Task Title</label>
          <input type="text" id="custom-task-name" placeholder="e.g., Upload passport scan" />
        </div>

        <div class="form-group" style="margin-bottom: 12px;">
          <label for="custom-task-date">Deadline Date</label>
          <input type="date" id="custom-task-date" />
        </div>

        <div id="task-form-error" class="inline-error" role="alert" hidden></div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px;">
          <button type="button" id="cancel-task-modal" class="secondary-button">Cancel</button>
          <button type="submit" class="primary-button">Add Task</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Edit Profile Modal -->
  <div id="profile-modal" class="modal-backdrop" hidden>
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
      <div class="panel-head">
        <div>
          <h2 id="profile-modal-title">Edit Owner Display Name</h2>
          <p class="subtitle">Update your displayed applicant name (ID: 19003431).</p>
        </div>
        <button type="button" id="close-profile-modal" class="btn-ghost" aria-label="Close modal">&times;</button>
      </div>

      <form id="profile-form">
        <div class="form-group" style="margin-bottom: 12px;">
          <label for="profile-name-input">Full Name</label>
          <input type="text" id="profile-name-input" value="Abdelrahman Elsayed" />
        </div>

        <div id="profile-form-error" class="inline-error" role="alert" hidden></div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px;">
          <button type="button" id="cancel-profile-modal" class="secondary-button">Cancel</button>
          <button type="submit" class="primary-button">Save Name</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast Notification -->
  <div id="toast" class="toast" role="status" hidden>
    <span id="toast-message"></span>
  </div>
</body>
</html>
