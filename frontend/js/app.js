// =====================================================
// Fungsi umum front-end: request HTTP, sesi login, navbar
// =====================================================

async function api(path, options = {}) {
  if (!API_BASE) return mockApi(path, options);   // mode demo (front-end saja)
  const res = await fetch(API_BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function getUser() {
  try { return JSON.parse(localStorage.getItem("user")); } catch (e) { return null; }
}
function setUser(u) { try { localStorage.setItem("user", JSON.stringify(u)); } catch (e) {} }
function logout() { try { localStorage.removeItem("user"); } catch (e) {} location.href = "index.html"; }

// Halaman yang butuh login: cek role, kalau tidak sesuai kembalikan ke login
function requireRole(role) {
  const u = getUser();
  if (!u || (role && u.role !== role)) { location.href = "index.html"; return null; }
  return u;
}

const ICON = {
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  logo: '<svg viewBox="0 0 32 32" fill="none"><rect x="3" y="5" width="7" height="22" rx="1.5" fill="#5B8DEF"/><rect x="12" y="8" width="7" height="19" rx="1.5" fill="#66BB6A"/><rect x="21.5" y="6" width="7" height="21" rx="1.5" transform="rotate(8 25 16)" fill="#FFA726"/></svg>',
};

const MENU = {
  admin: [["dashboard.html", "Dashboard"], ["buku.html", "Buku"], ["anggota.html", "Anggota"], ["peminjaman.html", "Peminjaman"], ["tim.html", "Tim Kami"]],
  anggota: [["katalog.html", "Katalog Buku"], ["riwayat.html", "Riwayat Peminjaman"], ["tim.html", "Tim Kami"]],
};

// Navbar dipakai ulang di semua halaman setelah login
function renderNavbar(active) {
  const u = getUser();
  const links = MENU[u.role].map(([href, label]) =>
    `<a href="${href}" class="${label === active ? "active" : ""}">${label}</a>`).join("");
  const initials = u.nama.split(" ").map(s => s[0]).slice(0, 2).join("");
  document.getElementById("navbar").innerHTML = `
    <nav class="navbar">
      <div class="brand">${ICON.logo}<span>Perpustakaan Kampus</span></div>
      <div class="nav-links">${links}</div>
      <div class="nav-user">
        <div class="avatar">${initials}</div>
        <div class="who">${u.nama}<br><small>${u.role === "admin" ? "Admin / Petugas" : "Anggota · " + u.nim}</small></div>
        <button class="btn-logout" onclick="logout()">Logout</button>
      </div>
    </nav>`;
}

function badgeStatus(s) {
  const label = { dipinjam: "Dipinjam", dikembalikan: "Dikembalikan", terlambat: "Terlambat" }[s] || s;
  return `<span class="badge b-${s}">${label}</span>`;
}
function badgeStok(n) {
  if (n <= 0) return `<span class="badge b-habis">Stok habis</span>`;
  if (n === 1) return `<span class="badge b-sedikit">Sisa 1</span>`;
  return `<span class="badge b-tersedia">Tersedia ${n}</span>`;
}
function fmtTgl(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}
function openModal(id) { document.getElementById(id).classList.add("show"); }
function closeModal(id) { document.getElementById(id).classList.remove("show"); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
