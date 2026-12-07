/* ==========================================================================
   Smart Task & Productivity Manager — Interactive JavaScript
   Features:
   1. Form Validation (Registration, Login, Contact)
   2. Light Mode / Dark Mode (with localStorage persistence)
   3. Interactive Responsive Navigation Menu
   4. Image Slider & Gallery Lightbox Preview
   5. Global Site Search & Inline Page Filtering
   6. Full Interactive Task & Project Manager + Live Dashboard & Focus Timer
   7. Scroll Progress, Back-to-Top, Reveal Animations & Toast Notifications
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    THEME: 'smarttask-theme',
    TASKS: 'smarttask-tasks-v1',
    NOTES: 'smarttask-notes-v1',
    POMO_LOG: 'smarttask-pomo-log-v1',
    USER: 'smarttask-user-v1',
    TIMER: 'smarttask-timer-sec'
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function qs(selector, scope = document) {
    return scope.querySelector(selector);
  }
  function qsa(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  }
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Toast Notification System */
  function showToast(message) {
    let container = qs('#toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     2. LIGHT MODE / DARK MODE
     ------------------------------------------------------------------------ */
  function applyTheme(theme, announce) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    const toggleBtn = qs('#theme-toggle');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      toggleBtn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    }
    if (announce) {
      showToast(isDark ? 'Dark mode enabled' : 'Light mode enabled');
    }
  }

  function initThemeToggle() {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(initial, false);

    const toggleBtn = qs('#theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark', true);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. INTERACTIVE RESPONSIVE NAVIGATION MENU
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const menuBtn = qs('#menu-toggle');
    const drawer = qs('#mobile-nav-drawer');
    if (!menuBtn || !drawer) return;

    function setOpen(open) {
      menuBtn.classList.toggle('is-open', open);
      drawer.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      drawer.hidden = !open;
    }

    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !drawer.classList.contains('is-open');
      setOpen(willOpen);
    });

    qsa('a', drawer).forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (drawer.classList.contains('is-open') && !drawer.contains(e.target) && !menuBtn.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     SHARED TASK STORE (localStorage) — Used by Dashboard, Workspace & Search
     ------------------------------------------------------------------------ */
  const DEFAULT_TASKS = [
    {
      id: 't-1',
      title: 'Review data normalization',
      project: 'WDT-2 Study',
      priority: 'medium',
      status: 'completed',
      dueDate: '2026-12-07',
      time: '09:00',
      notes: 'Complete 1NF, 2NF, and 3NF examples for semester notes.'
    },
    {
      id: 't-2',
      title: 'Build CSS grid for dashboard',
      project: 'Smart Task UI',
      priority: 'high',
      status: 'in-progress',
      dueDate: '2026-12-08',
      time: '11:30',
      notes: 'Verify responsive alignment across desktop, tablet, and mobile.'
    },
    {
      id: 't-3',
      title: 'Read WDT-2 unit notes',
      project: 'WDT-2 Study',
      priority: 'low',
      status: 'pending',
      dueDate: '2026-12-09',
      time: '14:00',
      notes: 'Focus on DOM manipulation, events, and regex form validation.'
    },
    {
      id: 't-4',
      title: 'Test registration & login form validation',
      project: 'JavaScript Lab',
      priority: 'high',
      status: 'in-progress',
      dueDate: '2026-12-08',
      time: '16:00',
      notes: 'Check email format, 10-digit mobile number, and strong password checks.'
    },
    {
      id: 't-5',
      title: 'Prepare gallery image slider & lightbox',
      project: 'Smart Task UI',
      priority: 'medium',
      status: 'completed',
      dueDate: '2026-12-07',
      time: '17:15',
      notes: 'Include previous/next navigation, dots, autoplay, and enlarged preview.'
    },
    {
      id: 't-6',
      title: 'Verify dark mode contrast across all pages',
      project: 'QA & Review',
      priority: 'high',
      status: 'pending',
      dueDate: '2026-12-10',
      time: '18:00',
      notes: 'Check readability on Home, About, Division, Gallery, Contact, Login, Registration.'
    }
  ];

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (!raw) {
        saveTasks(DEFAULT_TASKS);
        return DEFAULT_TASKS.slice();
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_TASKS.slice();
    } catch {
      return DEFAULT_TASKS.slice();
    }
  }

  function saveTasks(tasks) {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota issues
    }
  }

  function getTaskMetrics(tasks) {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    const pending = tasks.filter((t) => t.status !== 'completed').length;
    const highPriority = tasks.filter((t) => t.priority === 'high' && t.status !== 'completed').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, highPriority, progress };
  }

  /* ------------------------------------------------------------------------
     5. SEARCH FUNCTIONALITY (Global Modal Search + Inline Filters)
     ------------------------------------------------------------------------ */
  const SITE_SEARCH_INDEX = [
    { category: 'Pages', title: 'Home — Smart Task Overview', desc: 'Hero overview, live dashboard preview, deep work timer, and productivity rhythm.', url: 'index.html', keywords: 'home dashboard hero timer productivity' },
    { category: 'Pages', title: 'Live Workspace — Tasks, Focus & Projects', desc: 'Dedicated interactive workspace to create, edit, delete tasks, run Pomodoro focus sessions, track projects, weekly pulse, and notes.', url: 'workspace.html', keywords: 'workspace live tasks projects focus pomodoro weekly pulse notes crud' },
    { category: 'Pages', title: 'About — Vision & Objectives', desc: 'Introduction, problem statement, objectives, key features, benefits, and future scope.', url: 'about.html', keywords: 'about introduction problem statement objectives benefits scope' },
    { category: 'Pages', title: 'Division — 5 Core Modules', desc: 'Task Management, Priority Management, Progress Tracking, Productivity Dashboard, and User Management.', url: 'division.html', keywords: 'division modules architecture workflow priority status' },
    { category: 'Pages', title: 'Gallery — Image Slider & Visual Studies', desc: 'Interactive image slider and clickable lightbox preview of all 8 workspace visuals.', url: 'gallery.html', keywords: 'gallery images slider lightbox preview visuals svg screenshots' },
    { category: 'Pages', title: 'Contact — Send a Note & FAQ', desc: 'Validated contact form, college contact details, working hours, and frequently asked questions.', url: 'contact.html', keywords: 'contact email phone address faq help support form' },
    { category: 'Pages', title: 'Login — Workspace Sign In', desc: 'Validated login form with email format check, password validation, and remember me option.', url: 'login.html', keywords: 'login sign in password email account auth' },
    { category: 'Pages', title: 'Registration — Create Workspace Account', desc: 'Complete validated registration form with name, username, email, mobile number, strong password, DOB, and terms.', url: 'registration.html', keywords: 'registration register signup account mobile phone password dob gender' },

    { category: 'Divisions', title: '01 / Task Management', desc: 'Add, edit, delete, complete, and organize daily tasks and projects in one structured view.', url: 'division.html#div-task-management', keywords: 'add edit delete view organize task management list' },
    { category: 'Divisions', title: '02 / Priority Management', desc: 'Classify tasks by High, Medium, and Low priority labels to protect urgent focus.', url: 'division.html#div-priority-management', keywords: 'high medium low priority urgent focus decide' },
    { category: 'Divisions', title: '03 / Progress Tracking', desc: 'Track tasks across Pending, In Progress, and Completed workflow stages.', url: 'division.html#div-progress-tracking', keywords: 'pending in progress completed tracking milestone status' },
    { category: 'Divisions', title: '04 / Productivity Dashboard', desc: 'Live summary of total, completed, pending, high-priority counts, and overall completion percentage.', url: 'division.html#div-productivity-dashboard', keywords: 'dashboard analytics stats metrics progress percentage' },
    { category: 'Divisions', title: '05 / User Management', desc: 'Validated login, registration, and personalized user session greeting in the browser.', url: 'division.html#div-user-management', keywords: 'user management profile login registration identity' },

    { category: 'Gallery', title: 'Task Planning Board', desc: 'Start with the signal, not the noise — organized daily work items and priorities.', url: 'gallery.html#gallery-item-1', keywords: 'task planning board today view signal' },
    { category: 'Gallery', title: 'Productivity Progress Ring', desc: 'Protect the middle — circular productivity progress indicator showing completion percentage.', url: 'gallery.html#gallery-item-2', keywords: 'productivity progress ring focus block percentage' },
    { category: 'Gallery', title: 'Digital Workspace Layout', desc: 'Make space for the work — calm panels and notes keeping the next decision close.', url: 'gallery.html#gallery-item-3', keywords: 'digital workspace panels notes layout' },
    { category: 'Gallery', title: 'Weekly Calendar Planning', desc: 'See the week together — highlighted dates aligning time and tasks.', url: 'gallery.html#gallery-item-4', keywords: 'calendar planning weekly schedule dates' },
    { category: 'Gallery', title: 'Team Collaboration', desc: 'Move together — shared milestones giving group projects a visible rhythm.', url: 'gallery.html#gallery-item-5', keywords: 'team collaboration group work milestones' },
    { category: 'Gallery', title: 'Task Dashboard Overview', desc: 'Keep the whole picture — summary cards, sidebar navigation, and progress ring.', url: 'gallery.html#gallery-item-6', keywords: 'dashboard overview summary cards navigation' },
    { category: 'Gallery', title: 'Time Management', desc: 'Make space for what matters — deep work clock and intentional time boundaries.', url: 'gallery.html#gallery-item-7', keywords: 'time management clock boundary focus timer' },
    { category: 'Gallery', title: 'Goal Setting', desc: 'Choose a direction — turning long-term academic goals into visible next steps.', url: 'gallery.html#gallery-item-8', keywords: 'goal setting target direction objectives' },

    { category: 'FAQ', title: 'Is Smart Task interactive?', desc: 'Yes — powered by HTML5, CSS3, and vanilla JavaScript with task CRUD, dark mode, validation, slider, and search.', url: 'contact.html#faq', keywords: 'interactive working javascript features faq' },
    { category: 'FAQ', title: 'Who is Smart Task designed for?', desc: 'Students managing academic work and professionals looking for a calm daily planning system.', url: 'contact.html#faq', keywords: 'students professionals audience users' },
    { category: 'FAQ', title: 'Which technologies power this website?', desc: 'Semantic HTML5, modular CSS3 with Dark Mode variables, and pure vanilla JavaScript with localStorage.', url: 'contact.html#faq', keywords: 'technologies html5 css3 javascript localstorage' }
  ];

  function buildSearchModal() {
    if (qs('#global-search-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'global-search-modal';
    modal.className = 'search-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Search website content');
    modal.innerHTML = `
      <div class="search-modal-card">
        <div class="search-input-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input id="global-search-input" type="search" placeholder="Search pages, divisions, tasks, gallery, FAQs..." autocomplete="off" aria-label="Search Smart Task website">
          <button type="button" id="global-search-close" class="search-close-btn" aria-label="Close search">ESC</button>
        </div>
        <div class="search-filters" role="tablist" aria-label="Filter search results">
          <button type="button" class="search-filter-pill is-active" data-filter="All">All</button>
          <button type="button" class="search-filter-pill" data-filter="Pages">Pages</button>
          <button type="button" class="search-filter-pill" data-filter="Divisions">Divisions</button>
          <button type="button" class="search-filter-pill" data-filter="Gallery">Gallery</button>
          <button type="button" class="search-filter-pill" data-filter="Tasks">My Tasks</button>
          <button type="button" class="search-filter-pill" data-filter="FAQ">FAQ</button>
        </div>
        <div id="global-search-results" class="search-results"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escapedQuery})`, 'gi'), '<mark>$1</mark>');
  }

  function initGlobalSearch() {
    buildSearchModal();
    const modal = qs('#global-search-modal');
    const input = qs('#global-search-input');
    const closeBtn = qs('#global-search-close');
    const resultsEl = qs('#global-search-results');
    const triggerBtn = qs('#search-toggle');
    const filterPills = qsa('.search-filter-pill', modal);

    let activeCategory = 'All';

    function getCombinedIndex() {
      const liveTasks = loadTasks().map((t) => ({
        category: 'Tasks',
        title: t.title,
        desc: `${t.project} · Priority: ${t.priority.toUpperCase()} · Status: ${t.status.replace('-', ' ')}${t.dueDate ? ' · Due: ' + t.dueDate : ''}`,
        url: 'workspace.html#today',
        keywords: `${t.title} ${t.project} ${t.priority} ${t.status} ${t.notes || ''}`
      }));
      return [...liveTasks, ...SITE_SEARCH_INDEX];
    }

    function renderResults() {
      const query = input.value.trim().toLowerCase();
      const items = getCombinedIndex().filter((item) => {
        if (activeCategory !== 'All' && item.category !== activeCategory) return false;
        if (!query) return true;
        const haystack = `${item.title} ${item.desc} ${item.keywords} ${item.category}`.toLowerCase();
        return haystack.includes(query);
      });

      if (items.length === 0) {
        resultsEl.innerHTML = `
          <div class="search-empty">
            No matching results found for "<strong>${escapeHtml(input.value.trim())}</strong>".
            <div class="search-suggestions">
              <button type="button" data-suggest="Priority">Priority</button>
              <button type="button" data-suggest="Dashboard">Dashboard</button>
              <button type="button" data-suggest="Gallery">Gallery</button>
              <button type="button" data-suggest="Registration">Registration</button>
              <button type="button" data-suggest="WDT-2">WDT-2</button>
            </div>
          </div>
        `;
        qsa('[data-suggest]', resultsEl).forEach((btn) => {
          btn.addEventListener('click', () => {
            input.value = btn.dataset.suggest;
            activeCategory = 'All';
            filterPills.forEach((p) => p.classList.toggle('is-active', p.dataset.filter === 'All'));
            renderResults();
            input.focus();
          });
        });
        return;
      }

      resultsEl.innerHTML = items.slice(0, 14).map((item) => `
        <a class="search-result-item" href="${escapeHtml(item.url)}">
          <div class="search-result-meta">
            <span class="search-result-badge">${escapeHtml(item.category)}</span>
            <span class="search-result-page">${escapeHtml(item.url)}</span>
          </div>
          <div class="search-result-title">${highlightMatch(item.title, input.value.trim())}</div>
          <div class="search-result-desc">${highlightMatch(item.desc, input.value.trim())}</div>
        </a>
      `).join('');

      qsa('.search-result-item', resultsEl).forEach((a) => {
        a.addEventListener('click', () => closeModal());
      });
    }

    function openModal() {
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      renderResults();
      setTimeout(() => input.focus(), 60);
    }

    function closeModal() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    if (triggerBtn) triggerBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    input.addEventListener('input', renderResults);

    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeCategory = pill.dataset.filter;
        filterPills.forEach((p) => p.classList.toggle('is-active', p === pill));
        renderResults();
      });
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        modal.classList.contains('is-open') ? closeModal() : openModal();
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        openModal();
      } else if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* Inline Page Search & Filter (Division & Gallery pages) */
  function initInlinePageFilters() {
    // Division page filter
    const divInput = qs('#division-search-input');
    const divRows = qsa('.module-list .module-row');
    const divCount = qs('#division-search-count');
    const divEmpty = qs('#division-empty-msg');

    if (divInput && divRows.length) {
      function filterDivisions() {
        const q = divInput.value.trim().toLowerCase();
        let shown = 0;
        divRows.forEach((row) => {
          const match = !q || row.textContent.toLowerCase().includes(q);
          row.classList.toggle('is-filtered-out', !match);
          if (match) shown++;
        });
        if (divCount) divCount.textContent = `Showing ${shown} of ${divRows.length} divisions`;
        if (divEmpty) divEmpty.hidden = shown > 0;
      }
      divInput.addEventListener('input', filterDivisions);
      filterDivisions();
    }

    // Gallery page filter
    const galInput = qs('#gallery-search-input');
    const galItems = qsa('.gallery-grid .gallery-item');
    const galChips = qsa('[data-gallery-filter]');
    const galCount = qs('#gallery-search-count');
    const galEmpty = qs('#gallery-empty-msg');

    if (galInput && galItems.length) {
      let activeTag = 'all';
      function filterGallery() {
        const q = galInput.value.trim().toLowerCase();
        let shown = 0;
        galItems.forEach((item) => {
          const tag = (item.dataset.category || 'all').toLowerCase();
          const textMatch = !q || item.textContent.toLowerCase().includes(q) || (qs('img', item)?.alt || '').toLowerCase().includes(q);
          const tagMatch = activeTag === 'all' || tag === activeTag;
          const visible = textMatch && tagMatch;
          item.classList.toggle('is-filtered-out', !visible);
          if (visible) shown++;
        });
        if (galCount) galCount.textContent = `Showing ${shown} of ${galItems.length} visuals`;
        if (galEmpty) galEmpty.hidden = shown > 0;
      }
      galInput.addEventListener('input', filterGallery);
      galChips.forEach((chip) => {
        chip.addEventListener('click', () => {
          activeTag = chip.dataset.galleryFilter;
          galChips.forEach((c) => c.classList.toggle('is-active', c === chip));
          filterGallery();
        });
      });
      filterGallery();
    }
  }

  /* ------------------------------------------------------------------------
     4. IMAGE SLIDER & GALLERY LIGHTBOX PREVIEW
     ------------------------------------------------------------------------ */
  function initGallerySliderAndLightbox() {
    const galleryItems = qsa('.gallery-grid .gallery-item');
    if (!galleryItems.length) return;

    const slidesData = galleryItems.map((fig, index) => {
      const img = qs('img', fig);
      const label = qs('figcaption small', fig)?.textContent.trim() || `0${index + 1}`;
      const title = qs('figcaption h3', fig)?.textContent.trim() || img?.alt || `Visual ${index + 1}`;
      const desc = qs('figcaption p', fig)?.textContent.trim() || '';
      return {
        index,
        src: img ? img.getAttribute('src') : '',
        alt: img ? img.getAttribute('alt') : title,
        label,
        title,
        desc
      };
    });

    /* --- Lightbox Modal --- */
    const lightbox = document.createElement('div');
    lightbox.id = 'gallery-lightbox';
    lightbox.className = 'lightbox-modal';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Enlarged gallery image preview');
    lightbox.innerHTML = `
      <div class="lightbox-card">
        <div class="lightbox-topbar">
          <span class="lightbox-meta" id="lightbox-meta">01 / 08</span>
          <div class="lightbox-actions">
            <button type="button" class="search-close-btn" id="lightbox-close" aria-label="Close preview">Close ✕</button>
          </div>
        </div>
        <div class="lightbox-body">
          <button type="button" class="lightbox-nav-btn lightbox-prev" id="lightbox-prev" aria-label="Previous image">‹</button>
          <img id="lightbox-img" src="" alt="">
          <button type="button" class="lightbox-nav-btn lightbox-next" id="lightbox-next" aria-label="Next image">›</button>
        </div>
        <div class="lightbox-caption">
          <h3 id="lightbox-title"></h3>
          <p id="lightbox-desc"></p>
        </div>
      </div>
    `;
    document.body.appendChild(lightbox);

    let currentLbIndex = 0;

    function updateLightbox(index) {
      currentLbIndex = (index + slidesData.length) % slidesData.length;
      const item = slidesData[currentLbIndex];
      qs('#lightbox-img', lightbox).src = item.src;
      qs('#lightbox-img', lightbox).alt = item.alt;
      qs('#lightbox-title', lightbox).textContent = item.title;
      qs('#lightbox-desc', lightbox).textContent = item.desc;
      qs('#lightbox-meta', lightbox).textContent = `${item.label}  ·  ${currentLbIndex + 1} / ${slidesData.length}`;
    }

    function openLightbox(index) {
      updateLightbox(index);
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      qs('#lightbox-close', lightbox).focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    qs('#lightbox-close', lightbox).addEventListener('click', closeLightbox);
    qs('#lightbox-prev', lightbox).addEventListener('click', () => updateLightbox(currentLbIndex - 1));
    qs('#lightbox-next', lightbox).addEventListener('click', () => updateLightbox(currentLbIndex + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') updateLightbox(currentLbIndex - 1);
      if (e.key === 'ArrowRight') updateLightbox(currentLbIndex + 1);
    });

    // Attach click & keyboard handlers to every gallery card
    galleryItems.forEach((fig, idx) => {
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', `Preview ${slidesData[idx].title} in full size`);
      if (!qs('.gallery-preview-pill', fig)) {
        const pill = document.createElement('span');
        pill.className = 'gallery-preview-pill';
        pill.textContent = 'Preview ⤢';
        fig.appendChild(pill);
      }
      fig.addEventListener('click', () => openLightbox(idx));
      fig.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    /* --- Interactive Image Slider --- */
    const sliderTrack = qs('#gallery-slider-track');
    const sliderDotsWrap = qs('#gallery-slider-dots');
    const sliderCounter = qs('#slider-counter');
    const prevBtn = qs('#slider-prev');
    const nextBtn = qs('#slider-next');
    const playBtn = qs('#slider-autoplay');
    const sliderStage = qs('#gallery-slider-stage');

    if (!sliderTrack || !sliderDotsWrap) return;

    sliderTrack.innerHTML = slidesData.map((s) => `
      <div class="slide-card">
        <div class="slide-media" data-open-lightbox="${s.index}" tabindex="0" role="button" aria-label="View ${escapeHtml(s.title)} larger">
          <img src="${escapeHtml(s.src)}" alt="${escapeHtml(s.alt)}">
          <span class="slide-zoom-hint">Click to enlarge ⤢</span>
        </div>
        <div class="slide-info">
          <small>${escapeHtml(s.label)}</small>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.desc)}</p>
          <button type="button" class="button button-small" data-open-lightbox="${s.index}">View Larger Preview ⤢</button>
        </div>
      </div>
    `).join('');

    sliderDotsWrap.innerHTML = slidesData.map((s, idx) => `
      <button type="button" class="slider-dot${idx === 0 ? ' is-active' : ''}" data-slide-to="${idx}" aria-label="Go to slide ${idx + 1}: ${escapeHtml(s.title)}"></button>
    `).join('');

    let slideIndex = 0;
    let isPlaying = true;
    let autoTimer = null;

    function goToSlide(idx) {
      slideIndex = (idx + slidesData.length) % slidesData.length;
      sliderTrack.style.transform = `translateX(-${slideIndex * 100}%)`;
      qsa('.slider-dot', sliderDotsWrap).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === slideIndex);
        dot.setAttribute('aria-current', i === slideIndex ? 'true' : 'false');
      });
      if (sliderCounter) {
        sliderCounter.textContent = `${String(slideIndex + 1).padStart(2, '0')} / ${String(slidesData.length).padStart(2, '0')}`;
      }
    }

    function startAuto() {
      stopAuto();
      if (!isPlaying) return;
      autoTimer = setInterval(() => goToSlide(slideIndex + 1), 4500);
    }

    function stopAuto() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = null;
    }

    prevBtn?.addEventListener('click', () => { goToSlide(slideIndex - 1); startAuto(); });
    nextBtn?.addEventListener('click', () => { goToSlide(slideIndex + 1); startAuto(); });
    playBtn?.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? 'Pause' : 'Play';
      playBtn.setAttribute('aria-pressed', String(!isPlaying));
      isPlaying ? startAuto() : stopAuto();
    });

    qsa('.slider-dot', sliderDotsWrap).forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.dataset.slideTo));
        startAuto();
      });
    });

    qsa('[data-open-lightbox]', sliderTrack).forEach((el) => {
      const open = () => openLightbox(Number(el.dataset.openLightbox));
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    // Pause on hover & touch swipe support
    if (sliderStage) {
      sliderStage.addEventListener('mouseenter', stopAuto);
      sliderStage.addEventListener('mouseleave', startAuto);
      let touchStartX = 0;
      sliderStage.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
      sliderStage.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 45) {
          goToSlide(diff < 0 ? slideIndex + 1 : slideIndex - 1);
          startAuto();
        }
      }, { passive: true });
    }

    goToSlide(0);
    startAuto();
  }

  /* ------------------------------------------------------------------------
     1. FORM VALIDATION (Registration, Login, Contact)
     ------------------------------------------------------------------------ */
  const REGEX = {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    USERNAME: /^[a-zA-Z0-9_]{3,30}$/,
    NAME: /^[a-zA-Z\s.'-]{2,80}$/,
    MOBILE_CLEAN: /^(\+?\d{1,3})?[6-9]\d{9}$/,
    MOBILE_INTL: /^(\+?\d{1,3})?\d{10}$/,
    UPPER: /[A-Z]/,
    LOWER: /[a-z]/,
    DIGIT: /\d/,
    SPECIAL: /[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/~`]/
  };

  function validateMobile(rawValue) {
    const cleaned = rawValue.replace(/[\s\-()]/g, '');
    return REGEX.MOBILE_CLEAN.test(cleaned) || REGEX.MOBILE_INTL.test(cleaned);
  }

  function evaluatePassword(pw) {
    const checks = {
      length: pw.length >= 8,
      upper: REGEX.UPPER.test(pw),
      lower: REGEX.LOWER.test(pw),
      digit: REGEX.DIGIT.test(pw),
      special: REGEX.SPECIAL.test(pw)
    };
    const score = Object.values(checks).filter(Boolean).length;
    return { checks, score, valid: score === 5 };
  }

  function setFieldError(input, message) {
    const field = input.closest('.form-field') || input.parentElement;
    let errEl = field.querySelector('.field-error');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'field-error';
      errEl.setAttribute('role', 'alert');
      field.appendChild(errEl);
    }
    if (message) {
      input.classList.add('is-invalid');
      input.classList.remove('is-valid');
      input.setAttribute('aria-invalid', 'true');
      errEl.textContent = message;
      errEl.classList.add('is-visible');
      return false;
    } else {
      input.classList.remove('is-invalid');
      if (input.value && input.value.trim() !== '') {
        input.classList.add('is-valid');
      }
      input.setAttribute('aria-invalid', 'false');
      errEl.textContent = '';
      errEl.classList.remove('is-visible');
      return true;
    }
  }

  function showFormFeedback(form, type, htmlMessage) {
    let box = form.querySelector('.form-feedback');
    if (!box) {
      box = document.createElement('div');
      box.className = 'form-feedback';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      form.appendChild(box);
    }
    box.className = `form-feedback is-visible is-${type}`;
    box.innerHTML = htmlMessage;
  }

  function setupPasswordToggles() {
    qsa('input[type="password"]').forEach((input) => {
      if (input.parentElement.classList.contains('input-wrap-pw')) return;
      const wrap = document.createElement('div');
      wrap.className = 'input-wrap-pw';
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pw-toggle-btn';
      btn.textContent = 'Show';
      btn.setAttribute('aria-label', 'Toggle password visibility');
      btn.addEventListener('click', () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
      });
      wrap.appendChild(btn);
    });
  }

  function initFormValidation() {
    setupPasswordToggles();

    /* --- 1A. REGISTRATION FORM --- */
    const regForm = qs('#registration-form');
    if (regForm) {
      const nameEl = qs('#register-name', regForm);
      const userEl = qs('#register-username', regForm);
      const emailEl = qs('#register-email', regForm);
      const phoneEl = qs('#register-phone', regForm);
      const pwEl = qs('#register-password', regForm);
      const cpwEl = qs('#register-confirm-password', regForm);
      const dobEl = qs('#register-dob', regForm);
      const genderEl = qs('#register-gender', regForm);
      const termsEl = qs('input[name="terms"]', regForm);

      // Password Strength Meter
      const pwField = pwEl.closest('.form-field');
      const meter = document.createElement('div');
      meter.className = 'pw-strength';
      meter.innerHTML = `<div class="pw-strength-bar"><div class="pw-strength-fill"></div></div><span class="pw-strength-label"></span>`;
      pwField.appendChild(meter);

      function updateStrength() {
        const val = pwEl.value;
        if (!val) {
          meter.classList.remove('is-visible');
          return;
        }
        meter.classList.add('is-visible');
        const { score } = evaluatePassword(val);
        const fill = qs('.pw-strength-fill', meter);
        const label = qs('.pw-strength-label', meter);
        const levels = [
          { w: '20%', c: '#c84b38', t: 'Very weak — add uppercase, number & symbol' },
          { w: '40%', c: '#d5724d', t: 'Weak — needs 8+ chars, mixed case, number & symbol' },
          { w: '65%', c: '#d59b4d', t: 'Fair — almost meets all requirements' },
          { w: '85%', c: '#5b9e82', t: 'Good — add one more character type' },
          { w: '100%', c: '#205b57', t: 'Strong password ✓' }
        ];
        const lvl = levels[Math.max(0, score - 1)];
        fill.style.width = lvl.w;
        fill.style.backgroundColor = lvl.c;
        label.textContent = lvl.t;
      }

      const validators = {
        name: () => {
          const v = nameEl.value.trim();
          if (!v) return setFieldError(nameEl, 'Full name is required.');
          if (v.length < 2) return setFieldError(nameEl, 'Full name must be at least 2 characters.');
          if (!REGEX.NAME.test(v)) return setFieldError(nameEl, 'Full name should contain only letters and spaces.');
          return setFieldError(nameEl, '');
        },
        username: () => {
          const v = userEl.value.trim();
          if (!v) return setFieldError(userEl, 'Username is required.');
          if (!REGEX.USERNAME.test(v)) return setFieldError(userEl, 'Use 3–30 characters: letters, numbers, or underscores only.');
          return setFieldError(userEl, '');
        },
        email: () => {
          const v = emailEl.value.trim();
          if (!v) return setFieldError(emailEl, 'Email address is required.');
          if (!REGEX.EMAIL.test(v)) return setFieldError(emailEl, 'Please enter a valid email address (e.g. name@example.com).');
          return setFieldError(emailEl, '');
        },
        phone: () => {
          const v = phoneEl.value.trim();
          if (!v) return setFieldError(phoneEl, 'Mobile number is required.');
          if (!validateMobile(v)) return setFieldError(phoneEl, 'Enter a valid 10-digit mobile number (e.g. +91 98765 43210).');
          return setFieldError(phoneEl, '');
        },
        password: () => {
          const v = pwEl.value;
          updateStrength();
          if (!v) return setFieldError(pwEl, 'Password is required.');
          const res = evaluatePassword(v);
          if (!res.checks.length) return setFieldError(pwEl, 'Password must be at least 8 characters long.');
          if (!res.checks.upper) return setFieldError(pwEl, 'Include at least one uppercase letter (A–Z).');
          if (!res.checks.lower) return setFieldError(pwEl, 'Include at least one lowercase letter (a–z).');
          if (!res.checks.digit) return setFieldError(pwEl, 'Include at least one number (0–9).');
          if (!res.checks.special) return setFieldError(pwEl, 'Include at least one special character (!@#$%^&*).');
          return setFieldError(pwEl, '');
        },
        confirmPassword: () => {
          const v = cpwEl.value;
          if (!v) return setFieldError(cpwEl, 'Please confirm your password.');
          if (v !== pwEl.value) return setFieldError(cpwEl, 'Passwords do not match.');
          return setFieldError(cpwEl, '');
        },
        dob: () => {
          const v = dobEl.value;
          if (!v) return setFieldError(dobEl, 'Date of birth is required.');
          const birth = new Date(v);
          const today = new Date();
          if (isNaN(birth.getTime()) || birth >= today) return setFieldError(dobEl, 'Date of birth must be in the past.');
          const age = today.getFullYear() - birth.getFullYear();
          if (age < 10 || age > 120) return setFieldError(dobEl, 'Please enter a valid date of birth (age 10+).');
          return setFieldError(dobEl, '');
        },
        gender: () => {
          if (!genderEl.value) return setFieldError(genderEl, 'Please select a gender option.');
          return setFieldError(genderEl, '');
        },
        terms: () => {
          let err = qs('#terms-error', regForm);
          if (!err) {
            err = document.createElement('span');
            err.id = 'terms-error';
            err.className = 'field-error checkbox-error';
            err.setAttribute('role', 'alert');
            termsEl.closest('label').insertAdjacentElement('afterend', err);
          }
          if (!termsEl.checked) {
            err.textContent = 'You must agree to the Terms and Conditions to register.';
            err.classList.add('is-visible');
            return false;
          }
          err.textContent = '';
          err.classList.remove('is-visible');
          return true;
        }
      };

      const bindings = [
        [nameEl, validators.name],
        [userEl, validators.username],
        [emailEl, validators.email],
        [phoneEl, validators.phone],
        [pwEl, () => { validators.password(); if (cpwEl.value) validators.confirmPassword(); }],
        [cpwEl, validators.confirmPassword],
        [dobEl, validators.dob],
        [genderEl, validators.gender]
      ];

      bindings.forEach(([el, fn]) => {
        el.addEventListener('blur', fn);
        el.addEventListener('input', () => {
          if (el.classList.contains('is-invalid') || el === pwEl || el === cpwEl) fn();
        });
      });
      termsEl.addEventListener('change', validators.terms);

      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const results = Object.values(validators).map((fn) => fn());
        if (results.every(Boolean)) {
          const userData = { name: nameEl.value.trim(), username: userEl.value.trim(), email: emailEl.value.trim() };
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
          showFormFeedback(
            regForm,
            'success',
            `<strong>Registration validated!</strong> Welcome, ${escapeHtml(userData.name)}. Your workspace profile is ready — <a href="workspace.html" style="text-decoration:underline;font-weight:700;">open your interactive dashboard →</a>`
          );
          showToast(`Welcome, ${userData.name}! Registration successful.`);
          regForm.reset();
          meter.classList.remove('is-visible');
          qsa('.is-valid', regForm).forEach((el) => el.classList.remove('is-valid'));
        } else {
          showFormFeedback(regForm, 'error', '<strong>Please fix the highlighted fields</strong> before completing registration.');
          const firstInvalid = qs('.is-invalid', regForm) || termsEl;
          firstInvalid?.focus();
        }
      });
    }

    /* --- 1B. LOGIN FORM --- */
    const loginForm = qs('#login-form');
    if (loginForm) {
      const emailEl = qs('#login-email', loginForm);
      const pwEl = qs('#login-password', loginForm);
      const rememberEl = qs('input[name="remember"]', loginForm);

      // Prefill remembered email if saved
      try {
        const savedUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null');
        if (savedUser?.remember && savedUser.email) {
          emailEl.value = savedUser.email;
          if (rememberEl) rememberEl.checked = true;
        }
      } catch {}

      function validateEmail() {
        const v = emailEl.value.trim();
        if (!v) return setFieldError(emailEl, 'Email address is required.');
        if (!REGEX.EMAIL.test(v)) return setFieldError(emailEl, 'Please enter a valid email format (e.g. you@example.com).');
        return setFieldError(emailEl, '');
      }

      function validatePassword() {
        const v = pwEl.value;
        if (!v) return setFieldError(pwEl, 'Password is required.');
        if (v.length < 8) return setFieldError(pwEl, 'Password must be at least 8 characters.');
        if (!REGEX.DIGIT.test(v) || !/[a-zA-Z]/.test(v)) {
          return setFieldError(pwEl, 'Password must include both letters and numbers.');
        }
        return setFieldError(pwEl, '');
      }

      emailEl.addEventListener('blur', validateEmail);
      pwEl.addEventListener('blur', validatePassword);
      emailEl.addEventListener('input', () => { if (emailEl.classList.contains('is-invalid')) validateEmail(); });
      pwEl.addEventListener('input', () => { if (pwEl.classList.contains('is-invalid')) validatePassword(); });

      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const okEmail = validateEmail();
        const okPw = validatePassword();
        if (okEmail && okPw) {
          const email = emailEl.value.trim();
          const nameGuess = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
          const existing = (() => {
            try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null'); } catch { return null; }
          })();
          const displayName = (existing && existing.email === email && existing.name) ? existing.name : nameGuess;
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({
            name: displayName,
            email,
            remember: Boolean(rememberEl?.checked)
          }));
          showFormFeedback(
            loginForm,
            'success',
            `<strong>Sign-in validated!</strong> Welcome back, ${escapeHtml(displayName)}. <a href="workspace.html" style="text-decoration:underline;font-weight:700;">Go to your workspace →</a>`
          );
          showToast(`Signed in as ${displayName}`);
        } else {
          showFormFeedback(loginForm, 'error', '<strong>Unable to sign in.</strong> Please check your email and password.');
          qs('.is-invalid', loginForm)?.focus();
        }
      });
    }

    /* --- 1C. CONTACT FORM --- */
    const contactForm = qs('#contact-form');
    if (contactForm) {
      const nameEl = qs('#contact-name', contactForm);
      const emailEl = qs('#contact-email', contactForm);
      const phoneEl = qs('#contact-phone', contactForm);
      const topicEl = qs('#contact-topic', contactForm);
      const msgEl = qs('#contact-message', contactForm);

      // Character counter for message
      const msgField = msgEl.closest('.form-field');
      const counter = document.createElement('span');
      counter.className = 'char-counter';
      counter.textContent = '0 / 500 characters (min 10)';
      msgField.appendChild(counter);

      const validators = {
        name: () => {
          const v = nameEl.value.trim();
          if (!v) return setFieldError(nameEl, 'Full name is required.');
          if (v.length < 2) return setFieldError(nameEl, 'Please enter at least 2 characters.');
          if (!REGEX.NAME.test(v)) return setFieldError(nameEl, 'Name should contain letters and spaces only.');
          return setFieldError(nameEl, '');
        },
        email: () => {
          const v = emailEl.value.trim();
          if (!v) return setFieldError(emailEl, 'Email address is required.');
          if (!REGEX.EMAIL.test(v)) return setFieldError(emailEl, 'Please enter a valid email address.');
          return setFieldError(emailEl, '');
        },
        phone: () => {
          if (!phoneEl) return true;
          const v = phoneEl.value.trim();
          if (!v) return setFieldError(phoneEl, 'Mobile number is required.');
          if (!validateMobile(v)) return setFieldError(phoneEl, 'Enter a valid 10-digit mobile number (e.g. +91 98765 43210).');
          return setFieldError(phoneEl, '');
        },
        topic: () => {
          if (!topicEl.value) return setFieldError(topicEl, 'Please choose a subject or topic.');
          return setFieldError(topicEl, '');
        },
        message: () => {
          const v = msgEl.value.trim();
          counter.textContent = `${v.length} / 500 characters (min 10)`;
          if (!v) return setFieldError(msgEl, 'Please write a message.');
          if (v.length < 10) return setFieldError(msgEl, `Message must be at least 10 characters (${10 - v.length} more needed).`);
          if (v.length > 500) return setFieldError(msgEl, 'Message cannot exceed 500 characters.');
          return setFieldError(msgEl, '');
        }
      };

      nameEl.addEventListener('blur', validators.name);
      emailEl.addEventListener('blur', validators.email);
      if (phoneEl) {
        phoneEl.addEventListener('blur', validators.phone);
        phoneEl.addEventListener('input', () => { if (phoneEl.classList.contains('is-invalid')) validators.phone(); });
      }
      topicEl.addEventListener('change', validators.topic);
      msgEl.addEventListener('input', validators.message);
      msgEl.addEventListener('blur', validators.message);
      nameEl.addEventListener('input', () => { if (nameEl.classList.contains('is-invalid')) validators.name(); });
      emailEl.addEventListener('input', () => { if (emailEl.classList.contains('is-invalid')) validators.email(); });

      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = Object.values(validators).map((fn) => fn()).every(Boolean);
        if (ok) {
          const sender = nameEl.value.trim();
          showFormFeedback(
            contactForm,
            'success',
            `<strong>Message validated!</strong> Thank you, ${escapeHtml(sender)}. Your inquiry on "<em>${escapeHtml(topicEl.value)}</em>" passed all checks.`
          );
          showToast('Contact form validated and ready!');
          contactForm.reset();
          counter.textContent = '0 / 500 characters (min 10)';
          qsa('.is-valid', contactForm).forEach((el) => el.classList.remove('is-valid'));
        } else {
          showFormFeedback(contactForm, 'error', '<strong>Please review the form.</strong> Some required fields need attention.');
          qs('.is-invalid', contactForm)?.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. FULL INTERACTIVE TASK & PROJECT MANAGEMENT + LIVE DASHBOARD
     ------------------------------------------------------------------------ */
  function initTaskAndDashboard() {
    let tasks = loadTasks();
    let dashFilter = 'all';
    let editingId = null;

    // Personalize greeting & live date on Home Dashboard
    const kickerEl = qs('#dash-date');
    const greetingEl = qs('#dash-greeting');
    const avatarEl = qs('#dash-avatar');

    if (kickerEl) {
      const now = new Date();
      kickerEl.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      });
    }
    if (greetingEl) {
      const hour = new Date().getHours();
      const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
      let userName = 'Student';
      try {
        const u = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null');
        if (u && u.name) userName = u.name.split(' ')[0];
      } catch {}
      greetingEl.innerHTML = `${greet}, ${escapeHtml(userName)}<span class="accent-period">.</span>`;
      if (avatarEl) {
        avatarEl.textContent = userName.slice(0, 2).toUpperCase();
      }
    }

    // Sync Division Page live stats if on division.html
    function syncDivisionStats() {
      const divStats = qs('#division-live-stats');
      if (!divStats) return;
      const m = getTaskMetrics(tasks);
      divStats.innerHTML = `
        <span><b>${m.total}</b>Total</span>
        <span><b>${m.completed}</b>Done</span>
        <span><b>${m.pending}</b>Pending</span>
        <span><b>${m.highPriority}</b>High</span>
        <span><b>${m.progress}%</b>Progress</span>
      `;
    }

    // Render Home Hero Live Dashboard
    function renderHeroDashboard() {
      const listEl = qs('#hero-task-list');
      if (!listEl) return;
      const m = getTaskMetrics(tasks);

      const elProg = qs('#dash-progress-pct');
      const elRing = qs('#dash-progress-ring');
      const elTotal = qs('#dash-total');
      const elDone = qs('#dash-completed');
      const elPend = qs('#dash-pending');
      const elHigh = qs('#dash-high');
      const elSideCount = qs('#dash-side-count');

      if (elProg) elProg.innerHTML = `${m.progress}<sup>%</sup>`;
      if (elRing) elRing.textContent = `${m.completed} / ${m.total}`;
      if (elTotal) elTotal.textContent = m.total;
      if (elDone) elDone.textContent = m.completed;
      if (elPend) elPend.textContent = m.pending;
      if (elHigh) elHigh.textContent = m.highPriority;
      if (elSideCount) elSideCount.textContent = m.pending;

      const filtered = tasks.filter((t) => {
        if (dashFilter === 'open') return t.status !== 'completed';
        if (dashFilter === 'done') return t.status === 'completed';
        return true;
      }).slice(0, 4);

      if (!filtered.length) {
        listEl.innerHTML = `<div class="task-line"><span></span><span>No tasks in this view — add one below!</span><b></b></div>`;
        return;
      }

      listEl.innerHTML = filtered.map((t) => `
        <div class="task-line task-line-interactive ${t.status === 'completed' ? 'done' : ''}" data-hero-toggle="${escapeHtml(t.id)}" title="Click to toggle complete">
          <span class="check">${t.status === 'completed' ? '✓' : ''}</span>
          <span class="task-title-wrap">
            <i class="task-prio-dot ${escapeHtml(t.priority)}" aria-hidden="true"></i>
            <span class="task-title-text">${escapeHtml(t.title)}</span>
          </span>
          <span class="task-right">
            <b>${escapeHtml(t.time || t.priority)}</b>
            <button type="button" class="task-del-btn" data-hero-delete="${escapeHtml(t.id)}" aria-label="Delete task ${escapeHtml(t.title)}">×</button>
          </span>
        </div>
      `).join('');

      qsa('[data-hero-toggle]', listEl).forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('[data-hero-delete]')) return;
          toggleTaskComplete(row.dataset.heroToggle);
        });
      });

      qsa('[data-hero-delete]', listEl).forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteTask(btn.dataset.heroDelete);
        });
      });
    }

    // Render Full Interactive Task & Project Workspace
    function renderFullWorkspace() {
      const wsList = qs('#ws-task-list');
      if (!wsList) return;
      const m = getTaskMetrics(tasks);

      const statTotal = qs('#ws-stat-total');
      const statDone = qs('#ws-stat-done');
      const statProgress = qs('#ws-stat-inprogress');
      const statPending = qs('#ws-stat-pending');
      const statPct = qs('#ws-stat-pct');
      const barFill = qs('#ws-progress-fill');
      const tabTasksCount = qs('#tab-count-tasks');

      if (statTotal) statTotal.textContent = m.total;
      if (statDone) statDone.textContent = m.completed;
      if (statProgress) statProgress.textContent = m.inProgress;
      if (statPending) statPending.textContent = m.pending;
      if (statPct) statPct.textContent = `${m.progress}%`;
      if (barFill) barFill.style.width = `${m.progress}%`;
      if (tabTasksCount) tabTasksCount.textContent = m.total;

      const query = (qs('#ws-search-input')?.value || '').trim().toLowerCase();
      const statusFilter = qs('#ws-filter-status')?.value || 'all';
      const prioFilter = qs('#ws-filter-priority')?.value || 'all';

      const visible = tasks.filter((t) => {
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        if (prioFilter !== 'all' && t.priority !== prioFilter) return false;
        if (query) {
          const hay = `${t.title} ${t.project} ${t.notes || ''} ${t.priority} ${t.status}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      if (!visible.length) {
        wsList.innerHTML = `<div class="ws-empty">No tasks match your current filters. Create a new task on the left or clear filters.</div>`;
        return;
      }

      wsList.innerHTML = visible.map((t) => {
        const isDone = t.status === 'completed';
        const statusLabel = t.status === 'in-progress' ? 'In Progress' : isDone ? 'Completed' : 'Pending';
        const statusCls = t.status === 'in-progress' ? 'status-progress' : isDone ? 'status-completed' : 'status-pending';
        return `
          <article class="ws-task-card prio-${escapeHtml(t.priority)} ${isDone ? 'is-completed' : ''}">
            <button type="button" class="ws-check-btn ${isDone ? 'is-checked' : ''}" data-ws-toggle="${escapeHtml(t.id)}" aria-label="Mark ${escapeHtml(t.title)} as ${isDone ? 'pending' : 'completed'}">${isDone ? '✓' : ''}</button>
            <div>
              <h4 class="ws-task-title">${escapeHtml(t.title)}</h4>
              ${t.notes ? `<p class="ws-task-notes">${escapeHtml(t.notes)}</p>` : ''}
              <div class="ws-task-tags">
                <span class="ws-badge">${escapeHtml(t.project || 'General')}</span>
                <span class="ws-badge prio-${escapeHtml(t.priority)}">${escapeHtml(t.priority)} priority</span>
                <span class="ws-badge ${statusCls}">${statusLabel}</span>
                ${t.dueDate ? `<span class="ws-badge">Due: ${escapeHtml(t.dueDate)}</span>` : ''}
              </div>
            </div>
            <div class="ws-task-actions">
              <button type="button" class="ws-action-btn" data-ws-cycle="${escapeHtml(t.id)}" title="Advance status">Next Status</button>
              <button type="button" class="ws-action-btn" data-ws-edit="${escapeHtml(t.id)}">Edit</button>
              <button type="button" class="ws-action-btn danger" data-ws-delete="${escapeHtml(t.id)}">Delete</button>
            </div>
          </article>
        `;
      }).join('');

      qsa('[data-ws-toggle]', wsList).forEach((b) => b.addEventListener('click', () => toggleTaskComplete(b.dataset.wsToggle)));
      qsa('[data-ws-cycle]', wsList).forEach((b) => b.addEventListener('click', () => cycleTaskStatus(b.dataset.wsCycle)));
      qsa('[data-ws-edit]', wsList).forEach((b) => b.addEventListener('click', () => startEditTask(b.dataset.wsEdit)));
      qsa('[data-ws-delete]', wsList).forEach((b) => b.addEventListener('click', () => deleteTask(b.dataset.wsDelete)));
    }

    function renderAll() {
      saveTasks(tasks);
      renderHeroDashboard();
      renderFullWorkspace();
      syncDivisionStats();
    }

    function toggleTaskComplete(id) {
      tasks = tasks.map((t) => {
        if (t.id !== id) return t;
        const nextStatus = t.status === 'completed' ? 'pending' : 'completed';
        return { ...t, status: nextStatus };
      });
      renderAll();
      showToast('Task status updated');
    }

    function cycleTaskStatus(id) {
      const order = ['pending', 'in-progress', 'completed'];
      tasks = tasks.map((t) => {
        if (t.id !== id) return t;
        const next = order[(order.indexOf(t.status) + 1) % order.length];
        return { ...t, status: next };
      });
      renderAll();
      showToast('Moved task to next stage');
    }

    function deleteTask(id) {
      const target = tasks.find((t) => t.id === id);
      tasks = tasks.filter((t) => t.id !== id);
      if (editingId === id) resetWsForm();
      renderAll();
      if (target) showToast(`Deleted "${target.title}"`);
    }

    function startEditTask(id) {
      const task = tasks.find((t) => t.id === id);
      const form = qs('#ws-task-form');
      if (!task || !form) return;
      editingId = id;
      qs('#ws-title', form).value = task.title;
      qs('#ws-project', form).value = task.project || '';
      qs('#ws-priority', form).value = task.priority;
      qs('#ws-status', form).value = task.status;
      qs('#ws-due', form).value = task.dueDate || '';
      qs('#ws-notes', form).value = task.notes || '';
      qs('#ws-form-heading').textContent = 'Edit task';
      qs('#ws-submit-btn').textContent = 'Update Task ✓';
      const cancelBtn = qs('#ws-cancel-edit');
      if (cancelBtn) cancelBtn.hidden = false;
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      qs('#ws-title', form).focus();
    }

    function resetWsForm() {
      const form = qs('#ws-task-form');
      if (!form) return;
      editingId = null;
      form.reset();
      qs('#ws-form-heading').textContent = 'Create a new task';
      qs('#ws-submit-btn').textContent = 'Add Task +';
      const cancelBtn = qs('#ws-cancel-edit');
      if (cancelBtn) cancelBtn.hidden = true;
    }

    // Hero Quick-Add Form
    const quickForm = qs('#hero-quick-add');
    if (quickForm) {
      quickForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleInput = qs('#hero-quick-title', quickForm);
        const prioSelect = qs('#hero-quick-prio', quickForm);
        const title = titleInput.value.trim();
        if (!title) {
          titleInput.focus();
          return;
        }
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        tasks.unshift({
          id: 't-' + Date.now(),
          title,
          project: 'Quick Capture',
          priority: prioSelect.value || 'medium',
          status: 'pending',
          dueDate: now.toISOString().slice(0, 10),
          time: timeStr,
          notes: ''
        });
        titleInput.value = '';
        renderAll();
        showToast(`Added "${title}"`);
      });
    }

    // Hero Filter Tabs
    qsa('[data-dash-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        dashFilter = tab.dataset.dashFilter;
        qsa('[data-dash-filter]').forEach((t) => t.classList.toggle('is-active', t === tab));
        renderHeroDashboard();
      });
    });

    // Full Workspace Form Submit
    const wsForm = qs('#ws-task-form');
    if (wsForm) {
      wsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleEl = qs('#ws-title', wsForm);
        const title = titleEl.value.trim();
        if (!title) {
          setFieldError(titleEl, 'Task title is required.');
          titleEl.focus();
          return;
        }
        setFieldError(titleEl, '');

        const payload = {
          title,
          project: qs('#ws-project', wsForm).value.trim() || 'General',
          priority: qs('#ws-priority', wsForm).value,
          status: qs('#ws-status', wsForm).value,
          dueDate: qs('#ws-due', wsForm).value,
          notes: qs('#ws-notes', wsForm).value.trim()
        };

        if (editingId) {
          tasks = tasks.map((t) => (t.id === editingId ? { ...t, ...payload } : t));
          showToast(`Updated "${payload.title}"`);
        } else {
          const now = new Date();
          tasks.unshift({
            id: 't-' + Date.now(),
            time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
            ...payload
          });
          showToast(`Created task "${payload.title}"`);
        }
        resetWsForm();
        renderAll();
      });

      qs('#ws-cancel-edit')?.addEventListener('click', resetWsForm);
      qs('#ws-search-input')?.addEventListener('input', renderFullWorkspace);
      qs('#ws-filter-status')?.addEventListener('change', renderFullWorkspace);
      qs('#ws-filter-priority')?.addEventListener('change', renderFullWorkspace);

      qs('#ws-clear-done')?.addEventListener('click', () => {
        const before = tasks.length;
        tasks = tasks.filter((t) => t.status !== 'completed');
        if (tasks.length < before) {
          renderAll();
          showToast(`Cleared ${before - tasks.length} completed task(s)`);
        } else {
          showToast('No completed tasks to clear');
        }
      });

      qs('#ws-reset-demo')?.addEventListener('click', () => {
        tasks = DEFAULT_TASKS.slice();
        resetWsForm();
        renderAll();
        showToast('Restored default demo tasks');
      });
    }

    /* --- Live Deep Work Focus Timer --- */
    const timerDisplay = qs('#focus-timer-display');
    const timerToggle = qs('#focus-timer-toggle');
    const timerReset = qs('#focus-timer-reset');
    const timerStatus = qs('#focus-timer-status');

    if (timerDisplay && timerToggle) {
      let seconds = Number(localStorage.getItem(STORAGE_KEYS.TIMER) || 6136); // 01:42:16 default
      let running = false;
      let interval = null;

      function formatTime(sec) {
        const h = String(Math.floor(sec / 3600)).padStart(2, '0');
        const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        return `${h}:${m}:${s}`;
      }

      function paintTimer() {
        timerDisplay.textContent = formatTime(seconds);
        localStorage.setItem(STORAGE_KEYS.TIMER, String(seconds));
      }

      timerToggle.addEventListener('click', () => {
        running = !running;
        if (running) {
          timerToggle.textContent = 'Pause';
          if (timerStatus) timerStatus.innerHTML = '<i></i> Focusing now';
          interval = setInterval(() => {
            seconds++;
            paintTimer();
          }, 1000);
          showToast('Focus timer started');
        } else {
          clearInterval(interval);
          timerToggle.textContent = 'Start';
          if (timerStatus) timerStatus.innerHTML = '<i></i> Paused';
        }
      });

      timerReset?.addEventListener('click', () => {
        clearInterval(interval);
        running = false;
        seconds = 0;
        timerToggle.textContent = 'Start';
        if (timerStatus) timerStatus.innerHTML = '<i></i> Ready';
        paintTimer();
        showToast('Focus timer reset');
      });

      paintTimer();
    }

    renderAll();
    initWorkspaceModules(() => tasks, (projectName) => {
      const projInput = qs('#ws-project');
      const titleInput = qs('#ws-title');
      switchWorkspaceTab('today');
      if (projInput) projInput.value = projectName;
      if (titleInput) titleInput.focus();
    });
  }

  /* ------------------------------------------------------------------------
     WORKSPACE MODULES: Tabs, Pomodoro Focus Time, Projects, Weekly Pulse, Notes
     ------------------------------------------------------------------------ */
  let switchWorkspaceTab = function () {};

  function initWorkspaceModules(getTasks, onAddTaskForProject) {
    // Allow Hero Dashboard sidebar items on Home page to jump directly to the dedicated Workspace page tab
    qsa('[data-hero-jump]').forEach((item) => {
      item.addEventListener('click', () => {
        const targetTab = item.dataset.heroJump;
        if (qs('[data-ws-tab]')) {
          switchWorkspaceTab(targetTab, true);
        } else {
          window.location.href = `workspace.html#${targetTab}`;
        }
      });
    });

    const appTabs = qsa('[data-ws-tab]');
    const viewPanels = qsa('[data-ws-panel]');
    if (!appTabs.length) return;

    switchWorkspaceTab = function (tabName, scrollToWs) {
      const validTabs = ['today', 'focus', 'projects', 'pulse', 'notes'];
      const chosen = validTabs.includes(tabName) ? tabName : 'today';
      appTabs.forEach((btn) => {
        const active = btn.dataset.wsTab === chosen;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      viewPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.wsPanel === chosen);
      });
      qsa('[data-hero-jump]').forEach((item) => {
        item.classList.toggle('active', item.dataset.heroJump === chosen);
      });
      if (chosen === 'projects') renderProjects();
      if (chosen === 'pulse') renderWeeklyPulse();
      if (chosen === 'notes') renderNotes();
      if (scrollToWs) {
        qs('#task-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    appTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchWorkspaceTab(btn.dataset.wsTab, false);
        if (history.replaceState) history.replaceState(null, '', `#${btn.dataset.wsTab}`);
      });
    });

    // Open requested module if URL has hash like workspace.html#focus or #notes
    function applyHashTab() {
      const h = (window.location.hash || '').replace('#', '').toLowerCase();
      if (['today', 'focus', 'projects', 'pulse', 'notes'].includes(h)) {
        switchWorkspaceTab(h, false);
      }
    }
    window.addEventListener('hashchange', applyHashTab);
    setTimeout(applyHashTab, 0);

    /* --- A. FOCUS TIME (POMODORO) --- */
    const pomoClock = qs('#pomo-clock');
    const pomoStart = qs('#pomo-start');
    const pomoReset = qs('#pomo-reset');
    const pomoModes = qsa('[data-pomo-minutes]');
    const pomoLogEl = qs('#pomo-log-list');
    const pomoCountEl = qs('#pomo-session-count');

    let pomoDuration = 25 * 60;
    let pomoRemaining = pomoDuration;
    let pomoModeName = 'Deep Focus (25m)';
    let pomoInterval = null;
    let pomoRunning = false;

    function loadPomoLogs() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.POMO_LOG) || '[]');
      } catch {
        return [];
      }
    }

    function renderPomoLogs() {
      if (!pomoLogEl) return;
      const logs = loadPomoLogs();
      if (pomoCountEl) pomoCountEl.textContent = logs.length;
      if (!logs.length) {
        pomoLogEl.innerHTML = `<div class="pomo-log-item"><span>No completed focus sessions yet.</span><span>Start a timer!</span></div>`;
        return;
      }
      pomoLogEl.innerHTML = logs.slice(0, 6).map((l) => `
        <div class="pomo-log-item"><strong>${escapeHtml(l.mode)}</strong><span>${escapeHtml(l.time)}</span></div>
      `).join('');
    }

    function paintPomo() {
      if (!pomoClock) return;
      const m = String(Math.floor(pomoRemaining / 60)).padStart(2, '0');
      const s = String(pomoRemaining % 60).padStart(2, '0');
      pomoClock.textContent = `${m}:${s}`;
    }

    if (pomoClock && pomoStart) {
      pomoModes.forEach((btn) => {
        btn.addEventListener('click', () => {
          clearInterval(pomoInterval);
          pomoRunning = false;
          pomoStart.textContent = 'Start Focus';
          pomoModes.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          pomoDuration = Number(btn.dataset.pomoMinutes) * 60;
          pomoRemaining = pomoDuration;
          pomoModeName = btn.textContent.trim();
          paintPomo();
        });
      });

      pomoStart.addEventListener('click', () => {
        pomoRunning = !pomoRunning;
        if (pomoRunning) {
          pomoStart.textContent = 'Pause Timer';
          pomoInterval = setInterval(() => {
            if (pomoRemaining > 0) {
              pomoRemaining--;
              paintPomo();
            } else {
              clearInterval(pomoInterval);
              pomoRunning = false;
              pomoStart.textContent = 'Start Focus';
              const logs = loadPomoLogs();
              logs.unshift({ mode: pomoModeName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
              localStorage.setItem(STORAGE_KEYS.POMO_LOG, JSON.stringify(logs));
              renderPomoLogs();
              showToast(`Session complete: ${pomoModeName}!`);
            }
          }, 1000);
        } else {
          clearInterval(pomoInterval);
          pomoStart.textContent = 'Resume Focus';
        }
      });

      pomoReset?.addEventListener('click', () => {
        clearInterval(pomoInterval);
        pomoRunning = false;
        pomoRemaining = pomoDuration;
        pomoStart.textContent = 'Start Focus';
        paintPomo();
      });

      qs('#pomo-log-now')?.addEventListener('click', () => {
        const logs = loadPomoLogs();
        logs.unshift({ mode: pomoModeName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
        localStorage.setItem(STORAGE_KEYS.POMO_LOG, JSON.stringify(logs));
        renderPomoLogs();
        showToast('Logged completed focus session');
      });

      paintPomo();
      renderPomoLogs();
    }

    /* --- B. PROJECTS VIEW --- */
    function renderProjects() {
      const grid = qs('#ws-projects-grid');
      if (!grid) return;
      const tasks = getTasks();
      const map = new Map();
      tasks.forEach((t) => {
        const key = (t.project || 'General').trim();
        if (!map.has(key)) map.set(key, { name: key, total: 0, done: 0, high: 0 });
        const entry = map.get(key);
        entry.total++;
        if (t.status === 'completed') entry.done++;
        if (t.priority === 'high' && t.status !== 'completed') entry.high++;
      });

      const list = Array.from(map.values());
      const tabBadge = qs('#tab-count-projects');
      if (tabBadge) tabBadge.textContent = list.length;

      if (!list.length) {
        grid.innerHTML = `<div class="ws-empty">No projects yet. Create tasks with a project name to organize them here.</div>`;
        return;
      }

      grid.innerHTML = list.map((p) => {
        const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
        return `
          <article class="project-card">
            <div class="project-meta"><span>${p.total} tasks</span><span>${pct}% done</span></div>
            <h4>${escapeHtml(p.name)}</h4>
            <div class="ws-progress-track"><div class="ws-progress-fill" style="width:${pct}%"></div></div>
            <div class="project-meta"><span>${p.done} completed</span><span>${p.high} high priority</span></div>
            <button type="button" class="ws-action-btn" data-add-to-proj="${escapeHtml(p.name)}">+ Add Task to Project</button>
          </article>
        `;
      }).join('');

      qsa('[data-add-to-proj]', grid).forEach((btn) => {
        btn.addEventListener('click', () => onAddTaskForProject(btn.dataset.addToProj));
      });
    }

    /* --- C. WEEKLY PULSE VIEW --- */
    function renderWeeklyPulse() {
      const barsWrap = qs('#ws-pulse-bars');
      const breakdownEl = qs('#ws-pulse-breakdown');
      if (!barsWrap) return;
      const tasks = getTasks();
      const m = getTaskMetrics(tasks);
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const todayIdx = (new Date().getDay() + 6) % 7;
      const baseScores = [42, 65, 54, 78, 60, 35, 48];
      baseScores[todayIdx] = Math.max(20, m.progress);

      barsWrap.innerHTML = days.map((d, i) => `
        <div class="pulse-day ${i === todayIdx ? 'is-today' : ''}">
          <b>${baseScores[i]}%</b>
          <div class="pulse-bar" style="height:${Math.max(12, baseScores[i])}%"></div>
          <span>${d}</span>
        </div>
      `).join('');

      if (breakdownEl) {
        const high = tasks.filter((t) => t.priority === 'high').length;
        const med = tasks.filter((t) => t.priority === 'medium').length;
        const low = tasks.filter((t) => t.priority === 'low').length;
        breakdownEl.innerHTML = `
          <div class="pomo-log-item"><span>Overall Completion Rate</span><strong>${m.progress}%</strong></div>
          <div class="pomo-log-item"><span>High Priority Tasks</span><strong>${high}</strong></div>
          <div class="pomo-log-item"><span>Medium Priority Tasks</span><strong>${med}</strong></div>
          <div class="pomo-log-item"><span>Low Priority Tasks</span><strong>${low}</strong></div>
          <div class="pomo-log-item"><span>In Progress Now</span><strong>${m.inProgress}</strong></div>
        `;
      }
    }

    /* --- D. NOTES VIEW --- */
    const DEFAULT_NOTES = [
      { id: 'n-1', title: 'WDT-2 JavaScript Checklist', body: '1. Form Validation\n2. Light / Dark Mode\n3. Interactive Nav Menu\n4. Image Slider & Lightbox\n5. Search Functionality', date: 'Today' },
      { id: 'n-2', title: 'Presentation Talking Points', body: 'Demonstrate live task creation, dark mode toggle, gallery lightbox preview, and global search shortcut (Ctrl+K or /).', date: 'Today' }
    ];

    function loadNotes() {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.NOTES);
        if (!raw) {
          localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(DEFAULT_NOTES));
          return DEFAULT_NOTES.slice();
        }
        return JSON.parse(raw);
      } catch {
        return DEFAULT_NOTES.slice();
      }
    }

    function saveNotes(notes) {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    }

    let notes = loadNotes();

    function renderNotes() {
      const grid = qs('#ws-notes-grid');
      const badge = qs('#tab-count-notes');
      if (badge) badge.textContent = notes.length;
      if (!grid) return;
      if (!notes.length) {
        grid.innerHTML = `<div class="ws-empty">No study notes yet. Add a quick note on the left!</div>`;
        return;
      }
      grid.innerHTML = notes.map((n) => `
        <article class="note-card">
          <h4>${escapeHtml(n.title)}</h4>
          <p>${escapeHtml(n.body)}</p>
          <div class="note-card-foot">
            <span>${escapeHtml(n.date)}</span>
            <button type="button" class="ws-action-btn danger" data-note-del="${escapeHtml(n.id)}">Delete</button>
          </div>
        </article>
      `).join('');

      qsa('[data-note-del]', grid).forEach((btn) => {
        btn.addEventListener('click', () => {
          notes = notes.filter((n) => n.id !== btn.dataset.noteDel);
          saveNotes(notes);
          renderNotes();
          showToast('Note deleted');
        });
      });
    }

    const noteForm = qs('#ws-note-form');
    if (noteForm) {
      noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleEl = qs('#ws-note-title', noteForm);
        const bodyEl = qs('#ws-note-body', noteForm);
        const title = titleEl.value.trim();
        const body = bodyEl.value.trim();
        if (!title || !body) {
          showToast('Please enter both note title and content');
          return;
        }
        notes.unshift({
          id: 'n-' + Date.now(),
          title,
          body,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        });
        saveNotes(notes);
        noteForm.reset();
        renderNotes();
        showToast(`Saved note "${title}"`);
      });
    }

    renderProjects();
    renderWeeklyPulse();
    renderNotes();
  }

  /* ------------------------------------------------------------------------
     7. SCROLL PROGRESS, STICKY HEADER, BACK-TO-TOP & REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  function initUXEnhancements() {
    // Scroll Progress Bar
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);

    // Back-to-Top Button
    const btt = document.createElement('button');
    btt.type = 'button';
    btt.className = 'back-to-top';
    btt.setAttribute('aria-label', 'Back to top');
    btt.title = 'Back to top';
    btt.textContent = '↑';
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btt);

    const header = qs('.site-header');

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      bar.style.width = `${pct}%`;
      if (header) header.classList.toggle('is-scrolled', scrollTop > 12);
      btt.classList.toggle('is-visible', scrollTop > 360);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Subtle Scroll Reveal
    if ('IntersectionObserver' in window) {
      const targets = qsa('.feature-card, .info-block, .module-row, .gallery-item, .ws-stat-card');
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });

      targets.forEach((el) => {
        el.classList.add('js-reveal');
        observer.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileMenu();
    initGlobalSearch();
    initInlinePageFilters();
    initGallerySliderAndLightbox();
    initFormValidation();
    initTaskAndDashboard();
    initUXEnhancements();
  });
})();
