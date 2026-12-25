// Konfigurasi front-end (Twelve-Factor III: Config).
// Nilai TIDAK ditulis langsung di sini, tetapi diambil dari window.ENV (js/env.js)
// yang dibuat dari file .env / environment variable lewat: npm run config
//
// API_BASE = null  -> mode demo: request dijawab js/mock-api.js (dipakai di Vercel)
// API_BASE = "http://127.0.0.1:5000/api" -> memakai back-end Flask
const ENV = window.ENV || {};
const API_BASE = ENV.API_BASE || null;
const APP_ENV = ENV.APP_ENV || "production";
