import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================================
// KONFIGURASI FIREBASE (Opsional: isi jika ingin database cloud Firestore)
// =========================================================================
const firebaseConfig = {
  apiKey: "ISI_API_KEY_KAMU",
  authDomain: "ISI_PROJECT_ID.firebaseapp.com",
  projectId: "ISI_PROJECT_ID",
  storageBucket: "ISI_PROJECT_ID.appspot.com",
  messagingSenderId: "ISI_SENDER_ID",
  appId: "ISI_APP_ID"
};

const isCloud = firebaseConfig.apiKey !== "ISI_API_KEY_KAMU";
let db = null;
if (isCloud) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

lucide.createIcons();

// =========================================================================
// DATA AWAL & STORAGE ABSTRAKSI (Cloud Firestore + LocalStorage)
// =========================================================================
const defaultAvatar = (name, bg = "065f46") =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=${bg}&textColor=ffffff`;

const initialUsers = [
  {
    id: "usr-admin-1",
    name: "Pengurus Inti Asy-Syura",
    email: "admin@asysyura.id",
    password: btoa("AsySyura123"),
    role: "admin",
    divisi: "Admin & Koordinator Majelis",
    ig: "https://instagram.com",
    bio: "Pengelola utama Pondok Pesantren Online Asy-Syura, verifikasi absensi, dan publikasi majelis.",
    avatar: defaultAvatar("Admin Asy-Syura", "b45309"),
    failedAttempts: 0,
    locked: false,
    unlockRequested: false,
    allowDirectReset: false
  },
  {
    id: "usr-member-1",
    name: "Annisa Azizah",
    email: "annisa@asysyura.id",
    password: btoa("Santri123"),
    role: "member",
    divisi: "Divisi Acara & Kajian",
    ig: "https://instagram.com",
    bio: "Mengkoordinasi rundown kajian rutinan dan dokumentasi majelis online.",
    avatar: defaultAvatar("Annisa Azizah"),
    failedAttempts: 0,
    locked: false,
    unlockRequested: false,
    allowDirectReset: false
  },
  {
    id: "usr-member-2",
    name: "Ahmad Fauzi",
    email: "fauzi@asysyura.id",
    password: btoa("Santri123"),
    role: "member",
    divisi: "Divisi Editing",
    ig: "https://instagram.com",
    bio: "Penyunting flyer, klip kajian, dan materi publikasi digital Asy-Syura.",
    avatar: defaultAvatar("Ahmad Fauzi"),
    failedAttempts: 0,
    locked: false,
    unlockRequested: false,
    allowDirectReset: false
  }
];

const initialAgendas = [
  {
    id: "ag-1",
    title: "Kajian Rutinan Kitab Nashaihul Ibad",
    time: "Jumat, 19.30 WIB",
    speaker: "Ustadz Ahmad Fauzi",
    announcement: "Akan segera digelar Kajian Rutinan Kitab Nashaihul Ibad. Mohon seluruh member login dan melampirkan screenshot absensi."
  }
];

const initialDocs = [
  {
    id: "doc-1",
    type: "Kajian",
    title: "Dokumentasi Kajian Umum Rutinan",
    date: "2026-12-01",
    desc: "Majelis kajian rutin membahas adab menuntut ilmu dan keikhlasan dalam bermajelis.",
    imageUrl: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "doc-2",
    type: "Musyawarah",
    title: "Musyawarah Pengurus & Divisi Asy-Syura",
    date: "2026-12-04",
    desc: "Pembahasan jadwal kajian bulanan, pembagian tugas divisi editing dan acara, serta program sedekah.",
    imageUrl: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80"
  }
];

const initialSedekah = {
  title: "Sedekah & Operasional Majelis Asy-Syura",
  qrImage: "",
  bank1Name: "BSI (Bank Syariah Indonesia)",
  bank1Num: "7123456789",
  bank1Holder: "Komunitas Online Asy-Syura",
  bank2Name: "BCA",
  bank2Num: "0987654321",
  bank2Holder: "Pengurus Asy-Syura"
};

let state = {
  users: [],
  currentUser: null,
  agendas: [],
  attendances: [],
  docs: [],
  sedekah: { ...initialSedekah },
  unlockRequests: []
};

async function loadAllData() {
  if (isCloud && db) {
    const uSnap = await getDocs(collection(db, "users"));
    state.users = uSnap.empty ? initialUsers : uSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (uSnap.empty) {
      for (const u of initialUsers) await setDoc(doc(db, "users", u.id), u);
    }

    const aSnap = await getDocs(collection(db, "agendas"));
    state.agendas = aSnap.empty ? initialAgendas : aSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const attSnap = await getDocs(collection(db, "attendances"));
    state.attendances = attSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const dSnap = await getDocs(collection(db, "docs"));
    state.docs = dSnap.empty ? initialDocs : dSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const reqSnap = await getDocs(collection(db, "unlockRequests"));
    state.unlockRequests = reqSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } else {
    state.users = JSON.parse(localStorage.getItem("asy_users") || "null") || [...initialUsers];
    state.agendas = JSON.parse(localStorage.getItem("asy_agendas") || "null") || [...initialAgendas];
    state.attendances = JSON.parse(localStorage.getItem("asy_attendances") || "[]");
    state.docs = JSON.parse(localStorage.getItem("asy_docs") || "null") || [...initialDocs];
    state.sedekah = JSON.parse(localStorage.getItem("asy_sedekah") || "null") || { ...initialSedekah };
    state.unlockRequests = JSON.parse(localStorage.getItem("asy_unlock_reqs") || "[]");
  }

  const sessionUserId = sessionStorage.getItem("asy_session_uid");
  if (sessionUserId) {
    state.currentUser = state.users.find((u) => u.id === sessionUserId) || null;
  }

  renderAll();
}

function saveLocalState() {
  localStorage.setItem("asy_users", JSON.stringify(state.users));
  localStorage.setItem("asy_agendas", JSON.stringify(state.agendas));
  localStorage.setItem("asy_attendances", JSON.stringify(state.attendances));
  localStorage.setItem("asy_docs", JSON.stringify(state.docs));
  localStorage.setItem("asy_sedekah", JSON.stringify(state.sedekah));
  localStorage.setItem("asy_unlock_reqs", JSON.stringify(state.unlockRequests));
}

async function persistUser(user) {
  const idx = state.users.findIndex((u) => u.id === user.id);
  if (idx > -1) state.users[idx] = user;
  else state.users.push(user);

  if (state.currentUser && state.currentUser.id === user.id) {
    state.currentUser = { ...user };
  }
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "users", user.id), user);
}

// Kompresi gambar otomatis via Canvas agar ringan di HP
function compressImageFile(file, maxWidth = 800, quality = 0.72) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// =========================================================================
// RENDER UI UTAMA
// =========================================================================
function renderAll() {
  renderNavbarAuth();
  renderAnnouncementBanner();
  renderMembersGrid();
  renderAgendas();
  renderAttendances();
  renderGallery();
  renderSedekah();
  renderAdminDashboard();
  lucide.createIcons();
}

function renderNavbarAuth() {
  const area = document.getElementById("auth-nav-area");
  if (!state.currentUser) {
    area.innerHTML = `
      <button class="btn-outline-gold" id="open-login-btn">
        <i data-lucide="log-in"></i> Masuk
      </button>
    `;
    document.getElementById("open-login-btn").addEventListener("click", () => openAuthModal());
    return;
  }

  const u = state.currentUser;
  area.innerHTML = `
    <div class="user-chip" id="open-profile-settings-chip" title="Pengaturan Profil">
      <img src="${u.avatar}" alt="${u.name}" />
      <span>${u.name} (${u.role.toUpperCase()})</span>
    </div>
    <button class="btn-sm btn-reject" id="logout-btn">Keluar</button>
  `;

  document.getElementById("open-profile-settings-chip").addEventListener("click", openProfileModal);
  document.getElementById("logout-btn").addEventListener("click", () => {
    sessionStorage.removeItem("asy_session_uid");
    state.currentUser = null;
    renderAll();
  });
}

function renderAnnouncementBanner() {
  const banner = document.getElementById("announcement-banner");
  const textEl = document.getElementById("announcement-text");
  // Pengumuman kajian rutinan tampil untuk akun terdaftar yang sedang login
  if (state.currentUser && state.agendas.length > 0) {
    const latest = state.agendas[state.agendas.length - 1];
    textEl.innerHTML = `<strong>${latest.title} (${latest.time}):</strong> ${latest.announcement}`;
    banner.classList.remove("hidden");
  } else {
    banner.classList.add("hidden");
  }
}

document.getElementById("close-announcement-btn").addEventListener("click", () => {
  document.getElementById("announcement-banner").classList.add("hidden");
});

// =========================================================================
// STRUKTUR PENGURUS & ANGGOTA (TAP UNTUK PERKENALAN & INSTAGRAM)
// =========================================================================
function renderMembersGrid() {
  const grid = document.getElementById("members-grid");
  grid.innerHTML = state.users
    .map(
      (u) => `
      <article class="member-card glass-card" onclick="openMemberDetail('${u.id}')">
        <div class="avatar-ring">
          <img src="${u.avatar}" alt="${u.name}" />
        </div>
        <span class="role-badge">${u.divisi}</span>
        <h4>${u.name}</h4>
        <p class="muted-sm">${u.bio || "Anggota Pondok Pesantren Online Asy-Syura"}</p>
        <span class="tap-hint">Tap untuk perkenalan & Instagram →</span>
      </article>
    `
    )
    .join("");
}

window.openMemberDetail = (userId) => {
  const u = state.users.find((x) => x.id === userId);
  if (!u) return;
  document.getElementById("detail-avatar").src = u.avatar;
  document.getElementById("detail-divisi").textContent = u.divisi;
  document.getElementById("detail-name").textContent = u.name;
  document.getElementById("detail-bio").textContent = u.bio || "Anggota Asy-Syura.";
  const igBtn = document.getElementById("detail-ig-link");
  const cleanIg = u.ig && u.ig.startsWith("http") ? u.ig : `https://instagram.com/${(u.ig || "").replace("@", "")}`;
  igBtn.href = cleanIg || "https://instagram.com";
  document.getElementById("member-detail-modal").classList.remove("hidden");
};

document.getElementById("close-member-detail").addEventListener("click", () => {
  document.getElementById("member-detail-modal").classList.add("hidden");
});

// =========================================================================
// PENGATURAN PROFIL MANDIRI (GANTI NAMA & FOTO PROFIL)
// =========================================================================
let tempProfilePhoto = "";

function openProfileModal() {
  if (!state.currentUser) return;
  const u = state.currentUser;
  tempProfilePhoto = u.avatar;
  document.getElementById("edit-profile-name").value = u.name;
  document.getElementById("edit-profile-ig").value = u.ig || "";
  document.getElementById("edit-profile-bio").value = u.bio || "";
  document.getElementById("edit-profile-preview").src = u.avatar;
  document.getElementById("profile-settings-modal").classList.remove("hidden");
}

document.getElementById("close-profile-settings").addEventListener("click", () => {
  document.getElementById("profile-settings-modal").classList.add("hidden");
});

document.getElementById("edit-profile-photo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempProfilePhoto = await compressImageFile(file, 400, 0.75);
  document.getElementById("edit-profile-preview").src = tempProfilePhoto;
});

document.getElementById("profile-settings-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser) return;
  const updated = {
    ...state.currentUser,
    name: document.getElementById("edit-profile-name").value.trim(),
    ig: document.getElementById("edit-profile-ig").value.trim(),
    bio: document.getElementById("edit-profile-bio").value.trim(),
    avatar: tempProfilePhoto || state.currentUser.avatar
  };
  await persistUser(updated);
  document.getElementById("profile-settings-modal").classList.add("hidden");
  renderAll();
  alert("Profil berhasil diperbarui!");
});

// =========================================================================
// LOGIN, KUNCI OTOMATIS (>4x GAGAL), & KONFIRMASI RESET SANDI ADMIN
// =========================================================================
const authModal = document.getElementById("auth-modal");
const loginForm = document.getElementById("login-form");
const directResetForm = document.getElementById("direct-reset-form");
const loginAlert = document.getElementById("login-alert");
const lockActionBox = document.getElementById("lock-action-box");

let pendingLockedUserEmail = "";

function openAuthModal() {
  loginForm.classList.remove("hidden");
  directResetForm.classList.add("hidden");
  loginAlert.classList.add("hidden");
  lockActionBox.classList.add("hidden");
  pendingLockedUserEmail = "";
  authModal.classList.remove("hidden");
}

document.getElementById("close-auth-modal").addEventListener("click", () => {
  authModal.classList.add("hidden");
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;
  const encodedPass = btoa(password);

  loginAlert.classList.add("hidden");
  lockActionBox.classList.add("hidden");

  const user = state.users.find((u) => u.email.toLowerCase() === email);

  if (!user) {
    loginAlert.textContent = "Email atau kata sandi salah.";
    loginAlert.classList.remove("hidden");
    return;
  }

  // Jika akun terkunci (> 4x gagal login)
  if (user.locked) {
    pendingLockedUserEmail = user.email;
    if (user.allowDirectReset) {
      // Admin sudah menyetujui konfirmasi -> tampilkan form reset tanpa sandi lama
      loginForm.classList.add("hidden");
      directResetForm.classList.remove("hidden");
      document.getElementById("reset-target-email").value = user.email;
      return;
    }
    loginAlert.textContent = `Akun ${user.email} TERKUNCI karena melebihi batas 4x gagal login.`;
    loginAlert.classList.remove("hidden");
    lockActionBox.classList.remove("hidden");
    return;
  }

  // Cek kecocokan password
  if (user.password !== encodedPass) {
    user.failedAttempts = (user.failedAttempts || 0) + 1;
    // Jika lebih dari 4x gagal login -> kunci akun otomatis
    if (user.failedAttempts > 4) {
      user.locked = true;
      user.allowDirectReset = false;
      pendingLockedUserEmail = user.email;
      await persistUser(user);
      loginAlert.textContent = `Gagal login ${user.failedAttempts} kali (lebih dari 4x). Akun terkunci otomatis dan tidak bisa dibuka lewat lupa sandi biasa.`;
      loginAlert.classList.remove("hidden");
      lockActionBox.classList.remove("hidden");
    } else {
      await persistUser(user);
      loginAlert.textContent = `Email atau kata sandi salah. Percobaan gagal: ${user.failedAttempts}/4.`;
      loginAlert.classList.remove("hidden");
    }
    return;
  }

  // Login berhasil -> reset counter gagal
  user.failedAttempts = 0;
  user.locked = false;
  user.allowDirectReset = false;
  await persistUser(user);

  state.currentUser = user;
  sessionStorage.setItem("asy_session_uid", user.id);
  loginForm.reset();
  authModal.classList.add("hidden");
  renderAll();
});

// Tombol konfirmasi ke admin saat akun terkunci
document.getElementById("send-unlock-confirm-btn").addEventListener("click", async () => {
  if (!pendingLockedUserEmail) return;
  const user = state.users.find((u) => u.email.toLowerCase() === pendingLockedUserEmail.toLowerCase());
  if (!user) return;

  user.unlockRequested = true;
  await persistUser(user);

  const existingReq = state.unlockRequests.find((r) => r.email.toLowerCase() === user.email.toLowerCase() && r.status === "pending");
  if (!existingReq) {
    const newReq = {
      id: "req-" + Date.now(),
      userId: user.id,
      name: user.name,
      email: user.email,
      status: "pending",
      requestedAt: new Date().toLocaleString("id-ID")
    };
    state.unlockRequests.unshift(newReq);
    saveLocalState();
    if (isCloud && db) await setDoc(doc(db, "unlockRequests", newReq.id), newReq);
  }

  lockActionBox.innerHTML = `<p class="success-text">Permintaan konfirmasi telah dikirim ke Dashboard Pesan Admin. Silakan tunggu persetujuan admin.</p>`;
  renderAdminDashboard();
});

// Reset password baru tanpa memasukkan sandi lama (setelah disetujui Admin)
directResetForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const targetEmail = document.getElementById("reset-target-email").value.trim().toLowerCase();
  const newPass = document.getElementById("new-password-input").value;
  if (newPass.length < 6) {
    alert("Kata sandi baru minimal 6 karakter.");
    return;
  }

  const user = state.users.find((u) => u.email.toLowerCase() === targetEmail);
  if (!user || !user.allowDirectReset) return;

  user.password = btoa(newPass);
  user.locked = false;
  user.failedAttempts = 0;
  user.unlockRequested = false;
  user.allowDirectReset = false;
  await persistUser(user);

  directResetForm.reset();
  authModal.classList.add("hidden");
  renderAll();
  alert("Kata sandi baru berhasil disimpan! Silakan masuk menggunakan kata sandi baru.");
});

// =========================================================================
// AGENDA RUTINAN & PERABSENSIAN (WAJIB LOGIN + SCREENSHOT BUKTI)
// =========================================================================
let tempAbsensiProof = "";

function renderAgendas() {
  const isAdmin = state.currentUser?.role === "admin";
  document.getElementById("admin-add-agenda-btn").classList.toggle("hidden", !isAdmin);

  const list = document.getElementById("agenda-list");
  list.innerHTML = state.agendas
    .map(
      (ag) => `
      <div class="agenda-card glass-card">
        <div>
          <div class="agenda-meta">${ag.time} • ${ag.speaker}</div>
          <h4>${ag.title}</h4>
          <p class="muted-sm mt-1">${ag.announcement}</p>
        </div>
        <button class="btn-primary" onclick="handleOpenAbsensi('${ag.id}', '${ag.title.replace(/'/g, "\\'")}')">
          <i data-lucide="camera"></i> Absen & Lampirkan Bukti
        </button>
      </div>
    `
    )
    .join("");
}

document.getElementById("admin-add-agenda-btn").addEventListener("click", () => {
  document.getElementById("agenda-modal").classList.remove("hidden");
});

document.getElementById("close-agenda-modal").addEventListener("click", () => {
  document.getElementById("agenda-modal").classList.add("hidden");
});

document.getElementById("agenda-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.currentUser?.role !== "admin") return;

  const newAg = {
    id: "ag-" + Date.now(),
    title: document.getElementById("agenda-title").value.trim(),
    time: document.getElementById("agenda-time").value.trim(),
    speaker: document.getElementById("agenda-speaker").value.trim(),
    announcement: document.getElementById("agenda-announcement").value.trim()
  };

  state.agendas.push(newAg);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "agendas", newAg.id), newAg);

  e.target.reset();
  document.getElementById("agenda-modal").classList.add("hidden");
  renderAll();
  alert("Agenda kajian rutinan diterbitkan & notifikasi tampil di akun terdaftar!");
});

window.handleOpenAbsensi = (agendaId, agendaTitle) => {
  if (!state.currentUser) {
    alert("Silakan login terlebih dahulu ke akun member untuk melakukan perabsensian.");
    openAuthModal();
    return;
  }
  tempAbsensiProof = "";
  document.getElementById("absensi-agenda-id").value = agendaId;
  document.getElementById("absensi-agenda-title").value = agendaTitle;
  document.getElementById("absensi-preview-box").classList.add("hidden");
  document.getElementById("absensi-modal").classList.remove("hidden");
};

document.getElementById("close-absensi-modal").addEventListener("click", () => {
  document.getElementById("absensi-modal").classList.add("hidden");
});

document.getElementById("absensi-screenshot").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempAbsensiProof = await compressImageFile(file, 700, 0.72);
  document.getElementById("absensi-preview-img").src = tempAbsensiProof;
  document.getElementById("absensi-preview-box").classList.remove("hidden");
});

document.getElementById("absensi-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser) return;
  if (!tempAbsensiProof) {
    alert("Wajib melampirkan bukti screenshot mengikuti kajian.");
    return;
  }

  const record = {
    id: "att-" + Date.now(),
    agendaId: document.getElementById("absensi-agenda-id").value,
    agendaTitle: document.getElementById("absensi-agenda-title").value,
    userId: state.currentUser.id,
    userName: state.currentUser.name,
    divisi: state.currentUser.divisi,
    note: document.getElementById("absensi-note").value.trim(),
    proofImage: tempAbsensiProof,
    status: "pending", // pending | approved | rejected
    submittedAt: new Date().toLocaleString("id-ID")
  };

  state.attendances.unshift(record);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "attendances", record.id), record);

  e.target.reset();
  tempAbsensiProof = "";
  document.getElementById("absensi-modal").classList.add("hidden");
  renderAttendances();
  alert("Bukti absensi terkirim! Menunggu persetujuan admin.");
});

function renderAttendances() {
  const container = document.getElementById("attendance-list");
  const isAdmin = state.currentUser?.role === "admin";
  document.getElementById("attendance-hint").textContent = isAdmin
    ? "Mode Admin: Setujui atau tolak bukti screenshot absensi member."
    : "Status absensi akan diverifikasi oleh admin.";

  if (state.attendances.length === 0) {
    container.innerHTML = `<p class="muted-sm">Belum ada data absensi masuk.</p>`;
    return;
  }

  container.innerHTML = state.attendances
    .map((a) => {
      const badgeClass =
        a.status === "approved"
          ? "status-approved"
          : a.status === "rejected"
          ? "status-rejected"
          : "status-pending";
      const labelStatus =
        a.status === "approved"
          ? "Disetujui Admin"
          : a.status === "rejected"
          ? "Ditolak"
          : "Menunggu Persetujuan";

      return `
        <div class="att-item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong>${a.userName}</strong>
            <span class="status-pill ${badgeClass}">${labelStatus}</span>
          </div>
          <small class="muted-sm">${a.agendaTitle} • ${a.submittedAt}</small>
          <img src="${a.proofImage}" alt="Bukti Screenshot" class="att-proof-img" onclick="openLightboxImg('${a.proofImage}', '${a.userName} - ${a.agendaTitle}')" />
          <p class="muted-sm">${a.note || "-"}</p>
          ${
            isAdmin && a.status === "pending"
              ? `<div style="display:flex;gap:8px;margin-top:8px;">
                  <button class="btn-sm btn-approve" onclick="decideAttendance('${a.id}', 'approved')">Setujui</button>
                  <button class="btn-sm btn-reject" onclick="decideAttendance('${a.id}', 'rejected')">Tolak</button>
                </div>`
              : ""
          }
        </div>
      `;
    })
    .join("");
}

window.decideAttendance = async (attId, decision) => {
  if (state.currentUser?.role !== "admin") return;
  const rec = state.attendances.find((x) => x.id === attId);
  if (!rec) return;
  rec.status = decision;
  saveLocalState();
  if (isCloud && db) await updateDoc(doc(db, "attendances", attId), { status: decision });
  renderAttendances();
};

// =========================================================================
// DOKUMENTASI KAJIAN, MUSYAWARAH & PENGUMUMAN (KHUSUS ADMIN UPLOAD)
// =========================================================================
let currentDocFilter = "all";
let tempDocImage = "";

function renderGallery() {
  const isAdmin = state.currentUser?.role === "admin";
  document.getElementById("admin-upload-doc-btn").classList.toggle("hidden", !isAdmin);

  const filtered =
    currentDocFilter === "all" ? state.docs : state.docs.filter((d) => d.type === currentDocFilter);

  const container = document.getElementById("gallery-container");
  container.innerHTML = filtered
    .map(
      (d) => `
      <article class="doc-card glass-card">
        <div class="doc-thumb" onclick="openLightboxImg('${d.imageUrl}', '${d.title.replace(/'/g, "\\'")}')">
          <span class="doc-category">${d.type}</span>
          <img src="${d.imageUrl}" alt="${d.title}" loading="lazy" />
        </div>
        <div class="doc-body">
          <small class="agenda-meta">${d.date}</small>
          <h4>${d.title}</h4>
          <p class="muted-sm mt-1" style="flex:1;">${d.desc || ""}</p>
          ${
            isAdmin
              ? `<button class="btn-sm btn-danger mt-1" onclick="deleteDocument('${d.id}')">Hapus Dokumen</button>`
              : ""
          }
        </div>
      </article>
    `
    )
    .join("");
}

document.getElementById("admin-upload-doc-btn").addEventListener("click", () => {
  if (state.currentUser?.role !== "admin") {
    alert("Hanya akun Admin yang dapat mengupload dokumen.");
    return;
  }
  tempDocImage = "";
  document.getElementById("doc-preview-box").classList.add("hidden");
  document.getElementById("upload-doc-modal").classList.remove("hidden");
});

document.getElementById("close-upload-doc").addEventListener("click", () => {
  document.getElementById("upload-doc-modal").classList.add("hidden");
});

document.getElementById("doc-image").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempDocImage = await compressImageFile(file, 850, 0.75);
  document.getElementById("doc-preview-img").src = tempDocImage;
  document.getElementById("doc-preview-box").classList.remove("hidden");
});

document.getElementById("upload-doc-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.currentUser?.role !== "admin" || !tempDocImage) return;

  const newDoc = {
    id: "doc-" + Date.now(),
    type: document.getElementById("doc-type").value,
    title: document.getElementById("doc-title").value.trim(),
    date: document.getElementById("doc-date").value,
    desc: document.getElementById("doc-desc").value.trim(),
    imageUrl: tempDocImage
  };

  state.docs.unshift(newDoc);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "docs", newDoc.id), newDoc);

  e.target.reset();
  tempDocImage = "";
  document.getElementById("upload-doc-modal").classList.add("hidden");
  renderGallery();
});

window.deleteDocument = async (docId) => {
  if (state.currentUser?.role !== "admin") return;
  state.docs = state.docs.filter((d) => d.id !== docId);
  saveLocalState();
  if (isCloud && db) await deleteDoc(doc(db, "docs", docId));
  renderGallery();
};

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentDocFilter = btn.dataset.filter;
    renderGallery();
  });
});

// =========================================================================
// MENU ACARA SEDEKAH (QR & BANK DIISI ADMIN)
// =========================================================================
let tempSedekahQr = "";

function renderSedekah() {
  const isAdmin = state.currentUser?.role === "admin";
  document.getElementById("admin-edit-sedekah-btn").classList.toggle("hidden", !isAdmin);

  const s = state.sedekah;
  const container = document.getElementById("sedekah-display");

  container.innerHTML = `
    <div class="glass-card sedekah-card qr-box text-center">
      <h4>Scan QR Sedekah</h4>
      <p class="muted-sm">${s.title}</p>
      ${
        s.qrImage
          ? `<img src="${s.qrImage}" alt="QR Sedekah" onclick="openLightboxImg('${s.qrImage}', 'QR Sedekah Asy-Syura')" />`
          : `<p class="muted-sm mt-2">QR belum diunggah oleh admin.</p>`
      }
    </div>
    <div class="glass-card sedekah-card">
      <h4>Rekening Transfer Sedekah</h4>
      <div class="bank-item">
        <strong>${s.bank1Name}</strong>
        <div class="rekening-num">${s.bank1Num}</div>
        <small class="muted-sm">a.n. ${s.bank1Holder}</small>
      </div>
      ${
        s.bank2Name && s.bank2Num
          ? `<div class="bank-item">
              <strong>${s.bank2Name}</strong>
              <div class="rekening-num">${s.bank2Num}</div>
              <small class="muted-sm">a.n. ${s.bank2Holder || "-"}</small>
            </div>`
          : ""
      }
    </div>
  `;
}

document.getElementById("admin-edit-sedekah-btn").addEventListener("click", () => {
  if (state.currentUser?.role !== "admin") return;
  const s = state.sedekah;
  tempSedekahQr = s.qrImage || "";
  document.getElementById("sedekah-title").value = s.title || "";
  document.getElementById("bank1-name").value = s.bank1Name || "";
  document.getElementById("bank1-num").value = s.bank1Num || "";
  document.getElementById("bank1-holder").value = s.bank1Holder || "";
  document.getElementById("bank2-name").value = s.bank2Name || "";
  document.getElementById("bank2-num").value = s.bank2Num || "";
  document.getElementById("bank2-holder").value = s.bank2Holder || "";

  if (tempSedekahQr) {
    document.getElementById("sedekah-qr-preview").src = tempSedekahQr;
    document.getElementById("sedekah-qr-preview-box").classList.remove("hidden");
  } else {
    document.getElementById("sedekah-qr-preview-box").classList.add("hidden");
  }
  document.getElementById("sedekah-modal").classList.remove("hidden");
});

document.getElementById("close-sedekah-modal").addEventListener("click", () => {
  document.getElementById("sedekah-modal").classList.add("hidden");
});

document.getElementById("sedekah-qr-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempSedekahQr = await compressImageFile(file, 650, 0.85);
  document.getElementById("sedekah-qr-preview").src = tempSedekahQr;
  document.getElementById("sedekah-qr-preview-box").classList.remove("hidden");
});

document.getElementById("sedekah-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.currentUser?.role !== "admin") return;

  state.sedekah = {
    title: document.getElementById("sedekah-title").value.trim(),
    qrImage: tempSedekahQr,
    bank1Name: document.getElementById("bank1-name").value.trim(),
    bank1Num: document.getElementById("bank1-num").value.trim(),
    bank1Holder: document.getElementById("bank1-holder").value.trim(),
    bank2Name: document.getElementById("bank2-name").value.trim(),
    bank2Num: document.getElementById("bank2-num").value.trim(),
    bank2Holder: document.getElementById("bank2-holder").value.trim()
  };

  saveLocalState();
  document.getElementById("sedekah-modal").classList.add("hidden");
  renderSedekah();
  alert("Data QR & rekening bank sedekah berhasil disimpan!");
});

// =========================================================================
// DASHBOARD ADMIN (BUAT AKUN MEMBER, LABEL DIVISI, PERSETUJUAN UNLOCK)
// =========================================================================
function renderAdminDashboard() {
  const dash = document.getElementById("admin-dashboard");
  const isAdmin = state.currentUser?.role === "admin";
  dash.classList.toggle("hidden", !isAdmin);
  if (!isAdmin) return;

  // Render permintaan konfirmasi buka kunci akun
  const reqContainer = document.getElementById("unlock-requests-list");
  if (state.unlockRequests.length === 0) {
    reqContainer.innerHTML = `<p class="muted-sm">Belum ada permintaan buka kunci akun.</p>`;
  } else {
    reqContainer.innerHTML = state.unlockRequests
      .map(
        (r) => `
        <div class="req-item">
          <strong>${r.name}</strong> (${r.email})
          <div class="muted-sm">Waktu: ${r.requestedAt} • Status: ${r.status}</div>
          ${
            r.status === "pending"
              ? `<button class="btn-sm btn-approve mt-1" onclick="approveUnlockRequest('${r.id}', '${r.email}')">
                  Setujui Reset Sandi (Tanpa Sandi Lama)
                </button>`
              : `<span class="status-pill status-approved mt-1">Disetujui</span>`
          }
        </div>
      `
      )
      .join("");
  }

  // Render daftar akun terdaftar & edit divisi
  const usersWrap = document.getElementById("registered-users-list");
  usersWrap.innerHTML = state.users
    .map(
      (u) => `
      <div class="user-row-card">
        <strong>${u.name}</strong> <span class="role-badge">${u.role}</span>
        <div class="muted-sm">${u.email}</div>
        <div class="mt-1">Divisi: <strong>${u.divisi}</strong></div>
        <div class="muted-sm">Status: ${u.locked ? "Terkunci (>4x gagal)" : "Aktif"}</div>
        <button class="btn-sm btn-outline-gold mt-1" onclick="adminChangeDivision('${u.id}')">Ubah Label Divisi</button>
      </div>
    `
    )
    .join("");
}

document.getElementById("create-member-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.currentUser?.role !== "admin") return;

  const name = document.getElementById("new-member-name").value.trim();
  const email = document.getElementById("new-member-email").value.trim().toLowerCase();
  const rawPass = document.getElementById("new-member-pass").value;
  const divisi = document.getElementById("new-member-divisi").value.trim();
  const ig = document.getElementById("new-member-ig").value.trim();
  const bio = document.getElementById("new-member-bio").value.trim();

  if (state.users.some((u) => u.email.toLowerCase() === email)) {
    alert("Email sudah terdaftar!");
    return;
  }

  const newUser = {
    id: "usr-" + Date.now(),
    name,
    email,
    password: btoa(rawPass),
    role: "member",
    divisi,
    ig: ig || "https://instagram.com",
    bio: bio || `Anggota Asy-Syura (${divisi})`,
    avatar: defaultAvatar(name),
    failedAttempts: 0,
    locked: false,
    unlockRequested: false,
    allowDirectReset: false
  };

  state.users.push(newUser);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "users", newUser.id), newUser);

  e.target.reset();
  renderAll();
  alert(`Akun member ${name} (${divisi}) berhasil dibuat!`);
});

window.approveUnlockRequest = async (reqId, email) => {
  if (state.currentUser?.role !== "admin") return;
  const reqObj = state.unlockRequests.find((r) => r.id === reqId);
  if (reqObj) reqObj.status = "approved";

  const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (user) {
    user.allowDirectReset = true;
    user.unlockRequested = false;
    await persistUser(user);
  }

  saveLocalState();
  if (isCloud && db) await updateDoc(doc(db, "unlockRequests", reqId), { status: "approved" });
  renderAdminDashboard();
  alert(`Permintaan untuk ${email} disetujui. Pengguna kini dapat mengatur kata sandi baru tanpa memasukkan sandi lama.`);
};

window.adminChangeDivision = async (userId) => {
  if (state.currentUser?.role !== "admin") return;
  const user = state.users.find((u) => u.id === userId);
  if (!user) return;
  const nextDivisi = prompt(`Masukkan label divisi baru untuk ${user.name}:`, user.divisi);
  if (!nextDivisi || !nextDivisi.trim()) return;
  user.divisi = nextDivisi.trim();
  await persistUser(user);
  renderAll();
};

// =========================================================================
// LIGHTBOX & MENU MOBILE
// =========================================================================
window.openLightboxImg = (src, caption = "") => {
  document.getElementById("lightbox-img").src = src;
  document.getElementById("lightbox-caption").textContent = caption;
  document.getElementById("lightbox").classList.remove("hidden");
};

document.getElementById("close-lightbox").addEventListener("click", () => {
  document.getElementById("lightbox").classList.add("hidden");
});

document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("nav-links").classList.toggle("open");
});

loadAllData();
