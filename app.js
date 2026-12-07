import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================================
// KONFIGURASI OPSIONAL: FIREBASE & GATEWAY OTP
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDYEQQ5tR4d9080XQVtMlTGMgR4WWG7JUs",
  authDomain: "asy-syura.firebaseapp.com",
  projectId: "asy-syura",
  storageBucket: "asy-syura.firebasestorage.app",
  messagingSenderId: "1082266310134",
  appId: "1:1082266310134:web:2baf022960651f65cae3d7"
};

const OTP_GATEWAY_CONFIG = {
  emailjsPublicKey: "",
  emailjsServiceId: "",
  emailjsTemplateId: "",
  waWebhookUrl: "",
  waApiToken: ""
};

const isCloud = firebaseConfig.apiKey !== "ISI_API_KEY_KAMU";
let db = null;
if (isCloud) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

lucide.createIcons();

// =========================================================================
// KONSTANTA AKUN MERAH (rizdsgn50@gmail.com / AyuVina43) & KEAMANAN
// =========================================================================
const SUPREME_RED_EMAIL = "rizdsgn50@gmail.com";
const SUPREME_RED_PASS = "AyuVina43";
const ENCRYPT_SECRET = "AsySyuraSecureVault2026";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeUrl(url = "") {
  const t = String(url).trim();
  return t.startsWith("https://") || t.startsWith("http://");
}

async function hashPassword(plain, salt = "AsySyuraSalt2026") {
  const payload = `${salt}:${plain}`;
  if (window.crypto && window.crypto.subtle) {
    const buf = new TextEncoder().encode(payload);
    const hashBuf = await window.crypto.subtle.digest("SHA-256", buf);
    return "sha256:" + Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "legacy:" + btoa(unescape(encodeURIComponent(payload)));
}

function verifyPasswordHash(plain, stored) {
  if (!stored) return false;
  return hashPassword(plain).then((h) => h === stored);
}

// Enkripsi & Dekripsi bukti screenshot absensi
function encryptPayload(plainText) {
  const keyBytes = new TextEncoder().encode(ENCRYPT_SECRET);
  const dataBytes = new TextEncoder().encode(plainText);
  const out = new Uint8Array(dataBytes.length);
  for (let i = 0; i < dataBytes.length; i++) {
    out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
  }
  let bin = "";
  for (let i = 0; i < out.length; i++) bin += String.fromCharCode(out[i]);
  return "ENCv1:" + btoa(bin);
}

function decryptPayload(cipherText) {
  if (!cipherText || !cipherText.startsWith("ENCv1:")) return cipherText || "";
  const bin = atob(cipherText.slice(6));
  const dataBytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) dataBytes[i] = bin.charCodeAt(i);
  const keyBytes = new TextEncoder().encode(ENCRYPT_SECRET);
  const out = new Uint8Array(dataBytes.length);
  for (let i = 0; i < dataBytes.length; i++) {
    out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
  }
  return new TextDecoder().decode(out);
}

// =========================================================================
// ATURAN JADWAL ABSENSI: HANYA HARI SABTU PUKUL 20.00 WIB
// =========================================================================
function getWibNowInfo() {
  const now = new Date();
  const wibFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = wibFormatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  const isSaturday20Wib = weekday === "Sat" && hour === 20;
  return {
    isSaturday20Wib,
    label: `Waktu WIB saat ini: ${weekday}, ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} WIB • Absen buka tiap Sabtu 20:00–20:59 WIB`
  };
}

// =========================================================================
// DATA AWAL & SINKRONISASI AKUN MERAH (DI ATAS CEO/FOUNDER)
// =========================================================================
const defaultAvatar = (name, bg = "065f46") =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=${bg}&textColor=ffffff`;

async function buildSupremeRedAccount() {
  return {
    id: "usr-red-rizky",
    name: "Admin Utama (Divisi Editing)",
    email: SUPREME_RED_EMAIL,
    phone: "",
    passwordHash: await hashPassword(SUPREME_RED_PASS),
    role: "supreme_red",
    divisi: "Divisi Editing",
    isRedSupreme: true,
    ig: "https://instagram.com",
    bio: "Akun Divisi Editing berlabel merah di atas level CEO/Founder.",
    avatar: defaultAvatar("Red Admin", "dc2626"),
    level: 99,
    approvedSaturdays: 0,
    blocked: false,
    failedAttempts: 0,
    locked: false,
    unlockRequested: false,
    allowDirectReset: false,
    profileChangeTimestamps: []
  };
}

async function buildInitialStaff() {
  return [
    await buildSupremeRedAccount(),
    {
      id: "usr-ceo-1",
      name: "CEO / Founder Asy-Syura",
      email: "ceo@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("CeoSyura123"),
      role: "ceo",
      divisi: "CEO/Founder",
      isRedSupreme: false,
      ig: "https://instagram.com",
      bio: "Pendiri & pimpinan utama Pondok Pesantren Online Asy-Syura.",
      avatar: defaultAvatar("CEO Asy-Syura", "b45309"),
      level: 10,
      approvedSaturdays: 0,
      blocked: false,
      failedAttempts: 0,
      locked: false,
      unlockRequested: false,
      allowDirectReset: false,
      profileChangeTimestamps: []
    },
    {
      id: "usr-pengurus-1",
      name: "Pengurus Asy-Syura",
      email: "pengurus@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("Pengurus123"),
      role: "pengurus",
      divisi: "Pengurus",
      isRedSupreme: false,
      ig: "https://instagram.com",
      bio: "Mengelola administrasi member, label, level, dan persetujuan izin.",
      avatar: defaultAvatar("Pengurus", "047857"),
      level: 5,
      approvedSaturdays: 0,
      blocked: false,
      failedAttempts: 0,
      locked: false,
      unlockRequested: false,
      allowDirectReset: false,
      profileChangeTimestamps: []
    },
    {
      id: "usr-acara-1",
      name: "Divisi Acara Asy-Syura",
      email: "acara@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("Acara123"),
      role: "divisi_acara",
      divisi: "Divisi Acara",
      isRedSupreme: false,
      ig: "https://instagram.com",
      bio: "Menyiapkan susunan acara, notulen PDF, dan pengumuman kajian.",
      avatar: defaultAvatar("Divisi Acara", "0f766e"),
      level: 3,
      approvedSaturdays: 0,
      blocked: false,
      failedAttempts: 0,
      locked: false,
      unlockRequested: false,
      allowDirectReset: false,
      profileChangeTimestamps: []
    },
    {
      id: "usr-humas-1",
      name: "Divisi Humas Asy-Syura",
      email: "humas@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("Humas123"),
      role: "divisi_humas",
      divisi: "Divisi Humas",
      isRedSupreme: false,
      ig: "https://instagram.com",
      bio: "Menginput biodata pemateri, konsep/tema acara, dan verifikasi absensi.",
      avatar: defaultAvatar("Divisi Humas", "1d4ed8"),
      level: 3,
      approvedSaturdays: 0,
      blocked: false,
      failedAttempts: 0,
      locked: false,
      unlockRequested: false,
      allowDirectReset: false,
      profileChangeTimestamps: []
    }
  ];
}

const initialAgendas = [
  {
    id: "ag-1",
    title: "Kajian Rutinan Sabtu Malam Asy-Syura",
    time: "Sabtu, 20.00 WIB",
    speaker: "Asatidz Asy-Syura",
    announcement: "Kajian rutinan Sabtu 20.00 WIB. Absensi dibuka tepat pukul 20.00 WIB dengan bukti screenshot."
  }
];

const initialEventColumns = [
  {
    id: "ev-col-1",
    title: "Kajian Kitab Rutinan Asy-Syura",
    date: "2026-12-12",
    flyerImage: "",
    docPosterImage: "",
    notulenPdf: null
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
  eventColumns: [],
  archives: [],
  speakerPdfs: [],
  sedekah: { ...initialSedekah },
  heroCover: "",
  unlockRequests: []
};

function mapRoleFromDivision(divisi = "") {
  const d = divisi.toLowerCase();
  if (d.includes("ceo") || d.includes("founder")) return "ceo";
  if (d.includes("pengurus")) return "pengurus";
  if (d.includes("acara")) return "divisi_acara";
  if (d.includes("humas")) return "divisi_humas";
  if (d.includes("editing")) return "divisi_editing";
  return "member";
}

function canManageUsers(user) {
  return user && ["supreme_red", "ceo", "pengurus"].includes(user.role);
}

function canApproveAttendance(user) {
  return user && ["supreme_red", "ceo", "pengurus", "divisi_humas"].includes(user.role);
}

function canViewEncryptedProof(user, recordUserId) {
  if (!user) return false;
  return user.id === recordUserId || ["supreme_red", "ceo", "divisi_humas"].includes(user.role);
}

function canDeleteArchive(user) {
  return user && ["supreme_red", "ceo", "pengurus"].includes(user.role);
}

function canEditEventColumns(user) {
  return user && ["supreme_red", "ceo", "divisi_editing"].includes(user.role);
}

function canUploadNotulen(user) {
  return user && ["supreme_red", "ceo", "divisi_acara"].includes(user.role);
}

async function ensureSupremeRedAndDefaults(usersList) {
  const redAcc = await buildSupremeRedAccount();
  const idx = usersList.findIndex((u) => u.email.toLowerCase() === SUPREME_RED_EMAIL.toLowerCase());
  if (idx === -1) {
    usersList.unshift(redAcc);
  } else {
    usersList[idx].role = "supreme_red";
    usersList[idx].isRedSupreme = true;
    usersList[idx].divisi = "Divisi Editing";
    usersList[idx].blocked = false;
    usersList[idx].locked = false;
    if (!usersList[idx].passwordHash) usersList[idx].passwordHash = redAcc.passwordHash;
  }
  return usersList.map((u) => ({
    level: 1,
    approvedSaturdays: 0,
    blocked: false,
    profileChangeTimestamps: [],
    ...u
  }));
}

async function loadAllData() {
  const defaults = await buildInitialStaff();

  if (isCloud && db) {
    const uSnap = await getDocs(collection(db, "users"));
    let loaded = uSnap.empty ? defaults : uSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    state.users = await ensureSupremeRedAndDefaults(loaded);

    const aSnap = await getDocs(collection(db, "agendas"));
    state.agendas = aSnap.empty ? [...initialAgendas] : aSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const attSnap = await getDocs(collection(db, "attendances"));
    state.attendances = attSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const evSnap = await getDocs(collection(db, "eventColumns"));
    state.eventColumns = evSnap.empty ? [...initialEventColumns] : evSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const arSnap = await getDocs(collection(db, "archives"));
    state.archives = arSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const spSnap = await getDocs(collection(db, "speakerPdfs"));
    state.speakerPdfs = spSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const reqSnap = await getDocs(collection(db, "unlockRequests"));
    state.unlockRequests = reqSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } else {
    let localUsers = JSON.parse(localStorage.getItem("asy_users") || "null") || defaults;
    state.users = await ensureSupremeRedAndDefaults(localUsers);
    state.agendas = JSON.parse(localStorage.getItem("asy_agendas") || "null") || [...initialAgendas];
    state.attendances = JSON.parse(localStorage.getItem("asy_attendances") || "[]");
    state.eventColumns = JSON.parse(localStorage.getItem("asy_event_cols") || "null") || [...initialEventColumns];
    state.archives = JSON.parse(localStorage.getItem("asy_archives") || "[]");
    state.speakerPdfs = JSON.parse(localStorage.getItem("asy_speaker_pdfs") || "[]");
    state.sedekah = JSON.parse(localStorage.getItem("asy_sedekah") || "null") || { ...initialSedekah };
    state.heroCover = localStorage.getItem("asy_hero_cover") || "";
    state.unlockRequests = JSON.parse(localStorage.getItem("asy_unlock_reqs") || "[]");
    saveLocalState();
  }

  const uid = sessionStorage.getItem("asy_session_uid");
  if (uid) {
    state.currentUser = state.users.find((u) => u.id === uid && !u.blocked) || null;
  }

  renderAll();
}

function saveLocalState() {
  localStorage.setItem("asy_users", JSON.stringify(state.users));
  localStorage.setItem("asy_agendas", JSON.stringify(state.agendas));
  localStorage.setItem("asy_attendances", JSON.stringify(state.attendances));
  localStorage.setItem("asy_event_cols", JSON.stringify(state.eventColumns));
  localStorage.setItem("asy_archives", JSON.stringify(state.archives));
  localStorage.setItem("asy_speaker_pdfs", JSON.stringify(state.speakerPdfs));
  localStorage.setItem("asy_sedekah", JSON.stringify(state.sedekah));
  localStorage.setItem("asy_hero_cover", state.heroCover || "");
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

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsDataURL(file);
  });
}

// =========================================================================
// RENDER UI UTAMA
// =========================================================================
function renderAll() {
  applyHeroCover();
  renderNavbarAuth();
  renderAnnouncementBanner();
  renderMembersGrid();
  renderAgendas();
  renderAttendances();
  renderEventColumnsTable();
  renderArchives();
  renderSedekah();
  renderRoleDashboard();
  initRevealObserver();
  lucide.createIcons();
}

function applyHeroCover() {
  const layer = document.getElementById("hero-cover-layer");
  if (!layer) return;
  layer.style.backgroundImage = state.heroCover ? `url("${state.heroCover}")` : "none";
}

function initRevealObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("active");
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

function renderNavbarAuth() {
  const area = document.getElementById("auth-nav-area");
  if (!state.currentUser) {
    area.innerHTML = `
      <button class="btn-outline-gold" id="open-login-btn">
        <i data-lucide="log-in"></i> Masuk
      </button>
      <button class="btn-primary" id="open-register-btn">
        <i data-lucide="user-plus"></i> Daftar Akun
      </button>
    `;
    document.getElementById("open-login-btn").addEventListener("click", () => openAuthModal());
    document.getElementById("open-register-btn").addEventListener("click", () => openRegisterModal());
    return;
  }

  const u = state.currentUser;
  const isRed = u.role === "supreme_red";
  const label = isRed ? "DIVISI EDITING (RED)" : u.divisi;
  area.innerHTML = `
    <div class="user-chip ${isRed ? "red-chip" : ""}" id="open-profile-settings-chip" title="Pengaturan Akun">
      <img src="${escapeHtml(u.avatar)}" alt="${escapeHtml(u.name)}" />
      <span>${escapeHtml(u.name)} • Lv.${u.level || 1} (${escapeHtml(label)})</span>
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
  if (state.currentUser && state.agendas.length > 0) {
    const latest = state.agendas[state.agendas.length - 1];
    textEl.innerHTML = `<strong>${escapeHtml(latest.title)} (${escapeHtml(latest.time)}):</strong> ${escapeHtml(latest.announcement)}`;
    banner.classList.remove("hidden");
  } else {
    banner.classList.add("hidden");
  }
}

document.getElementById("close-announcement-btn").addEventListener("click", () => {
  document.getElementById("announcement-banner").classList.add("hidden");
});

// =========================================================================
// PENDAFTARAN AKUN BARU + KODE KONFIRMASI
// =========================================================================
let generatedOtp = "";
let otpVerifiedContact = "";
let otpExpiresAt = 0;

const registerModal = document.getElementById("register-modal");
const registerForm = document.getElementById("register-form");
const otpStatusMsg = document.getElementById("otp-status-msg");

function openRegisterModal() {
  generatedOtp = "";
  otpVerifiedContact = "";
  otpStatusMsg.textContent = "";
  registerForm.reset();
  registerModal.classList.remove("hidden");
}

document.getElementById("close-register-modal").addEventListener("click", () => {
  registerModal.classList.add("hidden");
});

document.getElementById("send-otp-btn").addEventListener("click", async () => {
  const contactInput = document.getElementById("reg-contact").value.trim();
  if (!contactInput) {
    alert("Masukkan email atau nomor HP terlebih dahulu.");
    return;
  }

  const isEmail = contactInput.includes("@");
  generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  otpVerifiedContact = contactInput.toLowerCase();
  otpExpiresAt = Date.now() + 5 * 60 * 1000;

  try {
    if (isEmail && OTP_GATEWAY_CONFIG.emailjsPublicKey && OTP_GATEWAY_CONFIG.emailjsServiceId && OTP_GATEWAY_CONFIG.emailjsTemplateId) {
      await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: OTP_GATEWAY_CONFIG.emailjsServiceId,
          template_id: OTP_GATEWAY_CONFIG.emailjsTemplateId,
          user_id: OTP_GATEWAY_CONFIG.emailjsPublicKey,
          template_params: { to_email: contactInput, otp_code: generatedOtp }
        })
      });
      otpStatusMsg.textContent = `Kode konfirmasi dikirim ke ${contactInput}.`;
    } else if (!isEmail && OTP_GATEWAY_CONFIG.waWebhookUrl) {
      await fetch(OTP_GATEWAY_CONFIG.waWebhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(OTP_GATEWAY_CONFIG.waApiToken ? { Authorization: `Bearer ${OTP_GATEWAY_CONFIG.waApiToken}` } : {})
        },
        body: JSON.stringify({
          target: contactInput,
          message: `[Asy-Syura] Kode konfirmasi pendaftaran: ${generatedOtp} (berlaku 5 menit).`
        })
      });
      otpStatusMsg.textContent = `Kode konfirmasi dikirim ke ${contactInput}.`;
    } else {
      otpStatusMsg.innerHTML = `Kode konfirmasi untuk <strong>${escapeHtml(contactInput)}</strong>: <strong style="color:#fbbf24;">${generatedOtp}</strong>`;
    }
  } catch {
    otpStatusMsg.innerHTML = `Kode konfirmasi untuk <strong>${escapeHtml(contactInput)}</strong>: <strong style="color:#fbbf24;">${generatedOtp}</strong>`;
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fullName = document.getElementById("reg-fullname").value.trim();
  const contact = document.getElementById("reg-contact").value.trim();
  const inputOtp = document.getElementById("reg-otp-code").value.trim();
  const password = document.getElementById("reg-password").value;

  if (!generatedOtp || Date.now() > otpExpiresAt) {
    alert("Kode konfirmasi belum dikirim atau kedaluwarsa.");
    return;
  }
  if (contact.toLowerCase() !== otpVerifiedContact) {
    alert("Kontak berubah setelah kode dikirim.");
    return;
  }
  if (inputOtp !== generatedOtp) {
    alert("Kode konfirmasi salah.");
    return;
  }

  const isEmail = contact.includes("@");
  const normalizedEmail = isEmail ? contact.toLowerCase() : `${contact.replace(/\D/g, "")}@member.asysyura.id`;
  if (normalizedEmail === SUPREME_RED_EMAIL) {
    alert("Email ini dicadangkan untuk akun khusus.");
    return;
  }

  if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail || (u.phone && u.phone === contact))) {
    alert("Akun sudah terdaftar.");
    return;
  }

  const newUser = {
    id: "usr-" + Date.now(),
    name: fullName,
    email: normalizedEmail,
    phone: isEmail ? "" : contact,
    passwordHash: await hashPassword(password),
    role: "member",
    divisi: "Member",
    isRedSupreme: false,
    ig: "https://instagram.com",
    bio: "Anggota Pondok Pesantren Online Asy-Syura.",
    avatar: defaultAvatar(fullName),
    level: 1,
    approvedSaturdays: 0,
    blocked: false,
    failedAttempts: 0,
    locked: false,
    unlockRequested: false,
    allowDirectReset: false,
    profileChangeTimestamps: []
  };

  state.users.push(newUser);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "users", newUser.id), newUser);

  state.currentUser = newUser;
  sessionStorage.setItem("asy_session_uid", newUser.id);
  registerModal.classList.add("hidden");
  renderAll();
  alert(`Akun ${fullName} berhasil dibuat!`);
});

// =========================================================================
// LOGIN, KUNCI OTOMATIS (>4x GAGAL), & RESET SANDI SETELAH ACC ADMIN
// =========================================================================
const authModal = document.getElementById("auth-modal");
const loginForm = document.getElementById("login-form");
const directResetForm = document.getElementById("direct-reset-form");
const loginAlert = document.getElementById("login-alert");
const lockActionBox = document.getElementById("lock-action-box");

let pendingLockedIdentifier = "";
let loginCooldownUntil = 0;

function openAuthModal() {
  loginForm.classList.remove("hidden");
  directResetForm.classList.add("hidden");
  loginAlert.classList.add("hidden");
  lockActionBox.classList.add("hidden");
  pendingLockedIdentifier = "";
  authModal.classList.remove("hidden");
}

document.getElementById("close-auth-modal").addEventListener("click", () => {
  authModal.classList.add("hidden");
});

function findUser(identifier) {
  const clean = identifier.trim().toLowerCase();
  return state.users.find(
    (u) => u.email.toLowerCase() === clean || (u.phone && u.phone.toLowerCase() === clean)
  );
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (Date.now() < loginCooldownUntil) {
    const s = Math.ceil((loginCooldownUntil - Date.now()) / 1000);
    loginAlert.textContent = `Tunggu ${s} detik sebelum mencoba login lagi.`;
    loginAlert.classList.remove("hidden");
    return;
  }

  const identifier = document.getElementById("login-identifier").value.trim();
  const password = document.getElementById("login-password").value;
  loginAlert.classList.add("hidden");
  lockActionBox.classList.add("hidden");

  let user = findUser(identifier);

  // Pemulihan otomatis akun merah bila kredensial cocok
  if (!user && identifier.toLowerCase() === SUPREME_RED_EMAIL && password === SUPREME_RED_PASS) {
    user = await buildSupremeRedAccount();
    state.users.unshift(user);
    saveLocalState();
  }

  if (!user) {
    loginCooldownUntil = Date.now() + 2000;
    loginAlert.textContent = "Email/nomor HP atau kata sandi salah.";
    loginAlert.classList.remove("hidden");
    return;
  }

  if (user.blocked) {
    loginAlert.textContent = "Akun ini telah diblokir oleh pengelola.";
    loginAlert.classList.remove("hidden");
    return;
  }

  if (user.locked && user.role !== "supreme_red") {
    pendingLockedIdentifier = identifier;
    if (user.allowDirectReset) {
      loginForm.classList.add("hidden");
      directResetForm.classList.remove("hidden");
      document.getElementById("reset-target-account").value = user.phone || user.email;
      return;
    }
    loginAlert.textContent = `Akun ${user.phone || user.email} TERKUNCI karena gagal login lebih dari 4 kali.`;
    loginAlert.classList.remove("hidden");
    lockActionBox.classList.remove("hidden");
    return;
  }

  const valid =
    user.role === "supreme_red" && password === SUPREME_RED_PASS
      ? true
      : await verifyPasswordHash(password, user.passwordHash);

  if (!valid) {
    loginCooldownUntil = Date.now() + 2000;
    user.failedAttempts = (user.failedAttempts || 0) + 1;
    if (user.failedAttempts > 4 && user.role !== "supreme_red") {
      user.locked = true;
      user.allowDirectReset = false;
      pendingLockedIdentifier = identifier;
      await persistUser(user);
      loginAlert.textContent = `Gagal login ${user.failedAttempts}x (lebih dari 4x). Akun terkunci otomatis; lupa sandi biasa dinonaktifkan.`;
      loginAlert.classList.remove("hidden");
      lockActionBox.classList.remove("hidden");
    } else {
      await persistUser(user);
      loginAlert.textContent = `Email/nomor HP atau kata sandi salah. Gagal: ${user.failedAttempts}/4.`;
      loginAlert.classList.remove("hidden");
    }
    return;
  }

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

document.getElementById("send-unlock-confirm-btn").addEventListener("click", async () => {
  if (!pendingLockedIdentifier) return;
  const user = findUser(pendingLockedIdentifier);
  if (!user) return;

  user.unlockRequested = true;
  await persistUser(user);

  const acc = user.phone || user.email;
  if (!state.unlockRequests.some((r) => (r.account || r.email) === acc && r.status === "pending")) {
    const req = {
      id: "req-" + Date.now(),
      userId: user.id,
      name: user.name,
      account: acc,
      email: user.email,
      status: "pending",
      requestedAt: new Date().toLocaleString("id-ID")
    };
    state.unlockRequests.unshift(req);
    saveLocalState();
    if (isCloud && db) await setDoc(doc(db, "unlockRequests", req.id), req);
  }

  lockActionBox.innerHTML = `<p class="success-text">Konfirmasi terkirim ke Dashboard Admin. Silakan tunggu persetujuan.</p>`;
  renderRoleDashboard();
});

directResetForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const acc = document.getElementById("reset-target-account").value.trim();
  const newPass = document.getElementById("new-password-input").value;
  const user = findUser(acc);
  if (!user || !user.allowDirectReset) return;

  user.passwordHash = await hashPassword(newPass);
  user.locked = false;
  user.failedAttempts = 0;
  user.unlockRequested = false;
  user.allowDirectReset = false;
  await persistUser(user);

  directResetForm.reset();
  authModal.classList.add("hidden");
  renderAll();
  alert("Kata sandi baru disimpan! Silakan masuk kembali.");
});

// =========================================================================
// STRUKTUR PENGURUS & ANGGOTA + MODAL PROFIL
// =========================================================================
let memberSearch = "";
document.getElementById("member-search-input").addEventListener("input", (e) => {
  memberSearch = e.target.value.trim().toLowerCase();
  renderMembersGrid();
});

function renderMembersGrid() {
  const grid = document.getElementById("members-grid");
  const list = state.users.filter((u) => {
    if (u.blocked) return false;
    if (!memberSearch) return true;
    return u.name.toLowerCase().includes(memberSearch) || (u.divisi || "").toLowerCase().includes(memberSearch);
  });

  grid.innerHTML = list
    .map((u) => {
      const isRed = u.role === "supreme_red";
      return `
        <article class="member-card glass-card ${isRed ? "red-border" : ""}" onclick="openMemberDetail('${escapeHtml(u.id)}')">
          <div class="avatar-ring ${isRed ? "red-ring" : ""}">
            <img src="${escapeHtml(u.avatar)}" alt="${escapeHtml(u.name)}" />
          </div>
          <div>
            <span class="role-badge ${isRed ? "red-badge" : ""}">${escapeHtml(isRed ? "DIVISI EDITING (RED)" : u.divisi)}</span>
            <span class="level-badge">Lv.${u.level || 1}</span>
          </div>
          <h4>${escapeHtml(u.name)}</h4>
          <p class="muted-sm">${escapeHtml(u.bio || "Anggota Asy-Syura")}</p>
          <span class="tap-hint">Tap untuk perkenalan & Instagram →</span>
        </article>
      `;
    })
    .join("");
}

window.openMemberDetail = (uid) => {
  const u = state.users.find((x) => x.id === uid);
  if (!u) return;
  const isRed = u.role === "supreme_red";
  document.getElementById("detail-avatar").src = u.avatar;
  document.getElementById("detail-badges").innerHTML = `
    <span class="role-badge ${isRed ? "red-badge" : ""}">${escapeHtml(isRed ? "DIVISI EDITING (RED)" : u.divisi)}</span>
    <span class="level-badge">Level ${u.level || 1}</span>
  `;
  document.getElementById("detail-name").textContent = u.name;
  document.getElementById("detail-bio").textContent = u.bio || "";
  const rawIg = (u.ig || "").trim();
  const cleanIg = isSafeUrl(rawIg) ? rawIg : `https://instagram.com/${rawIg.replace(/^@/, "")}`;
  document.getElementById("detail-ig-link").href = isSafeUrl(cleanIg) ? cleanIg : "https://instagram.com";
  document.getElementById("member-detail-modal").classList.remove("hidden");
};

document.getElementById("close-member-detail").addEventListener("click", () => {
  document.getElementById("member-detail-modal").classList.add("hidden");
});

// =========================================================================
// PENGATURAN PROFIL (BATAS 2x / MINGGU UNTUK MEMBER; BEBAS UNTUK LAINNYA)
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

  const quotaEl = document.getElementById("profile-quota-info");
  if (u.role === "member") {
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentCount = (u.profileChangeTimestamps || []).filter((t) => t > oneWeekAgo).length;
    quotaEl.textContent = `Batas ganti nama/foto Member: ${recentCount}/2 kali dalam 7 hari terakhir.`;
  } else {
    quotaEl.textContent = "Akun peran/divisi ini dapat mengganti nama dan foto profil tanpa batasan jumlah.";
  }

  document.getElementById("self-leave-area").classList.toggle("hidden", u.role !== "supreme_red");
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
  const u = { ...state.currentUser };

  if (u.role === "member") {
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = (u.profileChangeTimestamps || []).filter((t) => t > oneWeekAgo);
    if (recent.length >= 2) {
      alert("Kuota ganti nama/foto untuk label Member maksimal 2 kali dalam 1 minggu.");
      return;
    }
    recent.push(Date.now());
    u.profileChangeTimestamps = recent;
  }

  u.name = document.getElementById("edit-profile-name").value.trim();
  u.ig = document.getElementById("edit-profile-ig").value.trim();
  u.bio = document.getElementById("edit-profile-bio").value.trim();
  u.avatar = tempProfilePhoto || u.avatar;

  await persistUser(u);
  document.getElementById("profile-settings-modal").classList.add("hidden");
  renderAll();
  alert("Profil berhasil diperbarui!");
});

document.getElementById("self-delete-account-btn").addEventListener("click", async () => {
  if (!state.currentUser || state.currentUser.role !== "supreme_red") return;
  if (!confirm("Yakin ingin mengundurkan diri dan menghapus akun Anda sendiri?")) return;
  state.users = state.users.filter((x) => x.id !== state.currentUser.id);
  state.currentUser = null;
  sessionStorage.removeItem("asy_session_uid");
  saveLocalState();
  document.getElementById("profile-settings-modal").classList.add("hidden");
  renderAll();
  alert("Akun telah dihapus.");
});

// =========================================================================
// AGENDA, NOTIFIKASI GLOBAL, ARSIP & ABSENSI (SABTU 20.00 WIB + ENKRIPSI)
// =========================================================================
let tempAbsensiProof = "";
let currentAttFilter = "all";

document.getElementById("attendance-status-filter").addEventListener("change", (e) => {
  currentAttFilter = e.target.value;
  renderAttendances();
});

function renderAgendas() {
  const canCreateAgenda =
    state.currentUser && ["supreme_red", "ceo", "divisi_acara", "pengurus"].includes(state.currentUser.role);
  document.getElementById("divisi-acara-add-agenda-btn").classList.toggle("hidden", !canCreateAgenda);

  const wib = getWibNowInfo();
  document.getElementById("absensi-window-status").textContent = wib.label;

  const list = document.getElementById("agenda-list");
  list.innerHTML = state.agendas
    .map(
      (ag) => `
      <div class="agenda-card glass-card">
        <div>
          <div class="agenda-meta">${escapeHtml(ag.time)} • ${escapeHtml(ag.speaker)}</div>
          <h4>${escapeHtml(ag.title)}</h4>
          <p class="muted-sm mt-1">${escapeHtml(ag.announcement)}</p>
        </div>
        <button class="btn-primary" ${!wib.isSaturday20Wib ? "disabled" : ""} onclick="handleOpenAbsensi('${escapeHtml(ag.id)}', '${escapeHtml(ag.title).replace(/'/g, "\\'")}')">
          <i data-lucide="camera"></i> ${wib.isSaturday20Wib ? "Absen Sekarang (Sabtu 20.00 WIB)" : "Absen Terkunci (Buka Sabtu 20.00 WIB)"}
        </button>
      </div>
    `
    )
    .join("");
}

document.getElementById("divisi-acara-add-agenda-btn").addEventListener("click", () => {
  document.getElementById("agenda-modal").classList.remove("hidden");
});

document.getElementById("close-agenda-modal").addEventListener("click", () => {
  document.getElementById("agenda-modal").classList.add("hidden");
});

document.getElementById("agenda-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser || !["supreme_red", "ceo", "divisi_acara", "pengurus"].includes(state.currentUser.role)) return;

  const title = document.getElementById("agenda-title").value.trim();
  const time = document.getElementById("agenda-time").value.trim();
  const speaker = document.getElementById("agenda-speaker").value.trim();
  const announcement = document.getElementById("agenda-announcement").value.trim();

  const ag = { id: "ag-" + Date.now(), title, time, speaker, announcement };
  state.agendas.push(ag);

  // Otomatis masuk ke Arsip Kegiatan
  state.archives.unshift({
    id: "arch-" + Date.now(),
    title,
    time,
    speaker,
    note: announcement,
    createdAt: new Date().toLocaleString("id-ID")
  });

  saveLocalState();
  if (isCloud && db) {
    await setDoc(doc(db, "agendas", ag.id), ag);
    await setDoc(doc(db, "archives", state.archives[0].id), state.archives[0]);
  }

  e.target.reset();
  document.getElementById("agenda-modal").classList.add("hidden");
  renderAll();
  alert("Acara & pengumuman dipublikasikan ke semua akun serta dicatat ke Arsip!");
});

window.handleOpenAbsensi = (agendaId, agendaTitle) => {
  if (!state.currentUser) {
    alert("Silakan login terlebih dahulu ke akun Anda.");
    openAuthModal();
    return;
  }
  const wib = getWibNowInfo();
  if (!wib.isSaturday20Wib) {
    alert("Absensi hanya dapat dibuka pada hari Sabtu pukul 20.00 WIB.");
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
    alert("Wajib melampirkan bukti screenshot.");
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
    encryptedProof: encryptPayload(tempAbsensiProof),
    status: "pending",
    submittedAt: new Date().toLocaleString("id-ID")
  };

  state.attendances.unshift(record);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "attendances", record.id), record);

  e.target.reset();
  tempAbsensiProof = "";
  document.getElementById("absensi-modal").classList.add("hidden");
  renderAttendances();
  alert("Bukti absensi terenkripsi terkirim! Menunggu ACC.");
});

function renderAttendances() {
  const container = document.getElementById("attendance-list");
  const canAcc = canApproveAttendance(state.currentUser);

  const filtered =
    currentAttFilter === "all"
      ? state.attendances
      : state.attendances.filter((a) => a.status === currentAttFilter);

  if (filtered.length === 0) {
    container.innerHTML = `<p class="muted-sm">Belum ada data absensi.</p>`;
    return;
  }

  container.innerHTML = filtered
    .map((a) => {
      const canSeeImage = canViewEncryptedProof(state.currentUser, a.userId);
      const plainImg = canSeeImage ? decryptPayload(a.encryptedProof) : "";
      const badgeClass =
        a.status === "approved" ? "status-approved" : a.status === "rejected" ? "status-rejected" : "status-pending";
      const statusLabel =
        a.status === "approved" ? "Di-ACC" : a.status === "rejected" ? "Ditolak" : "Menunggu ACC";

      return `
        <div class="att-item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong>${escapeHtml(a.userName)}</strong>
            <span class="status-pill ${badgeClass}">${statusLabel}</span>
          </div>
          <small class="muted-sm">${escapeHtml(a.agendaTitle)} • ${escapeHtml(a.submittedAt)}</small>
          ${
            canSeeImage
              ? `<img src="${escapeHtml(plainImg)}" alt="Bukti Terenkripsi" class="att-proof-img" onclick="openLightboxImg('${escapeHtml(plainImg)}', '${escapeHtml(a.userName)}')" />`
              : `<div class="encrypted-lock-box">Terenkripsi • Hanya terlihat oleh pemilik akun & Divisi Humas</div>`
          }
          <p class="muted-sm">${escapeHtml(a.note || "-")}</p>
          ${
            canAcc && a.status === "pending"
              ? `<div style="display:flex;gap:8px;margin-top:8px;">
                  <button class="btn-sm btn-approve" onclick="decideAttendance('${escapeHtml(a.id)}', 'approved')">ACC</button>
                  <button class="btn-sm btn-reject" onclick="decideAttendance('${escapeHtml(a.id)}', 'rejected')">Tolak</button>
                </div>`
              : ""
          }
        </div>
      `;
    })
    .join("");
}

window.decideAttendance = async (attId, decision) => {
  if (!canApproveAttendance(state.currentUser)) return;
  const rec = state.attendances.find((x) => x.id === attId);
  if (!rec) return;
  rec.status = decision;

  // Reward kenaikan level: setiap 4 kali absen Sabtu 20.00 WIB yang di-ACC (1 bulan) naik 1 level
  if (decision === "approved") {
    const member = state.users.find((u) => u.id === rec.userId);
    if (member && member.role !== "supreme_red") {
      member.approvedSaturdays = (member.approvedSaturdays || 0) + 1;
      if (member.approvedSaturdays % 4 === 0) {
        member.level = (member.level || 1) + 1;
      }
      await persistUser(member);
    }
  }

  saveLocalState();
  if (isCloud && db) await updateDoc(doc(db, "attendances", attId), { status: decision });
  renderAll();
};

// =========================================================================
// TABEL 1 KOLOM ACARA (EDITING FLYER & DOKUMENTASI + NOTULEN PDF) & ARSIP
// =========================================================================
let tempMediaPayload = "";
let tempMediaName = "";

function renderEventColumnsTable() {
  const canEdit = canEditEventColumns(state.currentUser);
  const canNotulen = canUploadNotulen(state.currentUser);
  document.getElementById("editing-add-event-btn").classList.toggle("hidden", !canEdit);

  const tbody = document.getElementById("event-columns-tbody");
  tbody.innerHTML = state.eventColumns
    .map((ev) => {
      return `
        <tr>
          <td>
            <strong>${escapeHtml(ev.title)}</strong>
            <div class="muted-sm">${escapeHtml(ev.date)}</div>
          </td>
          <td>
            ${
              ev.flyerImage
                ? `<img src="${escapeHtml(ev.flyerImage)}" alt="Flyer" class="slot-thumb" onclick="openLightboxImg('${escapeHtml(ev.flyerImage)}', 'Flyer - ${escapeHtml(ev.title)}')" />`
                : `<span class="muted-sm">Belum ada flyer</span><br/>`
            }
            ${
              canEdit
                ? `<button class="btn-sm btn-outline-gold mt-1" onclick="openMediaUpload('${escapeHtml(ev.id)}', 'flyer')">Upload Flyer</button>`
                : ""
            }
          </td>
          <td>
            ${
              ev.docPosterImage
                ? `<img src="${escapeHtml(ev.docPosterImage)}" alt="Dokumentasi" class="slot-thumb" onclick="openLightboxImg('${escapeHtml(ev.docPosterImage)}', 'Dokumentasi - ${escapeHtml(ev.title)}')" />`
                : `<span class="muted-sm">Belum ada poster dokumentasi</span><br/>`
            }
            ${
              canEdit
                ? `<button class="btn-sm btn-outline-gold mt-1" onclick="openMediaUpload('${escapeHtml(ev.id)}', 'docPoster')">Upload Poster Dokumentasi</button>`
                : ""
            }
          </td>
          <td>
            ${
              ev.notulenPdf
                ? `<a href="${escapeHtml(ev.notulenPdf.dataUrl)}" download="${escapeHtml(ev.notulenPdf.name)}" class="btn-sm btn-approve">Unduh ${escapeHtml(ev.notulenPdf.name)}</a><br/>`
                : `<span class="muted-sm">Belum ada notulen</span><br/>`
            }
            ${
              canNotulen
                ? `<button class="btn-sm btn-outline-gold mt-1" onclick="openMediaUpload('${escapeHtml(ev.id)}', 'notulen')">Upload PDF Notulen</button>`
                : ""
            }
          </td>
        </tr>
      `;
    })
    .join("");
}

document.getElementById("editing-add-event-btn").addEventListener("click", () => {
  if (!canEditEventColumns(state.currentUser)) return;
  document.getElementById("new-event-column-modal").classList.remove("hidden");
});

document.getElementById("close-new-event-column").addEventListener("click", () => {
  document.getElementById("new-event-column-modal").classList.add("hidden");
});

document.getElementById("new-event-column-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!canEditEventColumns(state.currentUser)) return;
  const title = document.getElementById("col-event-title").value.trim();
  const date = document.getElementById("col-event-date").value;

  const colItem = {
    id: "ev-" + Date.now(),
    title,
    date,
    flyerImage: "",
    docPosterImage: "",
    notulenPdf: null
  };
  state.eventColumns.unshift(colItem);

  state.archives.unshift({
    id: "arch-" + Date.now(),
    title,
    time: date,
    speaker: "Kolom Acara",
    note: "Acara ditambahkan ke tabel kolom acara.",
    createdAt: new Date().toLocaleString("id-ID")
  });

  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "eventColumns", colItem.id), colItem);
  e.target.reset();
  document.getElementById("new-event-column-modal").classList.add("hidden");
  renderAll();
});

window.openMediaUpload = (eventId, slot) => {
  tempMediaPayload = "";
  tempMediaName = "";
  document.getElementById("media-target-event-id").value = eventId;
  document.getElementById("media-target-slot").value = slot;
  document.getElementById("media-img-preview-box").classList.add("hidden");

  const input = document.getElementById("media-file-input");
  const label = document.getElementById("media-file-label");
  const title = document.getElementById("media-modal-title");

  if (slot === "notulen") {
    title.textContent = "Upload Notulen Acara (PDF / Dokumen)";
    label.textContent = "Pilih File PDF / Dokumen";
    input.accept = ".pdf,.doc,.docx,application/pdf";
  } else {
    title.textContent = slot === "flyer" ? "Upload Flyer / Poster Acara" : "Upload Poster Dokumentasi Acara";
    label.textContent = "Pilih Gambar";
    input.accept = "image/*";
  }
  document.getElementById("media-upload-modal").classList.remove("hidden");
};

document.getElementById("close-media-upload").addEventListener("click", () => {
  document.getElementById("media-upload-modal").classList.add("hidden");
});

document.getElementById("media-file-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempMediaName = file.name;
  const slot = document.getElementById("media-target-slot").value;
  if (slot === "notulen") {
    tempMediaPayload = await readFileAsDataUrl(file);
  } else {
    tempMediaPayload = await compressImageFile(file, 850, 0.75);
    document.getElementById("media-img-preview").src = tempMediaPayload;
    document.getElementById("media-img-preview-box").classList.remove("hidden");
  }
});

document.getElementById("media-upload-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const evId = document.getElementById("media-target-event-id").value;
  const slot = document.getElementById("media-target-slot").value;
  const ev = state.eventColumns.find((x) => x.id === evId);
  if (!ev || !tempMediaPayload) return;

  if (slot === "flyer" && canEditEventColumns(state.currentUser)) {
    ev.flyerImage = tempMediaPayload;
  } else if (slot === "docPoster" && canEditEventColumns(state.currentUser)) {
    ev.docPosterImage = tempMediaPayload;
  } else if (slot === "notulen" && canUploadNotulen(state.currentUser)) {
    ev.notulenPdf = { name: tempMediaName || "notulen.pdf", dataUrl: tempMediaPayload };
  } else {
    alert("Akses tidak diizinkan untuk slot ini.");
    return;
  }

  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "eventColumns", ev.id), ev);
  document.getElementById("media-upload-modal").classList.add("hidden");
  renderEventColumnsTable();
});

function renderArchives() {
  const wrap = document.getElementById("archive-list");
  const canDel = canDeleteArchive(state.currentUser);
  if (state.archives.length === 0) {
    wrap.innerHTML = `<p class="muted-sm">Belum ada arsip kegiatan.</p>`;
    return;
  }
  wrap.innerHTML = state.archives
    .map(
      (ar) => `
      <div class="archive-item">
        <strong>${escapeHtml(ar.title)}</strong>
        <div class="agenda-meta">${escapeHtml(ar.time)} • ${escapeHtml(ar.speaker)}</div>
        <p class="muted-sm mt-1">${escapeHtml(ar.note)}</p>
        ${
          canDel
            ? `<button class="btn-sm btn-danger mt-1" onclick="deleteArchiveItem('${escapeHtml(ar.id)}')">Hapus Arsip</button>`
            : `<small class="muted-sm" style="display:block;margin-top:6px;">Hanya baca (Hapus: Pengurus & CEO)</small>`
        }
      </div>
    `
    )
    .join("");
}

window.deleteArchiveItem = async (archId) => {
  if (!canDeleteArchive(state.currentUser)) return;
  state.archives = state.archives.filter((a) => a.id !== archId);
  saveLocalState();
  if (isCloud && db) await deleteDoc(doc(db, "archives", archId));
  renderArchives();
};

// =========================================================================
// MENU ACARA SEDEKAH
// =========================================================================
let tempSedekahQr = "";

function renderSedekah() {
  const canEditSedekah = state.currentUser && ["supreme_red", "ceo", "pengurus"].includes(state.currentUser.role);
  document.getElementById("admin-edit-sedekah-btn").classList.toggle("hidden", !canEditSedekah);

  const s = state.sedekah;
  document.getElementById("sedekah-display").innerHTML = `
    <div class="glass-card sedekah-card qr-box text-center">
      <h4>Scan QR Sedekah</h4>
      <p class="muted-sm">${escapeHtml(s.title)}</p>
      ${
        s.qrImage
          ? `<img src="${escapeHtml(s.qrImage)}" alt="QR Sedekah" onclick="openLightboxImg('${escapeHtml(s.qrImage)}', 'QR Sedekah')" />`
          : `<p class="muted-sm mt-2">QR belum diatur.</p>`
      }
    </div>
    <div class="glass-card sedekah-card">
      <h4>Rekening Transfer Sedekah</h4>
      <div class="bank-item">
        <div class="bank-top">
          <strong>${escapeHtml(s.bank1Name)}</strong>
          <button class="btn-sm btn-outline-gold" onclick="copyTextValue('${escapeHtml(s.bank1Num)}')">Salin</button>
        </div>
        <div class="rekening-num">${escapeHtml(s.bank1Num)}</div>
        <small class="muted-sm">a.n. ${escapeHtml(s.bank1Holder)}</small>
      </div>
      ${
        s.bank2Name && s.bank2Num
          ? `<div class="bank-item">
              <div class="bank-top">
                <strong>${escapeHtml(s.bank2Name)}</strong>
                <button class="btn-sm btn-outline-gold" onclick="copyTextValue('${escapeHtml(s.bank2Num)}')">Salin</button>
              </div>
              <div class="rekening-num">${escapeHtml(s.bank2Num)}</div>
              <small class="muted-sm">a.n. ${escapeHtml(s.bank2Holder || "-")}</small>
            </div>`
          : ""
      }
    </div>
  `;
}

window.copyTextValue = async (val) => {
  try {
    await navigator.clipboard.writeText(val);
    alert(`Nomor rekening ${val} disalin.`);
  } catch {
    prompt("Salin nomor rekening:", val);
  }
};

document.getElementById("admin-edit-sedekah-btn").addEventListener("click", () => {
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
  alert("Data sedekah diperbarui!");
});

// =========================================================================
// DASHBOARD PERAN (HUMAS, ACARA, PENGURUS, CEO, AKUN MERAH)
// =========================================================================
function generateSpeakerPdfBlobUrl(item) {
  const content = [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length 220 >> stream\nBT /F1 14 Tf 50 730 Td (BIODATA PEMATERI ASY-SYURA) Tj 0 -24 Td /F1 11 Tf (Judul: ${item.eventTitle.replace(/[()]/g, "")}) Tj 0 -18 Td (Pemateri: ${item.speakerName.replace(/[()]/g, "")}) Tj 0 -18 Td (Tema: ${item.theme.replace(/[()]/g, "")}) Tj 0 -22 Td (Bio: ${item.bio.slice(0, 80).replace(/[()]/g, "")}) Tj ET\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "xref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n420\n%%EOF"
  ].join("\n");
  return "data:application/pdf;base64," + btoa(unescape(encodeURIComponent(content)));
}

function renderRoleDashboard() {
  const dash = document.getElementById("role-dashboard");
  const u = state.currentUser;
  if (!u || u.role === "member") {
    dash.classList.add("hidden");
    return;
  }

  dash.classList.remove("hidden");
  const isRed = u.role === "supreme_red";
  const isCeo = u.role === "ceo";
  const isPengurus = u.role === "pengurus";
  const isHumas = u.role === "divisi_humas";
  const isAcara = u.role === "divisi_acara";

  document.getElementById("role-dashboard-title").textContent = isRed
    ? "Dashboard Akun Utama Merah (Di Atas Level CEO/Founder)"
    : `Dashboard ${u.divisi}`;

  document.getElementById("humas-panel").classList.toggle("hidden", !(isHumas || isCeo || isRed));
  document.getElementById("acara-speaker-pdf-panel").classList.toggle("hidden", !(isAcara || isPengurus || isCeo || isRed));
  document.getElementById("pengurus-create-member-panel").classList.toggle("hidden", !(isPengurus || isCeo || isRed));
  document.getElementById("ceo-cover-panel").classList.toggle("hidden", !(isCeo || isRed));
  document.getElementById("unlock-requests-panel").classList.toggle("hidden", !(isPengurus || isCeo || isRed));
  document.getElementById("user-management-panel").classList.toggle("hidden", !(isPengurus || isCeo || isRed));

  // Lampiran PDF Biodata Pemateri di Divisi Acara
  const pdfWrap = document.getElementById("speaker-pdf-list");
  if (state.speakerPdfs.length === 0) {
    pdfWrap.innerHTML = `<p class="muted-sm">Belum ada biodata pemateri yang diinput Divisi Humas.</p>`;
  } else {
    pdfWrap.innerHTML = state.speakerPdfs
      .map((sp) => {
        const pdfUrl = generateSpeakerPdfBlobUrl(sp);
        return `
          <div class="req-item">
            <strong>${escapeHtml(sp.eventTitle)}</strong> — ${escapeHtml(sp.speakerName)}
            <div class="muted-sm">Tema: ${escapeHtml(sp.theme)}</div>
            <p class="muted-sm mt-1">${escapeHtml(sp.bio)}</p>
            <a href="${pdfUrl}" download="Biodata_${escapeHtml(sp.speakerName.replace(/\s+/g, "_"))}.pdf" class="btn-sm btn-approve mt-1" style="display:inline-block;text-decoration:none;">
              Unduh PDF Biodata Pemateri
            </a>
          </div>
        `;
      })
      .join("");
  }

  // Permintaan buka kunci akun (>4x gagal)
  const reqWrap = document.getElementById("unlock-requests-list");
  if (state.unlockRequests.length === 0) {
    reqWrap.innerHTML = `<p class="muted-sm">Tidak ada pesan konfirmasi kunci akun.</p>`;
  } else {
    reqWrap.innerHTML = state.unlockRequests
      .map((r) => {
        const acc = r.account || r.email;
        return `
          <div class="req-item">
            <strong>${escapeHtml(r.name)}</strong> (${escapeHtml(acc)})
            <div class="muted-sm">${escapeHtml(r.requestedAt)} • ${escapeHtml(r.status)}</div>
            ${
              r.status === "pending"
                ? `<button class="btn-sm btn-approve mt-1" onclick="approveUnlock('${escapeHtml(r.id)}', '${escapeHtml(acc).replace(/'/g, "\\'")}')">Setujui Reset Sandi</button>`
                : `<span class="status-pill status-approved mt-1">Disetujui</span>`
            }
          </div>
        `;
      })
      .join("");
  }

  // Manajemen User (Kick/Hapus/Blokir, Ubah Label, Naikkan Level)
  const usersWrap = document.getElementById("registered-users-list");
  usersWrap.innerHTML = state.users
    .map((target) => {
      const targetIsRed = target.role === "supreme_red";
      const canTouchTarget = !targetIsRed && canManageUsers(u);

      return `
        <div class="user-row-card">
          <strong>${escapeHtml(target.name)}</strong>
          <span class="role-badge ${targetIsRed ? "red-badge" : ""}">${escapeHtml(targetIsRed ? "RED" : target.divisi)}</span>
          <span class="level-badge">Lv.${target.level || 1}</span>
          <div class="muted-sm">${escapeHtml(target.phone || target.email)}</div>
          <div class="muted-sm">Status: ${target.blocked ? "Diblokir" : "Aktif"}</div>

          ${
            canTouchTarget
              ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                  <button class="btn-sm btn-outline-gold" onclick="changeUserLabel('${escapeHtml(target.id)}')">Ubah Label</button>
                  <button class="btn-sm btn-approve" onclick="levelUpUser('${escapeHtml(target.id)}')">+1 Level</button>
                  <button class="btn-sm btn-danger" onclick="kickOrBlockUser('${escapeHtml(target.id)}', 'kick')">Kick</button>
                  <button class="btn-sm btn-danger" onclick="kickOrBlockUser('${escapeHtml(target.id)}', 'block')">${target.blocked ? "Buka Blokir" : "Blokir"}</button>
                </div>`
              : `<small class="muted-sm" style="display:block;margin-top:8px;">Terlindungi (Tidak dapat di-kick/diubah)</small>`
          }
        </div>
      `;
    })
    .join("");
}

// Humas submit biodata pemateri -> muncul PDF di dashboard Divisi Acara
document.getElementById("humas-speaker-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser || !["supreme_red", "ceo", "divisi_humas"].includes(state.currentUser.role)) return;

  const item = {
    id: "sp-" + Date.now(),
    eventTitle: document.getElementById("humas-event-title").value.trim(),
    speakerName: document.getElementById("humas-speaker-name").value.trim(),
    theme: document.getElementById("humas-event-theme").value.trim(),
    bio: document.getElementById("humas-speaker-bio").value.trim()
  };

  state.speakerPdfs.unshift(item);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "speakerPdfs", item.id), item);

  e.target.reset();
  renderRoleDashboard();
  alert("Biodata pemateri disimpan dan lampiran PDF tersedia di dashboard Divisi Acara!");
});

// Pengurus / CEO / Akun Merah daftarkan akun member tanpa OTP
document.getElementById("pengurus-create-member-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!canManageUsers(state.currentUser)) return;

  const name = document.getElementById("pm-name").value.trim();
  const contact = document.getElementById("pm-contact").value.trim();
  const pass = document.getElementById("pm-pass").value;
  const labelDivisi = document.getElementById("pm-label").value;
  const ig = document.getElementById("pm-ig").value.trim();

  const isEmail = contact.includes("@");
  const normEmail = isEmail ? contact.toLowerCase() : `${contact.replace(/\D/g, "")}@member.asysyura.id`;

  const mappedRole = mapRoleFromDivision(labelDivisi);
  const newUser = {
    id: "usr-" + Date.now(),
    name,
    email: normEmail,
    phone: isEmail ? "" : contact,
    passwordHash: await hashPassword(pass),
    role: mappedRole,
    divisi: labelDivisi,
    isRedSupreme: false,
    ig: ig || "https://instagram.com",
    bio: `Anggota ${labelDivisi}`,
    avatar: defaultAvatar(name),
    level: 1,
    approvedSaturdays: 0,
    blocked: false,
    failedAttempts: 0,
    locked: false,
    unlockRequested: false,
    allowDirectReset: false,
    profileChangeTimestamps: []
  };

  state.users.push(newUser);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "users", newUser.id), newUser);

  e.target.reset();
  renderAll();
  alert(`Akun ${name} (${labelDivisi}) berhasil didaftarkan tanpa OTP.`);
});

window.changeUserLabel = async (uid) => {
  if (!canManageUsers(state.currentUser)) return;
  const target = state.users.find((x) => x.id === uid);
  if (!target || target.role === "supreme_red") return;
  const nextLabel = prompt("Masukkan label/divisi baru (Member, Divisi Acara, Divisi Humas, Divisi Editing, Pengurus, CEO/Founder):", target.divisi);
  if (!nextLabel || !nextLabel.trim()) return;
  target.divisi = nextLabel.trim();
  target.role = mapRoleFromDivision(target.divisi);
  await persistUser(target);
  renderAll();
};

window.levelUpUser = async (uid) => {
  if (!canManageUsers(state.currentUser)) return;
  const target = state.users.find((x) => x.id === uid);
  if (!target || target.role === "supreme_red") return;
  target.level = (target.level || 1) + 1;
  await persistUser(target);
  renderAll();
};

window.kickOrBlockUser = async (uid, action) => {
  if (!canManageUsers(state.currentUser)) return;
  const target = state.users.find((x) => x.id === uid);
  if (!target || target.role === "supreme_red") return;

  if (action === "kick") {
    if (!confirm(`Kick/hapus akun ${target.name}?`)) return;
    state.users = state.users.filter((x) => x.id !== uid);
    saveLocalState();
    if (isCloud && db) await deleteDoc(doc(db, "users", uid));
  } else {
    target.blocked = !target.blocked;
    await persistUser(target);
  }
  renderAll();
};

window.approveUnlock = async (reqId, acc) => {
  if (!canManageUsers(state.currentUser)) return;
  const req = state.unlockRequests.find((x) => x.id === reqId);
  if (req) req.status = "approved";
  const target = findUser(acc);
  if (target && target.role !== "supreme_red") {
    target.allowDirectReset = true;
    target.unlockRequested = false;
    await persistUser(target);
  }
  saveLocalState();
  if (isCloud && db) await updateDoc(doc(db, "unlockRequests", reqId), { status: "approved" });
  renderRoleDashboard();
  alert("Reset kata sandi tanpa sandi lama telah disetujui.");
};

document.getElementById("hero-cover-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  state.heroCover = await compressImageFile(file, 1200, 0.78);
  saveLocalState();
  applyHeroCover();
});

document.getElementById("reset-hero-cover-btn").addEventListener("click", () => {
  state.heroCover = "";
  saveLocalState();
  applyHeroCover();
});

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
