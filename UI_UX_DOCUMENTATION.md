# Abhyas / Revision Mania — Complete UI/UX Documentation

> **Purpose:** This document is a complete, source-verified UI/UX specification of the **Revision Mania** (manifest title: **Abhyas**) web application. It covers brand identity, design tokens, typography, layout architecture, every screen/modal/drawer/component, user flows, micro-interactions, animations, state handling, responsive behavior, accessibility notes, copywriting, and known UI/UX inconsistencies or tech debt. It is designed to be handed directly to Claude (or another designer/developer) for redesigns, audits, feature additions, or implementation work.

---

## Table of Contents

1. [Product Overview & Tech Stack](#1-product-overview--tech-stack)
2. [Information Architecture & Navigation Flows](#2-information-architecture--navigation-flows)
3. [Design System & Visual Tokens](#3-design-system--visual-tokens)
   - [Color Palette](#31-color-palette)
   - [Typography](#32-typography)
   - [Spacing, Radius, Borders & Elevation](#33-spacing-radius-borders--elevation)
   - [Z-Index Layering System](#34-z-index-layering-system)
   - [Custom Scrollbar & Global CSS](#35-custom-scrollbar--global-css)
   - [Iconography](#36-iconography)
4. [PWA & Document Head Configuration](#4-pwa--document-head-configuration)
5. [Global Overlays & Feedback Systems](#5-global-overlays--feedback-systems)
   - [Loader](#51-loader)
   - [Toast Notification System](#52-toast-notification-system)
6. [Screen-by-Screen UI/UX Breakdown](#6-screen-by-screen-uiux-breakdown)
   - [6.1 Landing Page (`LandingPage.jsx`)](#61-landing-page)
   - [6.2 Sign In (`Signin.jsx`)](#62-sign-in)
   - [6.3 Sign Up (`Signup.jsx`)](#63-sign-up)
   - [6.4 Authenticated App Shell (`Revision.jsx`)](#64-authenticated-app-shell)
   - [6.5 Schedule View (`RevisionList.jsx`)](#65-schedule-view)
   - [6.6 History View (`AllProblemsTable.jsx`)](#66-history-view)
   - [6.7 Add Problem Modal (`ProblemForm.jsx`)](#67-add-problem-modal)
   - [6.8 Problem Details Modal (`ProblemDetailsModal.jsx`)](#68-problem-details-modal)
   - [6.9 Profile & Settings Drawer (`ProfileDrawer` in `Revision.jsx`)](#69-profile--settings-drawer)
   - [6.10 Quick Guide / Help Modal (`HelpModal` in `Revision.jsx`)](#610-quick-guide--help-modal)
   - [6.11 AI Problem Importer (`AIImport/*`)](#611-ai-problem-importer)
7. [Shared Domain Components](#7-shared-domain-components)
   - [SolveTracker (`SolveTracker.jsx`)](#71-solvetracker)
   - [Domain Constants (`constants.js`)](#72-domain-constants)
8. [Animation & Motion Language (Framer Motion)](#8-animation--motion-language)
9. [Data Model & UI State Dependencies](#9-data-model--ui-state-dependencies)
10. [Responsive Design & Touch Adaptations](#10-responsive-design--touch-adaptations)
11. [Known UI/UX Inconsistencies, Gaps & Refactoring Notes](#11-known-uiux-inconsistencies-gaps--refactoring-notes)
12. [Complete Source File Map](#12-complete-source-file-map)

---

## 1. Product Overview & Tech Stack

- **Product Name:** **Revision Mania** (displayed in UI, README, and landing page) / **Abhyas** (HTML `<title>` and PWA manifest: `"Abhyas — Revision Planner"`).
- **Tagline / Value Prop:** *"Smart spaced-repetition revision tracker for coding problems"* / *"Master Coding Interviews. Systematically."*
- **Target Audience:** Students, software engineering interviewees, and competitive programmers solving DSA problems on platforms like LeetCode, GeeksforGeeks, CodeForces, HackerRank, CodeChef, AtCoder, InterviewBit, and Pramp.
- **Core Loop:** Log a solved problem (manually or via Gemini Vision AI screenshot/name import) → system schedules spaced-repetition reviews (default: 3 days, 7 days, 30 days, 90 days) → user opens the daily **Schedule** queue → clicks **Solve** to advance the step → reviews progress & filters by topic/search/sort in **History**.

### Tech Stack
| Layer | Technology |
| :--- | :--- |
| Framework | React 19.1.1 (Vite 6.0.0) |
| Styling | Tailwind CSS v4.1.12 (`@tailwindcss/vite`) |
| Animations | Framer Motion 12.23.12 |
| Icons | Custom inline Feather-style SVGs (note: `react-icons` is installed in `package.json` but UI uses inline SVGs) |
| Backend / Auth / DB | Firebase 12.1.0 (Auth with Email/Password + Google OAuth Popup, Cloud Firestore real-time `onSnapshot`) |
| AI Features | `@google/generative-ai` 0.24.1 (`gemini-2.5-flash` with fallback to `gemini-2.5-flash-lite`) |
| PWA | `vite-plugin-pwa` 0.21.1 (Workbox `autoUpdate`, Google Fonts `CacheFirst`) |

---

## 2. Information Architecture & Navigation Flows

The app does **not** use a URL router (`react-router` is absent). All navigation is state-driven inside `src/App.jsx` and `src/Revision/Revision.jsx`.

```text
App.jsx (wrapped in <ToastProvider>)
├── isLoading === true → <Loader /> (full-screen spinner)
├── user === null (unauthenticated; state: authMode)
│   ├── "landing"  → <LandingPage />
│   │   ├── "Log In" / "Explore Dashboard" → authMode = "signin"
│   │   └── "Start Free" / "Get Started for Free" / "Create Your Free Account" → authMode = "signup"
│   ├── "signin"   → <SignIn />
│   │   ├── "Back to Home" → authMode = "landing"
│   │   ├── "Sign Up" → authMode = "signup"
│   │   ├── "Forgot Password?" → Firebase sendPasswordResetEmail (inline toast)
│   │   └── Submit / Google OAuth → Firebase Auth triggers user !== null
│   └── "signup"   → <SignUp />
│       ├── "Back to Home" → authMode = "landing"
│       ├── "Sign In" → authMode = "signin"
│       └── Submit / Google OAuth → Firebase Auth triggers user !== null
└── user !== null (authenticated) → <RevisionApp />
    ├── Header
    │   └── Profile Pill Button → opens <ProfileDrawer /> (slide-over right)
    │       ├── Edit Display Name (inline input)
    │       ├── Stats Grid (Solves / Problems / Revisions)
    │       ├── Difficulty Split Bar (Easy / Medium / Hard)
    │       ├── Accordion: Revision Step Settings (<SpacedRepetitionSection />)
    │       ├── Button: Documentation & Guide → opens <HelpModal />
    │       ├── Danger Zone: Reset Account Data (2-step inline confirmation)
    │       └── Button: Sign Out
    └── Main Glass Card
        ├── Subheader Control Row
        │   ├── View Toggle Pill: "Schedule" (view = "revision") | "History" (view = "table")
        │   ├── "AI Import ✨" button → opens <AIImportModal />
        │   │   ├── Step 1: Upload / Input (<ImageUploader />)
        │   │   │   ├── Gemini API Key Config (collapsible)
        │   │   │   ├── Tab: "Screenshot OCR (Paste / Drop)"
        │   │   │   └── Tab: "Quick Problem Name (AI Auto-Fill)"
        │   │   ├── Step 2: Review & Edit (<ReviewScreen />)
        │   │   │   ├── Search extracted + <BulkActionsBar />
        │   │   │   └── List of editable <ProblemCard /> items
        │   │   └── Step 3: Saved ✨ (Success summary)
        │   └── "+ Add Problem" button → opens <ProblemForm />
        │       └── Includes "✨ Auto-Fill with AI" trigger on problem name
        ├── Statistics Bar (3-column summary: Problems, Total Solves, Revisions) — hidden when 0 problems or loading
        └── Content Area
            ├── view === "revision" → <RevisionList />
            │   └── Clicking any card → opens <ProblemDetailsModal />
            └── view === "table" → <AllProblemsTable />
                ├── Hover/click problem name → inline Tooltip (Platform + Topics)
                └── Clicking any row → opens <ProblemDetailsModal />
```

---

## 3. Design System & Visual Tokens

The entire application uses a **dark-first, high-contrast glassmorphic developer aesthetic** built on Tailwind's `slate` neutral scale with `cyan` → `blue` primary accents and semantic status colors. There is **no light mode**.

### 3.1 Color Palette

#### Neutral Surfaces & Text (Tailwind `slate`)
| Token / Role | Tailwind Class | Hex | Usage |
| :--- | :--- | :--- | :--- |
| App Background | `bg-slate-950` | `#020617` | Page backdrop, input wells, PWA base |
| Elevated Card / Modal | `bg-slate-900` / `bg-slate-900/80` | `#0f172a` | Main dashboard card, modals, auth card, PWA `theme_color` |
| Interactive Surface | `bg-slate-800` / `bg-slate-800/60` | `#1e293b` | Revision item cards, toggle track, scrollbar track, dropdowns |
| Borders (Subtle) | `border-slate-800/80`, `border-white/5` | — | Card outlines, section dividers, drawer borders |
| Borders (Interactive) | `border-slate-700/50`, `border-slate-600/50` | — | Inputs, hover states, buttons |
| Primary Text | `text-slate-100` / `text-white` | `#f1f5f9` / `#ffffff` | Headings, active labels, titles |
| Body Text | `text-slate-200` / `text-slate-300` | `#e2e8f0` / `#cbd5e1` | Problem titles, form inputs, descriptions |
| Secondary / Muted Text | `text-slate-400` | `#94a3b8` | Subtitles, metadata, inactive tabs |
| Tertiary / Placeholder | `text-slate-500` / `text-slate-600` | `#64748b` / `#475569` | Placeholders, footer copyright, dot hints |

#### Brand & Accent Colors
| Role | Classes | Usage |
| :--- | :--- | :--- |
| Primary Action | `bg-cyan-500 hover:bg-cyan-600`, gradient `from-cyan-500 to-blue-600` | Primary CTAs, active tab pill, focus rings (`focus:ring-cyan-500`), links |
| Primary Soft / Badge | `bg-cyan-500/10 text-cyan-400 border-cyan-500/30` | Platform badges, due count pill, AI highlights |
| AI Accent Gradient | `from-cyan-500/20 via-blue-500/20 to-purple-500/20` | AI Import button, Gemini badges |
| Ambient Background Glow | `bg-cyan-500/10 blur-[120px]`, `bg-purple-500/5 blur-[150px]`, `bg-blue-500/10 blur-3xl` | Landing page, Profile Drawer header, AI Import modal |
| Dot Grid Background | `bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px]` | Landing page (`opacity-35`), Sign In, Sign Up |

#### Semantic Status Colors
| Semantic State | Classes | Where Used |
| :--- | :--- | :--- |
| **Easy / Success / Solved** | `emerald-400/500` (e.g., `bg-emerald-500/10 text-emerald-400 border-emerald-500/30`) or `green-400` | Easy difficulty badges, Solve button, SolveTracker completed dots, success toast, success step, due in >1 day |
| **Medium / Warning / Duplicate** | `amber-400/500` or `yellow-400/500` | Medium difficulty badges, duplicate problem warning in AI Import, missing API key notice, due today/tomorrow |
| **Hard / Error / Danger / Overdue** | `red-400/500` or `rose-400/500` | Hard difficulty badges, overdue pill, Danger Zone (Reset Account Data), error toast, delete hover |
| **Revision / Analytics** | `purple-400/500` | Revision count stat card, Revision tag badge, Analytics feature card |
| **Custom Steps Icon** | `pink-400` | Landing page "Custom Steps" feature card icon |

### 3.2 Typography

- **Primary Font Family:** `"Plus Jakarta Sans", sans-serif` (loaded via Google Fonts in `index.html` with weights `300..800`, italic & normal; assigned to `--font-sans` in `src/index.css`).
- **Monospace:** System `font-mono` used for table `S.No.` badges (`#1`), AI quick-name textarea, and `Gemini Vision` pill.
- **Scale & Hierarchy:**
  - Landing Hero Title: `text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]`
  - Section Headings (Landing): `text-3xl md:text-4xl font-extrabold tracking-tight`
  - Dashboard H1 ("Revision Planner"): `text-3xl font-bold tracking-tighter`
  - Auth Card Titles: `text-3xl md:text-4xl font-bold tracking-tighter`
  - View Heading ("Today's Revision Schedule"): `text-xl font-bold`
  - Modal Titles: `text-base sm:text-lg font-bold` / `text-lg sm:text-2xl font-bold` (`ProblemDetailsModal`) / `text-sm font-bold` (`ProblemForm`)
  - Body / Table Cells / Cards: `text-sm` (`14px`) and `text-xs` (`12px`)
  - Micro-labels / Eyebrows / Badges: `text-[10px]` or `text-[11px]` `font-bold uppercase tracking-wider` or `tracking-widest`

### 3.3 Spacing, Radius, Borders & Elevation

- **Max Content Width:**
  - Dashboard Shell: `max-w-6xl xl:max-w-[1400px] mx-auto`
  - Landing Header / Hero / Features: `max-w-7xl mx-auto`
  - Landing "How It Works" & Bottom CTA: `max-w-5xl mx-auto`
  - Auth Cards: `max-w-lg`
  - Modals:
    - `ProblemForm`: `max-w-md`
    - `HelpModal`: `max-w-sm`
    - `SettingsModal` (unused): `max-w-lg`
    - `ProblemDetailsModal`: `max-w-2xl`
    - `AIImportModal`: `max-w-3xl`
  - `ProfileDrawer`: `w-full sm:w-[420px]`
- **Border Radius:**
  - Pills / Toggles / Badges / Profile Button: `rounded-full`
  - Cards / Modals / Main Shell: `rounded-2xl` (Bottom CTA on landing uses `rounded-3xl`)
  - List Items / Controls / Inputs / Buttons: `rounded-xl` or `rounded-lg`
  - Small Badges / Chips: `rounded-md` or `rounded`
- **Backdrop Blur / Glassmorphism:**
  - Main Dashboard Card: `backdrop-blur-lg`
  - Modal Overlays: `backdrop-blur-sm` (or `backdrop-blur-md` on AI Import)
  - Profile Drawer: `bg-slate-950/80 backdrop-blur-2xl`
  - Tooltips & Filter Bar: `backdrop-blur-xl`
- **Shadows:**
  - Elevated cards/modals: `shadow-2xl`
  - Drawer: `shadow-[0_0_40px_rgba(0,0,0,0.5)]`
  - Primary cyan buttons: `shadow-lg shadow-cyan-500/20` (hover: `shadow-cyan-500/30`)
  - Glowing active pills / checkmarks: `shadow-[0_0_12px_rgba(6,182,212,0.35)]` (cyan), `shadow-[0_0_8px_rgba(16,185,129,0.25)]` (emerald)

### 3.4 Z-Index Layering System
| Layer | Z-Index | Components |
| :--- | :--- | :--- |
| Background patterns | `z-0` | Dot grids, ambient blurs |
| Main content / Header | `z-10` | Landing sections, Dashboard container |
| Dropdown popovers / Back button on Auth | `z-20` | `CustomSelect` menu, `TagInput` suggestions, Auth Back button |
| Tag suggestion popover in `ProblemCard` | `z-30` | Inline tag autocomplete in AI review cards |
| Modal / Drawer backdrops | `z-50` | `ProblemForm` overlay, `ProfileDrawer` backdrop, `AllProblemsTable` tooltip |
| Profile Drawer panel | `z-[60]` | `ProfileDrawer` slide-over |
| Help Modal (nested over Drawer) | `z-[70]` | `HelpModal` |
| Portaled Modals & Toasts | `z-[100]` | `ProblemDetailsModal`, `AIImportModal`, `SettingsModal`, `ToastContainer` |

### 3.5 Custom Scrollbar & Global CSS (`src/index.css`)
- **WebKit:** `8px × 8px`, track `#1e293b` (`slate-800`) `border-radius: 10px`, thumb `#475569` (`slate-600`) with `2px solid #1e293b` padding border, hover `#64748b` (`slate-500`).
- **Firefox:** `scrollbar-width: thin; scrollbar-color: #475569 #1e293b;`.
- Note: Several components add class `custom-scrollbar`, though no separate CSS rule defines it—styling comes from the global `*` / `::-webkit-scrollbar` rules.

### 3.6 Iconography
- Almost all icons are crisp, inline **Feather-style stroke SVGs** (`strokeWidth="2"` or `"2.5"`, `strokeLinecap="round"`, `strokeLinejoin="round"`).
- **Exceptions:** Multi-color Google "G" SVG (`FcGoogle`), plus occasional Unicode emojis for empty states and highlights (`🚀`, `✨`, `⚠️`, `🎉`, `🗂️`, `🔍`, `📝`, `💡`, `📁`, `❤️`).

---

## 4. PWA & Document Head Configuration

- **`index.html`:**
  - Title: `Abhyas`
  - Favicon: `/Logo.png`
  - Theme color: `#0f172a`
  - Apple touch icon: `/favicon_io (2)/apple-touch-icon.png` *(note: verify path exists in `public/`)*
  - Font preload: Google Fonts `Plus Jakarta Sans`
- **`vite.config.js` (`VitePWA`):**
  - `registerType: "autoUpdate"`
  - `name`: `"Abhyas — Revision Planner"`
  - `short_name`: `"Abhyas"`
  - `description`: `"Smart spaced-repetition revision tracker for coding problems"`
  - `theme_color` / `background_color`: `"#0f172a"`
  - `display`: `"standalone"`, `start_url`: `"/"`
  - Icons: `192×192`, `512×512`, `512×512 maskable` under `favicon_io (2)/`
  - Workbox runtime caching: `CacheFirst` for `fonts.googleapis.com` and `fonts.gstatic.com` (1 year, max 10 entries).

---

## 5. Global Overlays & Feedback Systems

### 5.1 Loader (`src/components/Loader.jsx`)
- Full-screen `min-h-screen bg-slate-950 flex items-center justify-center`.
- Single 24×24 spinning loader SVG (`text-slate-400 animate-spin`).
- Shown while Firebase Auth resolves initial session state.

### 5.2 Toast Notification System (`src/components/Toast.jsx`)
- Context-based (`ToastProvider` + `useToast()` hook).
- Position: `fixed top-4 right-4 z-[100] w-full max-w-xs space-y-3`.
- Auto-dismiss: Default `3000ms` (configurable via `addToast(message, type, duration)`).
- ID generation: `Date.now()` *(caveat: rapid successive toasts in the same millisecond can collide)*.
- Animation: Framer Motion spring (`stiffness: 300, damping: 25`), enters from `y: -20, scale: 0.9`, exits to `x: 50, scale: 0.9`.
- **Variants:**
  - `info`: `bg-slate-800 border-slate-700 text-slate-300` (`FiInfo`)
  - `success`: `bg-emerald-800/80 border-emerald-700 text-emerald-300` (`FiCheckCircle`)
  - `error`: `bg-red-800/80 border-red-700 text-red-300` (`FiAlertTriangle`)
- Each toast has a close (`×`) button.

---

## 6. Screen-by-Screen UI/UX Breakdown

### 6.1 Landing Page
**File:** `src/components/LandingPage.jsx`
**Visual Treatment:** `bg-slate-950` with dot grid overlay (`opacity-35`) and two large ambient radial blurs (top-right cyan, bottom-left purple).

Sections (top to bottom):
1. **Top Navigation Bar:**
   - Left: Cyan brain/circle line-art logo (`BrainIcon`) + gradient wordmark **"Revision Mania"**.
   - Right: **"Log In"** ghost text button + **"Start Free"** rounded-full gradient cyan→blue button.
2. **Hero Section:**
   - Badge: `🚀 Spaced Repetition for Competitive Programmers` (`bg-cyan-950/40 border-cyan-800/40`).
   - Headline: `Master Coding Interviews.` + gradient cyan→teal→blue **`Systematically.`**
   - Subtitle: *"Beat the forgetting curve. We automatically structure, queue, and optimize your coding revisions so you never struggle with a pattern twice."*
   - Dual CTAs: **"Get Started for Free"** (gradient cyan/blue primary) + **"Explore Dashboard"** (slate-900 bordered secondary).
   - **Dashboard Mock Preview Card:** Glassmorphic macOS-style window header (red/yellow/green dots + `"REVISION QUEUE PREVIEW"`) displaying 2 sample rows:
     - `3Sum` — `Medium` (amber), `LeetCode • Two Pointers, Array`, `Due Today` (rose pill), `Solve & Complete Step` (emerald button, static).
     - `LRU Cache` — `Hard` (red), `InterviewBit • Linked List, Design`, `Step 2 (In 4 Days)` (cyan pill), `2 Solves` (slightly dimmed `opacity-85`).
3. **Features Grid** (`"Engineered for Effective Retention"` — 4 columns on `lg`, 2 on `md`, 1 on mobile):
   1. **Spaced Repetition** (cyan calendar icon): Mentions 3 days, 1 week, 1 month, 3 months queue.
   2. **Analytics & Insights** (purple chart icon): Total solves, active revision step counts, tracking histories.
   3. **Custom Steps** (pink gear icon): Fully customizable intervals inside settings.
   4. **Seamless Filters** (emerald tag icon): Browse/query by topic tags and platform tags.
4. **"How It Works" Stepper** (`"Four Steps to Mastery"` — 4 numbered circular badges on a 4-col grid):
   - `1` Solve & Log → `2` Auto-Scheduling → `3` Revise Queue → `4` Compound Skills.
5. **Bottom CTA Banner:** `rounded-3xl bg-slate-900/50 border-slate-800` with centered cyan ambient glow, headline *"Are you ready to beat the forgetting curve?"*, and **"Create Your Free Account"** button.
6. **Footer:** Dynamic copyright (`© YYYY Revision Mania. All rights reserved.`) + `Privacy Policy` / `Terms of Service` links (currently `href="#"`).

---

### 6.2 Sign In
**File:** `src/components/Signin.jsx`
- **Layout:** Centered card (`max-w-lg rounded-2xl bg-slate-900 border-slate-800 p-8 md:p-12`) over `slate-950` dot grid.
- **Top-left Escape:** `"← Back to Home"` subtle button (`left-6 top-6`).
- **Header:** `"Welcome Back"` / `"Let's sign you in to continue."`
- **Form Fields (with left-aligned icons & `sr-only` labels):**
  - Email (`FiMail`) — required
  - Password (`FiLock`) — required
- **Secondary Action:** Right-aligned `"Forgot Password?"` link (requires email field to be non-empty; otherwise shows error toast *"Enter your email to receive a reset link."*).
- **Primary Button:** `"Sign In"` (full-width cyan, shows `FiLoader` spinner while submitting).
- **Divider:** `— OR —`
- **Social Auth:** `"Continue with Google"` (`FcGoogle`, full-width dark bordered button).
- **Footer Link:** `"Don't have an account? Sign Up"`.
- **Error Handling:** All Firebase Auth errors are mapped to human-readable strings in `src/components/Auth.jsx` (`translateAuthError`) and surfaced via error toast.

---

### 6.3 Sign Up
**File:** `src/components/Signup.jsx`
- Same visual shell and `"← Back to Home"` button as Sign In.
- **Header:** `"Create an Account"` / `"Join us and start your journey."`
- **Form Fields:**
  - Full Name (`FiUser`) — required
  - Email (`FiMail`) — required
  - Password (`FiLock`) — required
- **Password Strength Meter:** Animated horizontal progress bar (shown only when `password` is non-empty):
  - **Weak** (`< 6` chars): `bg-red-500`, `w-1/3`
  - **Medium** (`≥ 6` chars, missing uppercase/number/special or length `≤ 8`): `bg-amber-500`, `w-2/3`
  - **Strong** (`> 8` chars + uppercase + digit + `[!@#$%^&*]`): `bg-emerald-500`, `w-full`
- **Primary Button:** `"Create Account"`
- **Social Auth:** `"Sign Up with Google"`
- **Footer Link:** `"Already have an account? Sign In"`
- **Post-Signup Side Effect:** `Auth.jsx` sets Firebase `displayName` and attempts `sendEmailVerification` silently (errors ignored).

---

### 6.4 Authenticated App Shell
**File:** `src/Revision/Revision.jsx`
- **Container:** `min-h-screen bg-slate-950 p-4 sm:p-6 md:p-8`, inner wrapper `max-w-6xl xl:max-w-[1400px] mx-auto`.
- **Header:**
  - Left: `"Revision Planner"` (`text-3xl font-bold`) + `"Welcome, {userName}"` (`userName` highlighted in `text-cyan-400`).
  - Right: Rounded-full Profile Pill Button with gradient avatar circle (cyan→blue, user initial) + truncated name (hidden below `sm`).
- **Main Glass Card (`rounded-2xl border-slate-800/80 bg-slate-900/80 p-6 shadow-2xl backdrop-blur-lg`):**
  1. **Subheader Control Row** (flex wrap, bottom border):
     - Left: **`ViewToggleButton`** — two-tab segmented pill (`Schedule` / `History`) with Framer Motion `layoutId="activeTab"` background transition (`w-32` each).
     - Right: **`AI Import ✨`** button (cyan→blue→purple soft gradient border/fill) + **`+ Add Problem`** button (solid `bg-cyan-500`).
  2. **Statistics Bar** (3 equal cards; shown only when `!isLoading && !error && totalProblems > 0`):
     - `Problems` (`text-slate-200`)
     - `Total Solves` (`text-emerald-400`, sum of `solveCount`)
     - `Revisions` (`text-purple-400`, count where `isRevision || originalProblemId`)
  3. **Content Area** (`min-h-[400px]`):
     - **Loading State:** Centered spinning cyan ring + `"Loading your problems..."`
     - **Error State:** `⚠️` + `"Something went wrong"` + error message + optional `"Try Again"` button (note: `useProblems` returns `refetch: null`, so button does not render unless wired).
     - **View Switch:** `<AnimatePresence mode="wait">` fading/sliding between `RevisionList` (`view === "revision"`) and `AllProblemsTable` (`view === "table"`).
- **Footer:** `© YYYY Revision Mania. Built with ❤️ by Veer Pal Singh.`

---

### 6.5 Schedule View
**File:** `src/Revision/RevisionList.jsx`
- **Header:** `"Today's Revision Schedule"` + right-aligned `{totalDue} due` cyan pill badge (animates scale on count change).
- **Scheduling Logic (Due Calculation):**
  - Uses `problem.solveCount` as index into `intervals`.
  - If `solveCount === 0`, base date is `problem.createdAt`; otherwise `problem.date` (last solved date).
  - `dueDate = baseDate + interval.days` (normalized to midnight `00:00:00.000`).
  - If `today >= dueDate`, the problem appears under that interval's label group.
  - Empty groups are hidden; non-empty groups are sorted ascending by `interval.days`.
- **Empty State ("All caught up!"):** Centered card with `🎉` inside a rounded icon circle, heading *"All caught up!"*, and short encouraging subtitle.
- **Problem Group:** Section header with cyan interval label (e.g. `Rev 1 (3 Days)`) + `{N} problem(s)` count badge, followed by a vertical list (`space-y-3`) of revision cards.
- **Revision Card (internal `RevisionItem`):**
  - Clickable card → opens `ProblemDetailsModal`.
  - Badges row: Difficulty pill (Easy=green, Medium=yellow, Hard=red) + Platform pill (cyan).
  - Title: Plain text, or clickable external link (`target="_blank"`) with external-link icon if string starts with `"http"`. Clicking the link stops propagation so it doesn't open the modal.
  - Progress indicator: `<SolveTracker />` (dots + step labels + `count/total`).
  - Tags row: Up to **3 tags** shown; overflow displays `+{N} more`.
  - **Solve Button:**
    - On mobile: Always visible (`opacity-100`).
    - On desktop (`md:`): Hidden until row hover (`md:opacity-0 md:group-hover:opacity-100`).
    - **Optimistic Success Animation:** Clicking turns the card emerald (`bg-emerald-500/20`), rotates the check icon 360°, flashes a `✨` sparkle particle at top-right, shows `"Solved!"`, waits `600ms`, then calls `onSolve` and slides the card out (`exit: x: 100, opacity: 0`).

---

### 6.6 History View
**File:** `src/Revision/AllProblemsTable.jsx`
- **Client-side Deduplication:** Groups `problems` by `problem.problem.toLowerCase()` and sums `solveCount`.
- **Empty State:** Centered glass card with `🗂️` + `"No History Yet"`.
- **Filter & Sorting Toolbar (rounded-2xl dark gradient card):**
  - **Search Input:** Live search matching problem name, platform, or any tag. Clear (`×`) button appears when non-empty.
  - **Topic Dropdown:** `All Topics (N)` + every unique tag across problems sorted by frequency descending (with counts).
  - **Order / Sort Dropdown:**
    - `Order Added (Oldest First)` *(default)*
    - `Order Added (Newest First)`
    - `Difficulty (Easy → Hard)`
    - `Difficulty (Hard → Easy)`
    - `Problem Name (A → Z)`
    - `Most Solved`
  - **Quick Topic Filter Pills:** Horizontally scrollable row starting with `All (N)` followed by every topic pill with count; active pill uses glowing cyan→blue gradient (`shadow-[0_0_12px_rgba(6,182,212,0.35)]`).
- **Active Filter Summary Banner:** Animated banner shown when a topic or search query is active, showing filter chips, match count (`({N} question(s) in sequence)`), and a `"Reset"` button.
- **Empty Filter Result State:** `🔍` + `"No matching questions found"` + `"Clear All Filters"` button.
- **Data Table (`overflow-x-auto min-h-[400px]`):**
  - Columns: `S.No.` (`#1` monospace badge) | `Problem` | `Difficulty` (uppercase glowing badge) | `Solved on` (`en-GB` date format from `createdAt`) | Dynamic interval columns (one per entry in `intervals`).
  - **Interval Completion Cell:** Emerald circular check icon with soft glow if `solveCount > intervalIndex`, otherwise subtle `•` dot.
  - **Problem Name Tooltip:** Hover (non-touch) or tap/click (touch devices detected via `(hover: none)` media query) opens an anchored floating popover showing **Platform** badge and **Topics** tags (highlights the currently filtered topic in cyan).
  - **Row Click:** Opens `ProblemDetailsModal` (stops propagation on tooltip toggle).

---

### 6.7 Add Problem Modal
**File:** `src/Revision/ProblemForm.jsx`
- **Overlay:** Centered modal (`max-w-md max-h-[90vh] overflow-y-auto`, `z-50`, backdrop click closes).
- **Header:** `"Add Problem"` + close (`×`) button.
- **Inline Error Banner:** `⚠️ {error}` (`bg-red-500/10 border-red-500/30`).
- **Fields:**
  1. **Problem Description / URL** (required, `autoFocus`): Text input with placeholder `"e.g. Reverse Linked List or https://leetcode.com/..."`.
     - **Inline AI Button:** Right of label — **`✨ Auto-Fill with AI`** (disabled when input is empty or detecting). Calls `autoDetectProblemDetails()` via Gemini to populate canonical title, difficulty, platform, merge tags, and fill notes.
  2. **Difficulty & Platform Row** (`grid-cols-1 md:grid-cols-2`):
     - Custom animated dropdowns (`CustomSelect`) using `DIFFICULTY_OPTIONS` and `PLATFORM_OPTIONS`.
  3. **Tags (`TagInput`):**
     - Shows removable tag chips above input.
     - Autocompletes up to **5 suggestions** from `COMMON_TAGS`.
     - Full keyboard support: `ArrowDown`, `ArrowUp`, `Enter` (add highlighted or free-text tag), `Escape` (close suggestions), `Backspace` (remove last tag when input empty).
  4. **Notes / Approach (optional):** 2-row non-resizable textarea.
- **Footer Actions:** `"Cancel"` text button + `"Add Problem"` cyan button (spinner while submitting).
- **Duplicate Behavior:** If a problem with the same case-insensitive name already exists in Firestore, `useProblems.addProblem` automatically increments its `solveCount` and records the solve date instead of creating a duplicate document.

---

### 6.8 Problem Details Modal
**File:** `src/Revision/ProblemDetailsModal.jsx`
- Rendered via `createPortal(..., document.body)` at `z-[100]`.
- Keyboard: `Escape` closes modal. Backdrop click closes modal.
- **Layout:** `max-w-2xl rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700/60 p-4 sm:p-6`.
- **Header:**
  - Optional purple `"Revision"` badge if `isRevision || originalProblemId`.
  - Problem title (`text-lg sm:text-2xl font-bold`); external link with icon if starts with `"http"`.
  - Meta row: Difficulty badge + Platform pill + right-aligned `"Solved N time(s)"`.
- **Solve Progress Card** (non-revision items):
  - Emerald trend icon (hidden on mobile).
  - `<SolveTracker size="lg" showFullLabel />` in horizontal scroll container.
- **Date Cards Grid (`grid-cols-1 sm:grid-cols-2`):**
  - **Last Solved** (or "Solved On"): Full `en-GB` date + `at HH:MM`.
  - **Next Revision Due:** Full date + status pill:
    - Overdue: red (`"Overdue by N day(s)"`)
    - Due today / tomorrow: yellow (`"Due today"` / `"Due tomorrow"`)
    - Upcoming: emerald (`"Due in N days"`)
- **Tags Section:** Rendered only if tags exist; `#Tag` chips.
- **Notes / Approach Section (`📝`):**
  - Click-to-edit inline pattern: Clicking the box swaps to an `autoFocus` 4-row textarea; saves automatically on **`onBlur`** (no explicit Save button).
  - Empty placeholder: *"Click to add notes..."*
- **Footer Action:** Full-width `"Solve Again"` button (emerald soft button, `min-h-[48px]`). Closes modal after calling `onMarkAsSolved`.

---

### 6.9 Profile & Settings Drawer
**File:** `src/Revision/Revision.jsx` (inline `ProfileDrawer` + `SpacedRepetitionSection`)
- **Position:** Slide-over from right edge (`w-full sm:w-[420px]`, `z-[60]`, spring animation `damping: 25, stiffness: 200`).
- **Backdrop:** `bg-slate-950/60 backdrop-blur-sm z-50`.
- **Header:**
  - Ambient cyan glow top-right.
  - Title `"Your Profile"` + close (`×`).
  - Avatar circle (gradient cyan→blue border ring, green online indicator dot).
  - Inline editable **Display Name**: Edit pencil icon appears on group hover; toggles inline input with Check (save) and X (cancel) buttons.
  - Email address beneath name.
- **Body Sections:**
  1. **3-Column Stats Grid:** `Solves` (emerald gradient card), `Problems` (blue gradient card), `Revisions` (purple gradient card). Hover scales numbers (`group-hover:scale-110`).
  2. **Difficulty Split:** Segmented horizontal progress bar (emerald / amber / red) + color-coded legend (`{N} Easy`, `{N} Medium`, `{N} Hard`).
  3. **Accordion — Revision Step Settings (`SpacedRepetitionSection`):**
     - Collapsible with rotating chevron.
     - Displays each step (`Step 1`, `Step 2`, ...) with numeric days input (`min="1"`) and trash remove button.
     - Actions: `"Reset Defaults"` link, `"+ Add Step"` button, `"Save"` cyan button.
     - *Note:* Saving overwrites labels to `"Step 1"`, `"Step 2"`, etc. (unlike default `"Rev 1 (3 Days)"`).
  4. **Documentation & Guide Button:** Opens `HelpModal`.
  5. **Danger Zone (Red-bordered Card):**
     - `"Reset Account Data"` button triggers **2-step inline confirmation** (`"Are you absolutely sure?"` with `"Cancel"` / `"Yes, wipe it"`).
     - Clears all user problems in Firestore batch and resets intervals to defaults.
  6. **Sign Out Button:** Closes drawer and calls Firebase `logOut()`.

---

### 6.10 Quick Guide / Help Modal
**File:** `src/Revision/Revision.jsx` (inline `HelpModal`)
- Centered small modal (`max-w-sm z-[70]`) opening on top of `ProfileDrawer`.
- Header: Question-mark icon + `"QUICK GUIDE"` uppercase title + close (`×`).
- 3 numbered steps (`01. Catalog`, `02. Review`, `03. Compound: 3d → 7d → 30d → 90d`).
- Tip callout box referencing **Revision Intervals** in Profile Settings.
- `"Got it"` dismiss button.

---

### 6.11 AI Problem Importer
**Files:** `src/Revision/AIImport/` (`AIImportModal.jsx`, `ImageUploader.jsx`, `ReviewScreen.jsx`, `ProblemCard.jsx`, `BulkActionsBar.jsx`) + `src/ai/extractProblems.js`

Portaled modal (`max-w-3xl max-h-[92vh] z-[100]`), ambient cyan & blue blurs, header badge `"Gemini Vision"`.

**Step Progress Bar:** `① Upload / Input` → `② Review & Edit` → `③ Saved ✨`

#### Step 1: Upload / Input (`ImageUploader.jsx`)
- **Gemini API Key Banner:**
  - Checks `VITE_GEMINI_API_KEY` env var first, then `localStorage.getItem("gemini_api_key")`.
  - Shows green `"Ready (Key configured)"` or amber `"API Key required for extraction"`.
  - Expandable password input to paste/save key with link to [Google AI Studio](https://aistudio.google.com/app/apikey).
- **Two Input Mode Tabs:**
  1. **Screenshot OCR (Paste / Drop):**
     - Supports **global `Ctrl+V` clipboard paste**, **drag-and-drop**, and **file picker** (`accept="image/*"`).
     - Shows image preview with filename and KB size.
     - While extracting: **animated cyan laser scanner bar** sweeps top-to-bottom across the screenshot.
  2. **Quick Problem Name (AI Auto-Fill):**
     - 4-row monospace textarea; splits input by newlines or commas.
     - Calls `autoDetectProblemDetails()` in parallel via `Promise.allSettled` (gracefully falls back to basic card if any single problem fails).
- **Platform Hint Quick Pills:** First 6 platforms from `PLATFORM_OPTIONS` (`LeetCode`, `GeeksforGeeks`, `CodeForces`, `HackerRank`, `CodeChef`, `AtCoder`).
- **Primary Gradient Button:** Animated shifting gradient (`bg-[length:200%_auto]`). Label adapts by active tab; shows spinner + `"Analyzing & Extracting with Gemini AI..."` while running.

#### Step 2: Review & Edit (`ReviewScreen.jsx` + `BulkActionsBar.jsx` + `ProblemCard.jsx`)
- **Top Row:** `"← Back to upload"` + `"Filter extracted..."` live search input.
- **`BulkActionsBar`:**
  - Indeterminate/Select-All checkbox + `"Selected X of Y problems"`.
  - `"Set Platform"` bulk apply dropdown.
  - `"Set Diff"` bulk apply dropdown.
  - `"+ Add Problem"` button to append a blank manual card.
- **Scrollable Card List (`max-h-[50vh]`):**
  Each **`ProblemCard`** has:
  - Selection checkbox (selected cards glow cyan; unselected dim to `opacity-70`).
  - Index badge (`#1`).
  - Inline editable problem title input.
  - **Duplicate Warning Badge:** Amber pill if title matches an existing problem in Firestore: *"Already in tracker (will increment solve count & update)"*.
  - **AI Confidence Badge** (hidden on mobile): `high` (emerald), `medium` (amber), `low` (rose).
  - Delete card button (trash icon).
  - Inline Platform & Difficulty dropdowns.
  - Tag chips (removable) + inline `"+ Add Tag"` popover with autocomplete suggestions from `COMMON_TAGS`.
  - Collapsible Notes / Approach textarea (`"+ Add quick notes or approach"` toggle if empty).
- **Sticky Bottom Action Bar:**
  - Status text showing count of new vs. existing problems to update.
  - `"Cancel"` + `"Save N Problem(s) ✨"` gradient button (commits via Firestore `writeBatch`).

#### Step 3: Success Screen (inside `AIImportModal.jsx`)
- Large emerald circular check icon with glow.
- Summary: `"{added} new problem(s) added and {updated} existing problem(s) updated with a new revision solve."`
- Dual buttons: `"Import More"` (resets to Step 1) and `"View Revision Schedule"` (closes modal).

---

## 7. Shared Domain Components

### 7.1 `SolveTracker` (`src/Revision/SolveTracker.jsx`)
- Renders a horizontal series of circular progress dots representing each spaced-repetition step.
- Completed dot (`index < count`): Emerald gradient circle with soft shadow.
- Incomplete dot: Solid `bg-slate-600`.
- Sizes: `sm` (`h-2 w-2`), `md` (`h-2.5 w-2.5`), `lg` (`h-3 w-3`).
- Trailing fraction counter: `{count || 0}/{totalSteps}`.
- Labels: Shows full `interval.label` when `showFullLabel={true}`, otherwise calls `getShortLabel(label)`.

### 7.2 Domain Constants (`src/Revision/constants.js`)
- **Default `INTERVALS`:**
  1. `Rev 1 (3 Days)` — `3` days
  2. `Rev 2 (1 Week)` — `7` days
  3. `Rev 3 (1 Month)` — `30` days
  4. `Rev 4 (3 Months)` — `90` days
- **`DIFFICULTY_OPTIONS`:** `easy` (Easy), `medium` (Medium), `hard` (Hard).
- **`PLATFORM_OPTIONS` (9):** LeetCode, GeeksforGeeks, CodeForces, HackerRank, CodeChef, AtCoder, InterviewBit, Pramp, Other.
- **`COMMON_TAGS` (69 DSA/CS topics):** Array, Backtracking, Biconnected Component, Binary Indexed Tree, Binary Search, Binary Search Tree, Binary Tree, Bit Manipulation, Bitmask, Brainteaser, Breadth-First Search, Bucket Sort, Combinatorics, Concurrency, Counting, Counting Sort, Data Stream, Database, Depth-First Search, Design, Divide and Conquer, Doubly-Linked List, Dynamic Programming, Eulerian Circuit, Game Theory, Geometry, Graph, Greedy, Hash Function, Hash Table, Heap, Heap (Priority Queue), Interactive, Iterator, Line Sweep, Linked List, Math, Matrix, Memoization, Merge Sort, Minimum Spanning Tree, Monotonic Queue, Monotonic Stack, Number Theory, Ordered Set, Prefix Sum, Probability and Statistics, Queue, Quickselect, Radix Sort, Randomized, Recursion, Rejection Sampling, Rolling Hash, Segment Tree, Shell, Shortest Path, Sliding Window, Sorting, Stack, String, String Matching, Strongly Connected Component, Suffix Array, Topological Sort, Tree, Trie, Two Pointers, Union Find.

---

## 8. Animation & Motion Language

All animations use **Framer Motion** (`framer-motion`):
- **Auth Mode Transitions:** Fast opacity cross-fade (`duration: 0.15`, `AnimatePresence mode="wait"`).
- **Auth Card Entrance:** Slide up (`y: 50 → 0`, `opacity: 0 → 1`, `duration: 0.6`, cubic ease `[0.22, 1, 0.36, 1]`).
- **Dashboard Choreography:** Staggered entrance — Header (`delay: 0`), Main Card (`delay: 0.2`), Stats Bar (`delay: 0.3`), Content Area (`delay: 0.4`), Footer (`delay: 0.8`).
- **Shared-Element Tab Indicator:** `layoutId="activeTab"` on Schedule/History pill toggle.
- **Schedule Cards:** `layout` + `layoutId={problem.id}`; solve triggers scale down (`0.98`), icon 360° spin, floating `✨` sparkle, then slides off right (`x: 100, opacity: 0`).
- **Modals:** Scale/fade spring (`scale: 0.95 → 1, y: 10..20 → 0`).
- **Profile Drawer:** Right slide-over spring (`x: "100%" → 0`, `damping: 25, stiffness: 200`).
- **Accordion:** Height/opacity collapse (`duration: 0.3, ease: "easeInOut"`).
- **Buttons:** Subtle micro-tactile press (`whileHover: scale 1.02–1.05`, `whileTap: scale 0.95–0.98`).
- **AI Screenshot Scanner:** Infinite linear vertical laser sweep (`top: "0%" → "100%"`, `duration: 1.5s`).

---

## 9. Data Model & UI State Dependencies

Firestore collections consumed directly by UI components via hooks:
- **`users/{uid}`:** `{ createdAt }` (auto-created on first login in `App.jsx`).
- **`userSettings/{uid}`:** `{ intervals: Array<{ label: string, days: number }> }` (managed by `useSettings.js`).
- **`problems/{docId}`:** (managed by `useProblems.js`, real-time `onSnapshot` ordered by `createdAt asc`):
  - `uid`: string
  - `problem`: string (title or URL)
  - `problemCanonical`: string (lowercased for duplicate matching)
  - `difficulty`: `"easy" | "medium" | "hard" | null`
  - `platform`: string | null
  - `tags`: string[]
  - `notes`: string
  - `date`: Firestore `Timestamp` (last solve / reset date)
  - `createdAt`: Firestore `Timestamp` (creation date)
  - `solveCount`: number (starts at `0`)
  - `solveDates`: Array<Timestamp | null> (indexed by solve step)
  - `isRevision`: boolean
  - `originalProblemId`: string | null

---

## 10. Responsive Design & Touch Adaptations

- **Breakpoints Used:** Tailwind defaults (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
- **Header:** Stacks vertically on mobile (`flex-col`), row on `sm+`. User name text inside profile pill hides below `sm`.
- **Dashboard Subheader:** `flex-wrap` so toggle and action buttons wrap cleanly on narrow viewports.
- **Schedule View:** Solve button is always visible on mobile (`opacity-100`) and hover-revealed on desktop (`md:opacity-0 md:group-hover:opacity-100`).
- **History Table:** Wrapped in `overflow-x-auto` for horizontal scrolling on mobile. Detects touch devices via `window.matchMedia("(hover: none)")` so the problem tooltip toggles on tap instead of hover.
- **Profile Drawer:** Full-width (`w-full`) on mobile, fixed `420px` on `sm+`.
- **Modals:** Comfortable viewport margins (`p-3 sm:p-5`), capped height (`max-h-[90vh]`–`95vh`) with internal scrolling.
- **Landing Page:** Features grid collapses `4 → 2 → 1` columns; Hero CTA buttons stack vertically on mobile.

---

## 11. Known UI/UX Inconsistencies, Gaps & Refactoring Notes

> These findings are documented directly from the codebase so Claude has accurate context when auditing or redesigning the app.

1. **Brand Name Split:** `index.html` and `vite.config.js` PWA manifest name the app **Abhyas**, while `LandingPage.jsx`, `Revision.jsx`, `AIImportModal.jsx`, and `README.md` use **Revision Mania**.
2. **No Delete Problem UI:** `useProblems.js` exposes `deleteProblem` and `Revision.jsx` destructures it, but neither `RevisionList.jsx` nor `AllProblemsTable.jsx` renders a delete button.
3. **`ProfileDrawer` Uses Native `alert()`:** Updating display name and resetting account data call browser `alert()` instead of the app's custom `useToast()` system.
4. **Unused / Legacy Files & Code:**
   - `src/Revision/SettingsModal.jsx` is imported in `Revision.jsx` but never rendered (superseded by `SpacedRepetitionSection` accordion inside `ProfileDrawer`).
   - `src/Revision/RevisionItem.jsx` is unused; `RevisionList.jsx` defines its own internal `RevisionItem`.
   - `src/hooks/useAuth.js` is unused (`App.jsx` calls `subscribeAuth` directly).
   - `src/Revision/utils.js` (`isDue`) is unused (`RevisionList.jsx` performs inline date math).
5. **`SolveTracker.getShortLabel()` Mismatch:** Checks exact strings `"3 Days"`, `"1 Week"`, `"1 Month"`, `"3 Months"`, but `constants.js` defaults are `"Rev 1 (3 Days)"`, `"Rev 2 (1 Week)"`, etc., so it always falls back to the full label.
6. **Interval Label Drift on Save:** Saving intervals in `ProfileDrawer`'s `SpacedRepetitionSection` rewrites labels to `"Step 1"`, `"Step 2"`, etc. instead of preserving custom names or `"Rev X (Y Days)"`.
7. **Inconsistent Difficulty Color Tokens:** `RevisionList` & `ProblemDetailsModal` use `green`/`yellow`/`red`, whereas `AllProblemsTable`, `ProblemCard`, and `LandingPage` use `emerald`/`amber`/`rose`.
8. **Missing Retry Handler:** `Revision.jsx` passes `onRetry={refetch}` to `<ErrorMessage />`, but `useProblems` returns `refetch: null`, so the retry button never displays.
9. **Empty `Notes` Save Affordance:** `ProblemDetailsModal` only saves notes on `onBlur`; users who click away or expect a Save/Cancel button get no explicit confirmation toast.
10. **Landing Page Dead Links & Mock:** Footer Privacy Policy / Terms links point to `#`; mock preview card button is non-interactive.
11. **Missing `public/favicon_io (2)/` Verification:** `index.html` and `vite.config.js` reference `/favicon_io (2)/apple-touch-icon.png` and android-chrome icons, which were not present in the `public/` listing (`/Logo.png` is present).
12. **Minor Accessibility Gaps:**
    - `ProblemForm` `CustomSelect` and `TagInput` lack ARIA roles (`listbox`, `option`, `aria-expanded`, `aria-activedescendant`).
    - Modal dialogs (`ProblemForm`, `HelpModal`, `ProfileDrawer`) lack focus trapping and `ProblemForm`/`HelpModal` lack `Escape` key listeners (present on `ProblemDetailsModal` and `AIImportModal`).
    - Toast container lacks `aria-live="polite"`.
    - Desktop-only hover reveal on the Schedule `Solve` button hides an essential primary action from keyboard-only / discovery users until hover.
    - Icon-only buttons in several places lack `aria-label` (some only have `title`).
13. **Security / UX Note on `AIImport`:** `getGeminiApiKey()` reads `VITE_GEMINI_API_KEY` (and a fallback with trailing space `"VITE_GEMINI_API_KEY "`) and stores user keys in `localStorage` (`gemini_api_key`).

---

## 12. Complete Source File Map

```text
Revision_Mania/
├── index.html                           # Page title ("Abhyas"), favicon, Google Font (Plus Jakarta Sans)
├── vite.config.js                       # Vite + Tailwind v4 + VitePWA manifest & font caching
├── package.json                         # Dependencies (React 19, Tailwind 4, Framer Motion, Firebase 12, Gemini AI)
└── src/
    ├── main.jsx                         # React root mount
    ├── index.css                        # Tailwind import, --font-sans, custom global scrollbar
    ├── App.css                          # Empty
    ├── App.jsx                          # Root ToastProvider, auth state router (landing/signin/signup/app)
    ├── firebase.js                      # Firebase initialization
    ├── ai/
    │   └── extractProblems.js           # Gemini Vision OCR & single-problem auto-detect helpers
    ├── hooks/
    │   ├── useAuth.js                   # (Unused) Auth subscription hook
    │   ├── useProblems.js               # Firestore real-time CRUD + bulk batch import + clearAll
    │   └── useSettings.js               # Firestore userSettings intervals CRUD
    ├── components/
    │   ├── Auth.jsx                     # Firebase auth wrappers + human-readable error translator
    │   ├── LandingPage.jsx              # Marketing landing page with mock queue preview
    │   ├── Signin.jsx                   # Email/Password + Google sign-in + password reset
    │   ├── Signup.jsx                   # Registration + password strength meter + Google sign-up
    │   ├── Loader.jsx                   # Full-screen initial loading spinner
    │   └── Toast.jsx                    # Animated toast notification context & container
    └── Revision/
        ├── constants.js                 # Default intervals, difficulty, platforms, 69 DSA tags
        ├── utils.js                     # (Unused) isDue helper
        ├── Revision.jsx                 # Authenticated shell, Header, ViewToggle, ProfileDrawer, HelpModal
        ├── RevisionList.jsx             # Schedule view + internal RevisionItem card + due date grouping
        ├── RevisionItem.jsx             # (Unused) Standalone problem item card with delete/undo
        ├── AllProblemsTable.jsx         # History view, search, topic pills/dropdown, sort, tooltips
        ├── ProblemForm.jsx              # Add Problem modal + AI auto-fill + CustomSelect + TagInput
        ├── ProblemDetailsModal.jsx      # Portaled problem details, progress, inline notes editor
        ├── SolveTracker.jsx             # Step progress dot indicator
        ├── SettingsModal.jsx            # (Unused) Standalone settings modal
        └── AIImport/
            ├── AIImportModal.jsx        # 3-step AI import wizard shell (portaled)
            ├── ImageUploader.jsx        # API key config, screenshot paste/drop/scanner, quick-name mode
            ├── ReviewScreen.jsx         # Search, BulkActionsBar, editable card list, save bar
            ├── BulkActionsBar.jsx       # Select all, bulk platform/difficulty, manual add
            └── ProblemCard.jsx          # Editable extracted problem card with duplicate & confidence badges
```

