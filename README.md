# Alerto - CSIT340 G11

**Final Project: React Frontend**

Alerto is a campus safety incident reporting frontend adapted from the original Django Alerto app. This submission uses React components, JSX, hooks, browser hash navigation, reusable forms and localStorage mock data. Its green layout and student/administrator workflows retain the original project's design.

## Run the project

Install Node.js 20.19+ or 22.12+ (or a newer supported release). In a terminal:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

For production build and preview:

```bash
npm run build
npm run preview
```

## Demo walkthrough

- Sign in as a student using the **Student demo** button or username `demo_student` and password `demo1234`.
- Register a fictional student, view/edit a profile, and create, view, edit or delete an unverified SOS report.
- Sign out and use **Administrator demo** (username `demo_admin`, password `demo1234`) to review a report and confirm or dismiss it.
- Reviewed reports are read-only. Invalid report routes display a not-found screen. Opposite-role URLs display access denied.
- The display-only server error screen can be viewed at `#/500` for the project demonstration.

All accounts/reports are fictional. This is a **frontend-only** app: role access, sign-in and persistence are simulated in the browser, not production authentication. Do not enter personal details, real passwords, real coordinates, or actual emergencies. No Django server, database, or API is needed. Local demo data persists in the current browser; clearing the site's localStorage resets it.

Original project: https://github.com/holganzajhames/Alerto-Holganza-Jhames-G2 (unchanged).
