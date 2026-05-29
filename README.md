# ⚡ Playwright + TypeScript Test Automation Learning Hub

Welcome to your modern test automation learning workspace! This sandbox is designed to teach you intermediate-to-advanced test automation using **Playwright** and **TypeScript** against a premium, locally hosted application.

---

## 🛠️ The Tech Stack

This project leverages industry-standard tools to build a robust local learning environment:

| Technology | Purpose |
| :--- | :--- |
| **Playwright** | Next-generation browser automation library offering fast, parallel, and reliable test execution across multiple browsers. |
| **TypeScript** | Strongly-typed JavaScript superset providing autocompletion (IntelliSense) and compiler safety. |
| **Node.js Package Manager (NPM)** | Manages package dependencies and triggers terminal scripts. |
| **lite-server / http-server** | Extremely lightweight static file server to host our local dashboard target. |

---

## 🚀 Step-by-Step Setup and Commands

Follow these simple terminal commands to run the application and execute your test suite:

### 1. Install Dependencies
Open your terminal in `D:\Automation` and run:
```bash
npm install
```
This reads `package.json` and downloads Playwright, TypeScript, and the local web server.

### 2. Install Playwright Browsers
Download the optimized browser engines (Chromium, Firefox, WebKit) managed by Playwright:
```bash
npx playwright install
```

### 3. Run the Automation Tests (Headless)
Runs all tests across Chromium, Firefox, and WebKit simultaneously:
```bash
npm run test
```

### 4. Open Playwright UI Mode (Recommended for Learning)
Spins up Playwright's state-of-the-art interactive testing dashboard. You can watch tests run live, step through each line of code, and inspect locators on the fly:
```bash
npm run test:ui
```

### 5. Debug Tests in inspector
Slows down execution and opens standard browser developer tools so you can inspect variables line-by-line:
```bash
npm run test:debug
```

### 6. View the HTML Test Report
If tests complete or fail, Playwright compiles a detailed web-page report outlining execution times, video recordings, trace details, and screenshots on failure:
```bash
npm run test:report
```

---

## 🌍 The QA Role in Modern API Testing & Mocking

> **"I want more briefing on this API part, because I have no idea how really thing works and what actually as QA I have to do in this modern era with API."**

In the past, websites were simple: clicking a button directly reloaded the whole page. Today, modern web applications are split into two:
1. **Frontend (UI)**: Built with React/Vue/HTML, running in the user's browser.
2. **Backend (Server & Database)**: Running on a server somewhere in the cloud.

The frontend talks to the backend by sending tiny structured messages called **APIs** (usually in **JSON** format). For example, when you click a button to load your profiles, your browser fires an HTTP Request to `https://my-server.com/api/profiles` and receives a response:
```json
{
  "status": "success",
  "data": [
    { "id": 101, "name": "Shubham", "role": "QA Lead" }
  ]
}
```

### What a QA Actually Does with APIs in the Modern Era:

As a modern automation engineer, your job is split into three levels:

#### 📈 Level 1: UI-Only Integration Testing
You write test automation that fills out forms and clicks buttons to make sure the visual items function correctly.

#### 🔄 Level 2: API Integration and Contract Testing
You test the server APIs *directly* (bypassing the browser entirely). You send HTTP requests directly to the backend database to verify that the server returns valid database data, handles security correctly, and responds quickly. 

#### 🎭 Level 3: Network Interception & API Mocking (The Playwright Superpower)
This is where **Mocking** comes in. Instead of letting the browser reach out to the real server over the internet, **Playwright intercepts the request** in the middle. It stops the request and answers it itself with a customized JSON stub that you define in your test script.

#### Why Mocking is Critical for QAs:
1. **Test Server Outages and Error Codes**: It is very difficult to crash a real live production database just to test if your UI displays a "Server Down (500)" alert. By mocking, you can trick the frontend into thinking the server failed with a single line of code! (See `tests/api-mocking.spec.ts` Scenario 3).
2. **Speed & Stability**: Real server calls over Wi-Fi can lag, time out, or hit rate limits, causing tests to be "flaky" (randomly pass or fail). Mocked API calls execute in 0 milliseconds and are 100% stable.
3. **Isolating Frontend vs. Backend Bugs**: If a dashboard chart is blank, is it because the frontend charts code is broken, or because the database database has empty rows? By injecting a known, static mock dataset, you can prove exactly where the bug lies.

In `tests/api-mocking.spec.ts`, you will learn how to:
- Test a real live network call.
- Overwrite and stub details using Playwright's `page.route()` API.
- Inject fake `500 Server Errors` to verify UI fail-safes.

---

## 🎓 Advanced Automation Topics Covered

### 🔍 1. Visual Regression (Screenshot Diffing)
Located in `tests/advanced.spec.ts`.
Playwright can capture a screenshot of your app layout and compare it pixel-by-pixel against a baseline master image. If a developer accidentally shifts a button 2 pixels to the left or changes a color, visual regression will flag it!
* **Command to update baseline snapshots**:
  ```bash
  npx playwright test --update-snapshots
  ```

### 🍪 2. Cookie & Session Manipulation
Located in `tests/advanced.spec.ts`.
Modern webapps use cookies to keep you logged in. Playwright allows your scripts to write directly to browser memory. Instead of wasting 10 seconds of test time typing usernames/passwords on a login screen for every single test, you can **inject a pre-authorized session cookie** directly into the context and instantly load authenticated pages!

### 📑 3. Multi-Tab Handling
Located in `tests/advanced.spec.ts`.
When clicking links that spawn new tabs (`target="_blank"`), old testing tools (like Selenium) had to manage complex browser window handles. Playwright manages tabs as unified `Page` objects. By awaiting a page-spawn event:
```typescript
const [newTab] = await Promise.all([
  context.waitForEvent('page'),
  page.locator('#open-tab-link').click()
]);
```
You can control the original page and the new tab simultaneously!

---

## 📁 Directory Structure Overview

* **`D:\Automation`**
  * `package.json` — Node scripts, configurations, and dependencies.
  * `tsconfig.json` — TypeScript options.
  * `playwright.config.ts` — Playwright master configurations, browser matrices, trace setting, and auto-webserver hooks.
  * **`app/`** — The test target application ("Apex Dashboard").
    * `index.html` — Layout and structure.
    * `style.css` — High-end glassmorphic CSS designs, light/dark themes.
    * `app.js` — Core frontend mechanics (validations, spinners, drag-drop, dialogs).
    * `new-tab.html` — Page used to practice multi-tab tracking.
  * **`tests/`** — Automated Test Suite.
    * `page-objects/DashboardPage.ts` — Page Object Model abstraction layer.
    * `form.spec.ts` — Text-typing, custom selects, checkboxes, error and success form validations.
    * `kanban.spec.ts` — Asynchronous element loaders, list item counters, HTML5 drag-and-drops.
    * `api-mocking.spec.ts` — The definitive QA API mocking tutorial.
    * `dialogs.spec.ts` — Browser-native popups, alert traps, prompts, and modal animations.
    * `advanced.spec.ts` — Visual diff screenshots, browser cookies, and multi-tab pages context management.
