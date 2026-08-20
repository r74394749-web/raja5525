# Practice Hub — Demo

This repository contains a small demo of a Practice Hub web application: a static frontend served by a Node.js (Express) backend with a few API endpoints. It's intended as a starting point for a full-stack project.

What is included
- server.js — Express server serving /public and providing small API endpoints (auth, subjects, practice)
- public/ — static frontend (index.html, styles.css, app.js)
- package.json — dependencies and start scripts
- .env.example — example environment variables
- sql/init.sql — a simple PostgreSQL schema to get you started

Run locally
1. Install dependencies
   npm install
2. Copy .env.example to .env and set JWT_SECRET
3. Start the server
   npm start
4. Open http://localhost:3000

Notes
- This demo uses an in-memory user store for simplicity. For production, wire server.js to PostgreSQL (DATABASE_URL) and implement persistent user storage.
- The practice questions and content are sample data. Replace with verified curriculum content and label AI-generated content appropriately.

License: MIT
