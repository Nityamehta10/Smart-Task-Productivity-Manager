# Smart Task & Productivity Manager

An interactive multi-page productivity web application built with **HTML5**, **CSS3**, and **vanilla JavaScript** (WDT-2 College Project).

## Key Interactive Features
1. **Form Validation** (`registration.html`, `login.html`, `contact.html`) — validates required fields, email format, 10-digit mobile numbers, strong password rules with live strength meter, confirm-password matching, date of birth, terms checkbox, and message length.
2. **Light Mode / Dark Mode** — header theme switcher across all pages with `localStorage` persistence and zero-flash startup.
3. **Interactive Responsive Navigation Menu** — animated hamburger-to-X toggle button with accessible slide-down drawer, outside-click and `Escape` key closing.
4. **Image Slider & Gallery Preview** (`gallery.html`) — auto-playing featured image slider (Prev/Next, Pause/Play, dots, swipe) plus full-screen Lightbox Preview modal on clicking any gallery visual.
5. **Search Functionality** — global sitewide search modal (`/` or `Ctrl+K`) with highlighted matches and category filters, plus inline live search on Division and Gallery pages.
6. **Dedicated Live Workspace** (`workspace.html`) — full client-side Task & Project Manager (`localStorage` persisted):
   - **Today & Tasks**: Create, edit, delete, complete, cycle status (`Pending` → `In Progress` → `Completed`), priority tags, due dates, and filters.
   - **Focus Time**: Pomodoro timer (25m Focus / 5m Short Break / 15m Long Break) with session log.
   - **Projects**: Automatic per-project progress cards.
   - **Weekly Pulse**: Live completion chart and priority breakdown.
   - **Notes**: Study & work notes manager.

## Pages
- `index.html` — Home & interactive hero dashboard preview
- `workspace.html` — Dedicated Live Workspace (Tasks, Focus Time, Projects, Weekly Pulse, Notes)
- `about.html` — Introduction, problem statement, objectives, features, and benefits
- `division.html` — 5 Core Divisions with live-synced dashboard metrics
- `gallery.html` — Featured image slider & clickable lightbox gallery
- `contact.html` — Validated contact form & FAQ
- `login.html` — Validated login interface
- `registration.html` — Validated registration interface

## Run Locally
```bash
python -m http.server 8080
```
Then open `http://localhost:8080/index.html` in your browser.
