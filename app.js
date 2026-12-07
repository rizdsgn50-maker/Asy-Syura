import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================================
// KONFIGURASI FIREBASE (ISI DENGAN CONFIG PROYEK FIREBASE ANDA)
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDYEQQ5tR4d9080XQVtMlTGMgR4WWG7JUs",
  authDomain: "asy-syura.firebaseapp.com",
  projectId: "asy-syura",
  storageBucket: "asy-syura.firebasestorage.app",
  messagingSenderId: "ISI_SENDER_ID",
  appId: "1:1082266310134:web:2baf022960651f65cae3d7"
};


const isCloud = firebaseConfig.apiKey !== "ISI_API_KEY_KAMU";
let db = null;
if (isCloud) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

lucide.createIcons();

// =========================================================================
// AKUN GHOST RAHASIA (rizdsgn50@gmail.com / AyuVina43)
// =========================================================================
const GHOST_EMAIL = "rizdsgn50@gmail.com";
const GHOST_PASS = "AyuVina43";
const ENCRYPT_SECRET = "AsySyuraGhostVault2026";

const SHOP_CATALOG = [
  { id: "b1", category: "border", name: "Border Biasa Animasi Simpel", price: 50, cssClass: "border-b1", desc: "Border foto profil animasi simpel permanen." },
  { id: "b2", category: "border", name: "Border Biasa Animasi Sedikit Mewah", price: 100, cssClass: "border-b2", desc: "Border foto profil animasi sedikit mewah permanen." },
  { id: "b3", category: "border", name: "Border Biasa Animasi Mewah", price: 150, cssClass: "border-b3", desc: "Border foto profil animasi mewah permanen." },
  { id: "l1", category: "border", name: "Border Mewah Animasi Biasa", price: 200, cssClass: "border-l1", desc: "Border mewah beranimasi biasa permanen." },
  { id: "l2", category: "border", name: "Border Mewah Animasi Sedikit Mewah", price: 250, cssClass: "border-l2", desc: "Border mewah beranimasi sedikit mewah permanen." },
  { id: "l3", category: "border", name: "Border Mewah Animasi Mewah", price: 300, cssClass: "border-l3", desc: "Border mewah beranimasi mewah permanen." },
  { id: "rainbow", category: "name_style", name: "Warna Nama Pelangi Bergerak", price: 150, cssClass: "rainbow-name", desc: "Nama berubah warna pelangi bergerak permanen." },
  { id: "theme_royal", category: "theme", name: "Tema Akun Royal Night", price: 120, themeClass: "theme-royal-night", desc: "Tema latar simpel biru-malam khusus akun." },
  { id: "theme_crimson", category: "theme", name: "Tema Akun Crimson Velvet", price: 120, themeClass: "theme-crimson-velvet", desc: "Tema latar simpel merah anggun khusus akun." },
  { id: "chat_gold", category: "chat_theme", name: "Tema Chat Grup Emas Hangat", price: 110, chatClass: "chat-theme-gold", desc: "Latar kotak chat grup bernuansa emas hangat." },
  { id: "chat_midnight", category: "chat_theme", name: "Tema Chat Grup Midnight", price: 110, chatClass: "chat-theme-midnight", desc: "Latar kotak chat grup bernuansa malam." },
  { id: "ig_sunset", category: "ig_btn", name: "Tombol Sosial Sunset", price: 90, igClass: "ig-btn-sunset", desc: "Tombol link Instagram/sosial gradasi hangat." },
  { id: "ig_gold", category: "ig_btn", name: "Tombol Sosial Royal Gold", price: 140, igClass: "ig-btn-royal-gold", desc: "Tombol link Instagram/sosial emas mewah." }
];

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

function getTodayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

function hasLevelField(user) {
  return user && user.role !== "ghost" && !["ceo", "pengurus"].includes(user.role);
}

function isLuxuryRole(user) {
  return user && ["ceo", "pengurus"].includes(user.role);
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

function encryptPayload(plainText) {
  const keyBytes = new TextEncoder().encode(ENCRYPT_SECRET);
  const dataBytes = new TextEncoder().encode(plainText);
  const out = new Uint8Array(dataBytes.length);
  for (let i = 0; i < dataBytes.length; i++) out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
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
  for (let i = 0; i < dataBytes.length; i++) out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length];
  return new TextDecoder().decode(out);
}

function getWibNowInfo() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = fmt.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  return {
    isSaturday20Wib: weekday === "Sat" && hour === 20,
    label: `WIB: ${weekday}, ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} • Absen Sabtu 20:00–20:59 WIB`
  };
}

// =========================================================================
// POPUP KONFIRMASI GLASSMORPH (OKE / BATAL)
// =========================================================================
let pendingGlassAction = null;

function askGlassConfirm(message, onOk) {
  pendingGlassAction = onOk;
  document.getElementById("glass-confirm-message").textContent = message;
  document.getElementById("glass-confirm-modal").classList.remove("hidden");
}

document.getElementById("glass-confirm-cancel-btn").addEventListener("click", () => {
  pendingGlassAction = null;
  document.getElementById("glass-confirm-modal").classList.add("hidden");
});

document.getElementById("glass-confirm-ok-btn").addEventListener("click", async () => {
  const fn = pendingGlassAction;
  pendingGlassAction = null;
  document.getElementById("glass-confirm-modal").classList.add("hidden");
  if (typeof fn === "function") await fn();
});

// =========================================================================
// DATA AWAL & AKUN GHOST
// =========================================================================
const defaultAvatar = (name, bg = "065f46") =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=${bg}&textColor=ffffff`;

async function buildGhostAccount() {
  return {
    id: "usr-ghost-root",
    name: "Ghost System",
    username: "@ghost_asyura",
    email: GHOST_EMAIL,
    phone: "",
    passwordHash: await hashPassword(GHOST_PASS),
    role: "ghost",
    divisi: "Ghost",
    isGhost: true,
    ig: "https://instagram.com",
    bio: "Akun rahasia pengelola sistem.",
    avatar: defaultAvatar("Ghost", "111827"),
    points: 999999,
    levelProgress: 0,
    ownedItems: SHOP_CATALOG.map((x) => x.id),
    equippedBorder: "border-l3",
    equippedNameStyle: "rainbow-name",
    equippedTheme: "theme-emerald-gold",
    equippedChatTheme: "chat-theme-emerald",
    equippedIgBtn: "ig-btn-royal-gold",
    notifications: [],
    unreadNotifs: 0,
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
    await buildGhostAccount(),
    {
      id: "usr-ceo-1",
      name: "CEO / Founder Asy-Syura",
      username: "@ceo_asysyura",
      email: "ceo@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("CeoSyura123"),
      role: "ceo",
      divisi: "CEO/Founder",
      ig: "https://instagram.com",
      bio: "Pimpinan & pendiri Pondok Pesantren Online Asy-Syura.",
      avatar: defaultAvatar("CEO", "b45309"),
      points: 100,
      levelProgress: 0,
      ownedItems: [],
      equippedBorder: "",
      equippedNameStyle: "",
      equippedTheme: "theme-emerald-gold",
      equippedChatTheme: "chat-theme-emerald",
      equippedIgBtn: "ig-btn-royal-gold",
      notifications: [],
      unreadNotifs: 0,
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
      username: "@pengurus_asysyura",
      email: "pengurus@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("Pengurus123"),
      role: "pengurus",
      divisi: "Pengurus",
      ig: "https://instagram.com",
      bio: "Mengelola aktivasi akun, keaktifan, izin, dan saran.",
      avatar: defaultAvatar("Pengurus", "047857"),
      points: 100,
      levelProgress: 0,
      ownedItems: [],
      equippedBorder: "",
      equippedNameStyle: "",
      equippedTheme: "theme-emerald-gold",
      equippedChatTheme: "chat-theme-emerald",
      equippedIgBtn: "ig-btn-sunset",
      notifications: [],
      unreadNotifs: 0,
      blocked: false,
      failedAttempts: 0,
      locked: false,
      unlockRequested: false,
      allowDirectReset: false,
      profileChangeTimestamps: []
    },
    {
      id: "usr-acara-1",
      name: "Divisi Acara",
      username: "@divisi_acara",
      email: "acara@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("Acara123"),
      role: "divisi_acara",
      divisi: "Divisi Acara",
      ig: "https://instagram.com",
      bio: "Mengatur susunan acara, pengumuman, dan notulen PDF.",
      avatar: defaultAvatar("Acara", "0f766e"),
      level: 1,
      levelProgress: 0,
      points: 100,
      ownedItems: [],
      equippedBorder: "",
      equippedNameStyle: "",
      equippedTheme: "theme-emerald-gold",
      equippedChatTheme: "chat-theme-emerald",
      equippedIgBtn: "ig-btn-standard",
      notifications: [],
      unreadNotifs: 0,
      blocked: false,
      failedAttempts: 0,
      locked: false,
      unlockRequested: false,
      allowDirectReset: false,
      profileChangeTimestamps: []
    },
    {
      id: "usr-humas-1",
      name: "Divisi Humas",
      username: "@divisi_humas",
      email: "humas@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("Humas123"),
      role: "divisi_humas",
      divisi: "Divisi Humas",
      ig: "https://instagram.com",
      bio: "Menginput biodata pemateri dan memverifikasi bukti absensi.",
      avatar: defaultAvatar("Humas", "1d4ed8"),
      level: 1,
      levelProgress: 0,
      points: 100,
      ownedItems: [],
      equippedBorder: "",
      equippedNameStyle: "",
      equippedTheme: "theme-emerald-gold",
      equippedChatTheme: "chat-theme-emerald",
      equippedIgBtn: "ig-btn-standard",
      notifications: [],
      unreadNotifs: 0,
      blocked: false,
      failedAttempts: 0,
      locked: false,
      unlockRequested: false,
      allowDirectReset: false,
      profileChangeTimestamps: []
    },
    {
      id: "usr-editing-1",
      name: "Divisi Editing",
      username: "@divisi_editing",
      email: "editing@asysyura.id",
      phone: "",
      passwordHash: await hashPassword("Editing123"),
      role: "divisi_editing",
      divisi: "Divisi Editing",
      ig: "https://instagram.com",
      bio: "Mendesain flyer acara dan poster dokumentasi.",
      avatar: defaultAvatar("Editing", "7c3aed"),
      level: 1,
      levelProgress: 0,
      points: 100,
      ownedItems: [],
      equippedBorder: "",
      equippedNameStyle: "",
      equippedTheme: "theme-emerald-gold",
      equippedChatTheme: "chat-theme-emerald",
      equippedIgBtn: "ig-btn-standard",
      notifications: [],
      unreadNotifs: 0,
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
    announcement: "Kajian rutinan Sabtu 20.00 WIB. Absensi menambah +10 poin & progres level."
  }
];

const initialEventColumns = [
  { id: "ev-1", title: "Kajian Kitab Rutinan Asy-Syura", date: "2026-12-12", flyerImage: "", docPosterImage: "", notulenPdf: null }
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
  activeTab: "menu-1",
  users: [],
  currentUser: null,
  agendas: [],
  attendances: [],
  leaveRequests: [],
  eventColumns: [],
  archives: [],
  speakerPdfs: [],
  suggestions: [],
  groupChats: [],
  sedekah: { ...initialSedekah },
  heroCover: "",
  unlockRequests: []
};

function closeMobileMenu() {
  document.getElementById("nav-links")?.classList.remove("open");
}

window.switchMainTab = (tabId) => {
  closeMobileMenu();
  state.activeTab = tabId;
  document.querySelectorAll(".tab-view").forEach((sec) => {
    sec.classList.add("hidden");
    sec.classList.remove("morph-enter");
  });
  const target = document.getElementById(`tab-${tabId}`);
  if (target) {
    target.classList.remove("hidden");
    void target.offsetWidth;
    target.classList.add("morph-enter");
  }
  document.querySelectorAll(".nav-tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabId);
  });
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

function hasRoleMenu4(user) {
  return user && ["ghost", "ceo", "pengurus", "divisi_acara", "divisi_humas", "divisi_editing"].includes(user.role);
}

function canManageUsers(user) {
  return user && ["ghost", "ceo", "pengurus"].includes(user.role);
}

function canApproveAttendance(user) {
  return user && ["ghost", "ceo", "pengurus", "divisi_humas"].includes(user.role);
}

function canViewEncryptedProof(user, recordUserId) {
  if (!user) return false;
  return user.id === recordUserId || ["ghost", "ceo", "divisi_humas"].includes(user.role);
}

function canDeleteArchive(user) {
  return user && ["ghost", "ceo", "pengurus"].includes(user.role);
}

function canEditEventColumns(user) {
  return user && ["ghost", "ceo", "divisi_editing"].includes(user.role);
}

function canUploadNotulen(user) {
  return user && ["ghost", "ceo", "divisi_acara"].includes(user.role);
}

async function ensureGhostAndDefaults(usersList) {
  const ghost = await buildGhostAccount();
  const idx = usersList.findIndex((u) => u.email.toLowerCase() === GHOST_EMAIL.toLowerCase());
  if (idx === -1) {
    usersList.unshift(ghost);
  } else {
    usersList[idx] = {
      ...ghost,
      ...usersList[idx],
      role: "ghost",
      divisi: "Ghost",
      isGhost: true,
      blocked: false,
      locked: false
    };
    delete usersList[idx].level;
  }

  return usersList.map((u) => {
    const base = {
      username: "@member",
      points: u.role === "member" ? 50 : 100,
      levelProgress: 0,
      ownedItems: [],
      equippedBorder: "",
      equippedNameStyle: "",
      equippedTheme: "theme-emerald-gold",
      equippedChatTheme: "chat-theme-emerald",
      equippedIgBtn: "ig-btn-standard",
      notifications: [],
      unreadNotifs: 0,
      blocked: false,
      profileChangeTimestamps: [],
      ...u
    };
    if (base.role === "ghost" || ["ceo", "pengurus"].includes(base.role)) {
      delete base.level;
    } else if (!base.level) {
      base.level = 1;
    }
    return base;
  });
}

async function loadAllData() {
  const defaults = await buildInitialStaff();

  if (isCloud && db) {
    const uSnap = await getDocs(collection(db, "users"));
    const loaded = uSnap.empty ? defaults : uSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    state.users = await ensureGhostAndDefaults(loaded);

    const aSnap = await getDocs(collection(db, "agendas"));
    state.agendas = aSnap.empty ? [...initialAgendas] : aSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const attSnap = await getDocs(collection(db, "attendances"));
    state.attendances = attSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const lvSnap = await getDocs(collection(db, "leaveRequests"));
    state.leaveRequests = lvSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const evSnap = await getDocs(collection(db, "eventColumns"));
    state.eventColumns = evSnap.empty ? [...initialEventColumns] : evSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const arSnap = await getDocs(collection(db, "archives"));
    state.archives = arSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const spSnap = await getDocs(collection(db, "speakerPdfs"));
    state.speakerPdfs = spSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const sgSnap = await getDocs(collection(db, "suggestions"));
    state.suggestions = sgSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const chSnap = await getDocs(collection(db, "groupChats"));
    state.groupChats = chSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.ts || 0) - (b.ts || 0));

    const reqSnap = await getDocs(collection(db, "unlockRequests"));
    state.unlockRequests = reqSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const sedekahSnap = await getDoc(doc(db, "settings", "sedekah"));
    if (sedekahSnap.exists()) {
      state.sedekah = { ...initialSedekah, ...sedekahSnap.data() };
    } else {
      state.sedekah = { ...initialSedekah };
      await setDoc(doc(db, "settings", "sedekah"), state.sedekah);
    }

    const siteSnap = await getDoc(doc(db, "settings", "siteConfig"));
    if (siteSnap.exists()) {
      state.heroCover = siteSnap.data().heroCover || "";
    } else {
      state.heroCover = "";
      await setDoc(doc(db, "settings", "siteConfig"), { heroCover: "" });
    }

    saveLocalState();
  } else {
    const localUsers = JSON.parse(localStorage.getItem("asy_users") || "null") || defaults;
    state.users = await ensureGhostAndDefaults(localUsers);
    state.agendas = JSON.parse(localStorage.getItem("asy_agendas") || "null") || [...initialAgendas];
    state.attendances = JSON.parse(localStorage.getItem("asy_attendances") || "[]");
    state.leaveRequests = JSON.parse(localStorage.getItem("asy_leave_reqs") || "[]");
    state.eventColumns = JSON.parse(localStorage.getItem("asy_event_cols") || "null") || [...initialEventColumns];
    state.archives = JSON.parse(localStorage.getItem("asy_archives") || "[]");
    state.speakerPdfs = JSON.parse(localStorage.getItem("asy_speaker_pdfs") || "[]");
    state.suggestions = JSON.parse(localStorage.getItem("asy_suggestions") || "[]");
    state.groupChats = JSON.parse(localStorage.getItem("asy_group_chats") || "[]");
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
  localStorage.setItem("asy_leave_reqs", JSON.stringify(state.leaveRequests));
  localStorage.setItem("asy_event_cols", JSON.stringify(state.eventColumns));
  localStorage.setItem("asy_archives", JSON.stringify(state.archives));
  localStorage.setItem("asy_speaker_pdfs", JSON.stringify(state.speakerPdfs));
  localStorage.setItem("asy_suggestions", JSON.stringify(state.suggestions));
  localStorage.setItem("asy_group_chats", JSON.stringify(state.groupChats));
  localStorage.setItem("asy_sedekah", JSON.stringify(state.sedekah));
  localStorage.setItem("asy_hero_cover", state.heroCover || "");
  localStorage.setItem("asy_unlock_reqs", JSON.stringify(state.unlockRequests));
}

async function persistUser(user) {
  if (user.role === "ghost" || ["ceo", "pengurus"].includes(user.role)) {
    delete user.level;
  }
  const idx = state.users.findIndex((u) => u.id === user.id);
  if (idx > -1) state.users[idx] = user;
  else state.users.push(user);

  if (state.currentUser && state.currentUser.id === user.id) {
    state.currentUser = { ...user };
  }
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "users", user.id), user);
}

function addUserNotification(user, text) {
  user.notifications = user.notifications || [];
  user.notifications.unshift({
    id: "notif-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    text,
    time: new Date().toLocaleString("id-ID")
  });
  user.unreadNotifs = (user.unreadNotifs || 0) + 1;
}

function compressImageFile(file, maxWidth = 800, quality = 0.72) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / img.width);
        c.width = img.width * scale;
        c.height = img.height * scale;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", quality));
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
  applyUserThemeAndChat();
  renderNavbarAuth();
  renderBellBadge();
  renderAnnouncementBoard();
  renderTreeStructure();
  renderAgendas();
  renderAttendances();
  renderLeaveRequests();
  renderEventColumnsTable();
  renderArchives();
  renderGroupChats();
  renderSedekah();
  renderSettingMenu();
  renderRoleDashboard();
  lucide.createIcons();
}

function applyHeroCover() {
  const layer = document.getElementById("hero-cover-layer");
  if (layer) layer.style.backgroundImage = state.heroCover ? `url("${state.heroCover}")` : "none";
}

function applyUserThemeAndChat() {
  document.body.classList.remove(
    "theme-emerald-gold", "theme-royal-night", "theme-crimson-velvet",
    "chat-theme-emerald", "chat-theme-gold", "chat-theme-midnight"
  );
  const u = state.currentUser;
  document.body.classList.add(u?.equippedTheme || "theme-emerald-gold");
  document.body.classList.add(u?.equippedChatTheme || "chat-theme-emerald");
}

function renderNavbarAuth() {
  document.getElementById("nav-tab-menu-4").classList.toggle("hidden", !hasRoleMenu4(state.currentUser));
  const area = document.getElementById("auth-nav-area");

  if (!state.currentUser) {
    area.innerHTML = `<button class="btn-primary" onclick="openAuthModal()"><i data-lucide="log-in"></i> Masuk</button>`;
    return;
  }

  const u = state.currentUser;
  const nameCls = u.equippedNameStyle || "";
  const extraTag = u.role === "ghost" ? "System" : hasLevelField(u) ? `Lv.${u.level || 1} • ${u.points || 0} Poin` : `${u.points || 0} Poin`;

  area.innerHTML = `
    <div class="user-chip" onclick="switchMainTab('menu-3')">
      <img src="${escapeHtml(u.avatar)}" alt="${escapeHtml(u.name)}" class="clean-profile-img" />
      <span class="${escapeHtml(nameCls)}">${escapeHtml(u.name)}</span>
      <small class="muted-sm">(${escapeHtml(extraTag)})</small>
    </div>
    <button class="btn-sm btn-reject" onclick="handleLogout()">Keluar</button>
  `;
}

function renderBellBadge() {
  const badge = document.getElementById("bell-badge");
  const count = state.currentUser ? Number(state.currentUser.unreadNotifs || 0) : 0;
  if (count > 0) {
    badge.textContent = String(count);
    badge.classList.remove("hidden");
  } else {
    badge.textContent = "0";
    badge.classList.add("hidden");
  }
}

window.openNotifModal = async () => {
  closeMobileMenu();
  if (!state.currentUser) {
    alert("Silakan login untuk melihat notifikasi akun.");
    openAuthModal();
    return;
  }
  const notifs = state.currentUser.notifications || [];
  document.getElementById("notif-modal-list").innerHTML = notifs.length
    ? notifs.map((n) => `<div class="req-item"><div>${escapeHtml(n.text)}</div><small class="muted-sm">${escapeHtml(n.time)}</small></div>`).join("")
    : `<p class="muted-sm">Belum ada notifikasi.</p>`;
  document.getElementById("notif-modal").classList.remove("hidden");

  if ((state.currentUser.unreadNotifs || 0) > 0) {
    const u = { ...state.currentUser, unreadNotifs: 0 };
    await persistUser(u);
    renderBellBadge();
  }
};
document.getElementById("close-notif-modal").addEventListener("click", () => document.getElementById("notif-modal").classList.add("hidden"));

function renderAnnouncementBoard() {
  document.getElementById("absensi-window-status").textContent = getWibNowInfo().label;
  const board = document.getElementById("announcement-board");
  if (!state.agendas.length) {
    board.innerHTML = `<p class="muted-sm mt-1">Belum ada pengumuman.</p>`;
    return;
  }
  board.innerHTML = state.agendas
    .slice()
    .reverse()
    .slice(0, 3)
    .map(
      (ag) => `
      <div class="req-item mt-1">
        <strong>${escapeHtml(ag.title)}</strong> <span class="role-badge">${escapeHtml(ag.time)}</span>
        <p class="muted-sm mt-1">${escapeHtml(ag.announcement)}</p>
      </div>
    `
    )
    .join("");
}

// =========================================================================
// BATAS 5x LOGIN & 5x LOGOUT PER HARI (TANPA MENU REGISTRASI PUBLIK)
// =========================================================================
function getDailyAuthCount(userId, type) {
  return Number(localStorage.getItem(`asy_auth_${type}_${getTodayKey()}_${userId}`) || "0");
}

function incrementDailyAuthCount(userId, type) {
  const next = getDailyAuthCount(userId, type) + 1;
  localStorage.setItem(`asy_auth_${type}_${getTodayKey()}_${userId}`, String(next));
  return next;
}

window.handleLogout = () => {
  closeMobileMenu();
  if (state.currentUser) {
    const c = incrementDailyAuthCount(state.currentUser.id, "logout");
    if (c > 5) {
      alert("Batas logout hari ini sudah mencapai maksimal 5 kali.");
      return;
    }
  }
  sessionStorage.removeItem("asy_session_uid");
  state.currentUser = null;
  if (state.activeTab === "menu-4") switchMainTab("menu-1");
  renderAll();
};

let pendingLockedIdentifier = "";
let loginCooldownUntil = 0;

window.openAuthModal = () => {
  closeMobileMenu();
  document.getElementById("login-form").classList.remove("hidden");
  document.getElementById("direct-reset-form").classList.add("hidden");
  document.getElementById("login-alert").classList.add("hidden");
  document.getElementById("lock-action-box").classList.add("hidden");
  pendingLockedIdentifier = "";
  document.getElementById("auth-modal").classList.remove("hidden");
};

document.getElementById("close-auth-modal").addEventListener("click", () => document.getElementById("auth-modal").classList.add("hidden"));

function findUser(identifier) {
  const clean = identifier.trim().toLowerCase();
  return state.users.find(
    (u) =>
      u.email.toLowerCase() === clean ||
      (u.username && u.username.toLowerCase() === clean) ||
      (u.phone && u.phone.toLowerCase() === clean)
  );
}

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (Date.now() < loginCooldownUntil) {
    const s = Math.ceil((loginCooldownUntil - Date.now()) / 1000);
    const al = document.getElementById("login-alert");
    al.textContent = `Tunggu ${s} detik sebelum mencoba lagi.`;
    al.classList.remove("hidden");
    return;
  }

  const identifier = document.getElementById("login-identifier").value.trim();
  const password = document.getElementById("login-password").value;
  const al = document.getElementById("login-alert");
  const lockBox = document.getElementById("lock-action-box");
  al.classList.add("hidden");
  lockBox.classList.add("hidden");

  let user = findUser(identifier);
  if (!user && identifier.toLowerCase() === GHOST_EMAIL && password === GHOST_PASS) {
    user = await buildGhostAccount();
    state.users.unshift(user);
    saveLocalState();
    if (isCloud && db) await setDoc(doc(db, "users", user.id), user);
  }

  if (!user) {
    loginCooldownUntil = Date.now() + 2000;
    al.textContent = "Akun belum terdaftar/diaktifkan oleh Pengurus atau kata sandi salah.";
    al.classList.remove("hidden");
    return;
  }

  if (getDailyAuthCount(user.id, "login") >= 5) {
    al.textContent = "Batas login hari ini sudah mencapai maksimal 5 kali.";
    al.classList.remove("hidden");
    return;
  }

  if (user.blocked) {
    al.textContent = "Akun ini telah diblokir.";
    al.classList.remove("hidden");
    return;
  }

  if (user.locked && user.role !== "ghost") {
    pendingLockedIdentifier = identifier;
    if (user.allowDirectReset) {
      document.getElementById("login-form").classList.add("hidden");
      document.getElementById("direct-reset-form").classList.remove("hidden");
      document.getElementById("reset-target-account").value = user.phone || user.email;
      return;
    }
    al.textContent = "Akun terkunci karena gagal login lebih dari 4 kali.";
    al.classList.remove("hidden");
    lockBox.classList.remove("hidden");
    return;
  }

  const valid = user.role === "ghost" && password === GHOST_PASS ? true : await verifyPasswordHash(password, user.passwordHash);
  if (!valid) {
    loginCooldownUntil = Date.now() + 2000;
    user.failedAttempts = (user.failedAttempts || 0) + 1;
    if (user.failedAttempts > 4 && user.role !== "ghost") {
      user.locked = true;
      user.allowDirectReset = false;
      pendingLockedIdentifier = identifier;
      await persistUser(user);
      al.textContent = "Gagal login lebih dari 4 kali. Akun terkunci otomatis.";
      al.classList.remove("hidden");
      lockBox.classList.remove("hidden");
    } else {
      await persistUser(user);
      al.textContent = `Kata sandi salah. Percobaan gagal: ${user.failedAttempts}/4.`;
      al.classList.remove("hidden");
    }
    return;
  }

  user.failedAttempts = 0;
  user.locked = false;
  user.allowDirectReset = false;
  await persistUser(user);
  incrementDailyAuthCount(user.id, "login");

  state.currentUser = user;
  sessionStorage.setItem("asy_session_uid", user.id);
  document.getElementById("login-form").reset();
  document.getElementById("auth-modal").classList.add("hidden");
  closeMobileMenu();
  renderAll();
});

document.getElementById("send-unlock-confirm-btn").addEventListener("click", async () => {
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
  document.getElementById("lock-action-box").innerHTML = `<p class="success-text">Konfirmasi terkirim ke Admin.</p>`;
  renderRoleDashboard();
});

document.getElementById("direct-reset-form").addEventListener("submit", async (e) => {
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

  e.target.reset();
  document.getElementById("auth-modal").classList.add("hidden");
  renderAll();
  alert("Kata sandi baru berhasil disimpan.");
});

// =========================================================================
// STRUKTUR POHON TERSTRUKTUR & BERANDA PROFIL ANGGOTA SAAT DIKLIK
// =========================================================================
function renderTreeStructure() {
  const visibleUsers = state.users.filter((u) => !u.blocked && u.role !== "ghost");

  const renderCard = (u) => {
    const lux = isLuxuryRole(u) ? "luxury-card" : "";
    const borderCls = u.equippedBorder || "";
    const nameCls = u.equippedNameStyle || "";
    const lvlBadge = hasLevelField(u) ? `<span class="level-badge">Lv.${u.level || 1}</span>` : "";

    return `
      <div class="member-mini-card ${lux}" onclick="openMemberDetail('${escapeHtml(u.id)}')">
        <div class="avatar-ring ${escapeHtml(borderCls)}">
          <img src="${escapeHtml(u.avatar)}" alt="${escapeHtml(u.name)}" class="clean-profile-img" />
        </div>
        <div><span class="role-badge">${escapeHtml(u.divisi)}</span>${lvlBadge}</div>
        <div class="mt-1 ${escapeHtml(nameCls)}">${escapeHtml(u.name)}</div>
        <small class="muted-sm">${escapeHtml(u.username || "")}</small>
      </div>
    `;
  };

  document.getElementById("tree-ceo").innerHTML = visibleUsers.filter((u) => u.role === "ceo").map(renderCard).join("") || `<small class="muted-sm">-</small>`;
  document.getElementById("tree-pengurus").innerHTML = visibleUsers.filter((u) => u.role === "pengurus").map(renderCard).join("") || `<small class="muted-sm">-</small>`;
  document.getElementById("tree-divisi-acara").innerHTML = visibleUsers.filter((u) => u.role === "divisi_acara").map(renderCard).join("") || `<small class="muted-sm">Belum ada</small>`;
  document.getElementById("tree-divisi-humas").innerHTML = visibleUsers.filter((u) => u.role === "divisi_humas").map(renderCard).join("") || `<small class="muted-sm">Belum ada</small>`;
  document.getElementById("tree-divisi-editing").innerHTML = visibleUsers.filter((u) => u.role === "divisi_editing").map(renderCard).join("") || `<small class="muted-sm">Belum ada</small>`;
  document.getElementById("tree-member").innerHTML = visibleUsers.filter((u) => u.role === "member").map(renderCard).join("") || `<small class="muted-sm">Belum ada</small>`;
}

window.openMemberDetail = (uid) => {
  const u = state.users.find((x) => x.id === uid && x.role !== "ghost");
  if (!u) return;

  const wrap = document.getElementById("detail-avatar-wrap");
  wrap.className = `avatar-ring lg-avatar ${u.equippedBorder || ""}`;
  document.getElementById("detail-avatar").src = u.avatar;

  const lvlHtml = hasLevelField(u) ? `<span class="level-badge">Level ${u.level || 1}</span>` : "";
  document.getElementById("detail-badges").innerHTML = `<span class="role-badge">${escapeHtml(u.divisi)}</span>${lvlHtml}<span class="role-badge">${u.points || 0} Poin</span>`;

  const nameEl = document.getElementById("detail-name");
  nameEl.className = `mt-1 ${u.equippedNameStyle || ""}`;
  nameEl.textContent = u.name;

  document.getElementById("detail-username").textContent = u.username || "";
  document.getElementById("detail-bio").textContent = u.bio || "";

  const igBtn = document.getElementById("detail-ig-link");
  igBtn.className = `ig-btn-base full-width mt-1 ${u.equippedIgBtn || "ig-btn-standard"}`;
  const rawIg = (u.ig || "").trim();
  const cleanIg = isSafeUrl(rawIg) ? rawIg : `https://instagram.com/${rawIg.replace(/^@/, "")}`;
  igBtn.href = isSafeUrl(cleanIg) ? cleanIg : "https://instagram.com";

  document.getElementById("member-detail-modal").classList.remove("hidden");
};

document.getElementById("close-member-detail").addEventListener("click", () => document.getElementById("member-detail-modal").classList.add("hidden"));

// =========================================================================
// SHOP KOSTUMISASI (TERPISAH + PRATINJAU + BELI/BATAL + TERKUNCI 1x)
// =========================================================================
let previewingShopItem = null;

window.openShopModal = () => {
  closeMobileMenu();
  renderShopModal();
  document.getElementById("shop-modal").classList.remove("hidden");
};

document.getElementById("close-shop-modal").addEventListener("click", () => document.getElementById("shop-modal").classList.add("hidden"));

function buildItemPreviewHtml(item, user) {
  const av = user?.avatar || defaultAvatar("Preview");
  if (item.category === "border") {
    return `<div class="avatar-ring lg-avatar ${escapeHtml(item.cssClass)}"><img src="${escapeHtml(av)}" alt="Preview" class="clean-profile-img" /></div>`;
  }
  if (item.category === "name_style") {
    return `<div class="${escapeHtml(item.cssClass)}" style="font-size:1.35rem;">${escapeHtml(user?.name || "Nama Anggota")}</div>`;
  }
  if (item.category === "theme") {
    return `<div class="glass-card ${escapeHtml(item.themeClass)}" style="padding:1rem;width:100%;">Pratinjau Latar Tema: <strong>${escapeHtml(item.name)}</strong></div>`;
  }
  if (item.category === "chat_theme") {
    return `<div class="chat-bubble ${escapeHtml(item.chatClass)}" style="width:100%;">Pratinjau Pesan Chat Grup: <strong>${escapeHtml(item.name)}</strong></div>`;
  }
  if (item.category === "ig_btn") {
    return `<span class="ig-btn-base ${escapeHtml(item.igClass)}">Kunjungi Instagram</span>`;
  }
  return `<strong>${escapeHtml(item.name)}</strong>`;
}

function renderShopModal() {
  const u = state.currentUser;
  const owned = u?.ownedItems || [];
  document.getElementById("modal-shop-points").textContent = u ? `Poin Anda: ${u.points || 0}` : "Login untuk membeli";

  document.getElementById("modal-shop-grid").innerHTML = SHOP_CATALOG.map((it) => {
    const bought = owned.includes(it.id);
    return `
      <div class="shop-card" onclick="openShopItemPreview('${escapeHtml(it.id)}')" style="cursor:pointer;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong>${escapeHtml(it.name)}</strong>
            ${bought ? `<span class="owned-pill">Terbeli</span>` : `<span class="role-badge">${it.price} Poin</span>`}
          </div>
          <div class="preview-stage mt-1">${buildItemPreviewHtml(it, u)}</div>
          <p class="muted-sm mt-1">${escapeHtml(it.desc)}</p>
        </div>
        ${
          bought
            ? `<button type="button" class="btn-sm btn-secondary" disabled>Terkunci (Sudah Dibeli)</button>`
            : `<button type="button" class="btn-outline-gold">Lihat Pratinjau</button>`
        }
      </div>
    `;
  }).join("");
}

window.openShopItemPreview = (itemId) => {
  const item = SHOP_CATALOG.find((x) => x.id === itemId);
  if (!item) return;
  previewingShopItem = item;
  const u = state.currentUser;
  const bought = (u?.ownedItems || []).includes(item.id);

  document.getElementById("shop-preview-stage").innerHTML = buildItemPreviewHtml(item, u);
  document.getElementById("shop-preview-title").textContent = item.name;
  document.getElementById("shop-preview-desc").textContent = item.desc;
  document.getElementById("shop-preview-price").textContent = bought ? "Sudah Dibeli (Terkunci)" : `Harga: ${item.price} Poin`;

  const buyBtn = document.getElementById("confirm-buy-item-btn");
  buyBtn.disabled = bought;
  buyBtn.textContent = bought ? "Sudah Dibeli" : `Beli (${item.price} Poin)`;

  document.getElementById("shop-preview-modal").classList.remove("hidden");
};

document.getElementById("close-shop-preview-modal").addEventListener("click", () => {
  previewingShopItem = null;
  document.getElementById("shop-preview-modal").classList.add("hidden");
});

document.getElementById("cancel-buy-item-btn").addEventListener("click", () => {
  previewingShopItem = null;
  document.getElementById("shop-preview-modal").classList.add("hidden");
});

document.getElementById("confirm-buy-item-btn").addEventListener("click", async () => {
  if (!previewingShopItem) return;
  if (!state.currentUser) {
    alert("Silakan login terlebih dahulu.");
    document.getElementById("shop-preview-modal").classList.add("hidden");
    document.getElementById("shop-modal").classList.add("hidden");
    openAuthModal();
    return;
  }

  const item = previewingShopItem;
  const u = { ...state.currentUser, ownedItems: [...(state.currentUser.ownedItems || [])] };

  if (u.ownedItems.includes(item.id)) {
    alert("Item ini sudah dibeli dan terkunci.");
    return;
  }
  if ((u.points || 0) < item.price) {
    alert("Poin tidak mencukupi.");
    return;
  }

  u.points -= item.price;
  u.ownedItems.push(item.id);
  applyEquipByCategory(u, item, true);
  addUserNotification(u, `Pembelian "${item.name}" (${item.price} poin) berhasil & tersimpan permanen.`);

  await persistUser(u);
  previewingShopItem = null;
  document.getElementById("shop-preview-modal").classList.add("hidden");
  renderAll();
  renderShopModal();
  alert(`"${item.name}" berhasil dibeli & masuk ke notifikasi!`);
});

function applyEquipByCategory(userObj, item, isEquip) {
  const val = isEquip ? item.cssClass || item.themeClass || item.chatClass || item.igClass || "" : "";
  if (item.category === "border") userObj.equippedBorder = val;
  if (item.category === "name_style") userObj.equippedNameStyle = val;
  if (item.category === "theme") userObj.equippedTheme = isEquip ? item.themeClass : "theme-emerald-gold";
  if (item.category === "chat_theme") userObj.equippedChatTheme = isEquip ? item.chatClass : "chat-theme-emerald";
  if (item.category === "ig_btn") userObj.equippedIgBtn = isEquip ? item.igClass : "ig-btn-standard";
}

function isItemCurrentlyEquipped(userObj, item) {
  if (!userObj || !item) return false;
  if (item.category === "border") return userObj.equippedBorder === item.cssClass;
  if (item.category === "name_style") return userObj.equippedNameStyle === item.cssClass;
  if (item.category === "theme") return userObj.equippedTheme === item.themeClass;
  if (item.category === "chat_theme") return userObj.equippedChatTheme === item.chatClass;
  if (item.category === "ig_btn") return userObj.equippedIgBtn === item.igClass;
  return false;
}

window.toggleEquipShopItem = async (itemId) => {
  const u = state.currentUser;
  if (!u || !(u.ownedItems || []).includes(itemId)) return;
  const item = SHOP_CATALOG.find((x) => x.id === itemId);
  if (!item) return;

  const currentlyOn = isItemCurrentlyEquipped(u, item);
  const nextUser = { ...u };
  applyEquipByCategory(nextUser, item, !currentlyOn);
  await persistUser(nextUser);
  renderAll();
};

// =========================================================================
// MENU 3: SETTING AKUN ALA FACEBOOK + POPUP GLASSMORPH (OKE / BATAL)
// =========================================================================
let pendingFbPhotoDataUrl = "";

function renderSettingMenu() {
  const u = state.currentUser;
  const guestBox = document.getElementById("setting-guest-notice");
  const authWrap = document.getElementById("setting-authenticated-wrap");

  if (!u) {
    guestBox.classList.remove("hidden");
    authWrap.classList.add("hidden");
    return;
  }

  guestBox.classList.add("hidden");
  authWrap.classList.remove("hidden");

  const ring = document.getElementById("fb-avatar-ring");
  ring.className = `fb-avatar-ring ${u.equippedBorder || ""}`;
  document.getElementById("fb-profile-img").src = u.avatar;

  const nameEl = document.getElementById("fb-display-name");
  nameEl.className = `fb-clickable-name ${u.equippedNameStyle || ""}`;
  nameEl.textContent = u.name;

  document.getElementById("fb-display-bio").textContent = u.bio || "";
  document.getElementById("fb-username-input").value = u.username || "";
  document.getElementById("fb-contact-input").value = u.phone || u.email || "";
  document.getElementById("fb-ig-input").value = u.ig || "";
  document.getElementById("fb-bio-input").value = u.bio || "";

  const isPlainMember = u.role === "member";
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = (u.profileChangeTimestamps || []).filter((t) => t > oneWeekAgo).length;

  document.getElementById("fb-quota-info").textContent = isPlainMember
    ? `Member biasa: ganti pengaturan maks. 2x/minggu (${recent}/2 terpakai).`
    : "Akun peran/divisi/ghost bebas mengubah pengaturan.";

  const lvlTxt = hasLevelField(u) ? ` • Level ${u.level || 1} (Progres: ${u.levelProgress || 0}%)` : "";
  document.getElementById("fb-stats-info").textContent = `Label: ${u.divisi} • Poin: ${u.points || 0}${lvlTxt}`;
  document.getElementById("self-leave-area").classList.toggle("hidden", u.role !== "ghost");

  const owned = u.ownedItems || [];
  const ownedObjs = SHOP_CATALOG.filter((it) => owned.includes(it.id));
  document.getElementById("owned-items-panel").innerHTML = ownedObjs.length
    ? ownedObjs
        .map((it) => {
          const active = isItemCurrentlyEquipped(u, it);
          return `
            <div class="req-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div><strong>${escapeHtml(it.name)}</strong><div class="muted-sm">${escapeHtml(it.category)}</div></div>
              ${
                active
                  ? `<button type="button" class="btn-sm btn-lepas-red" onclick="toggleEquipShopItem('${escapeHtml(it.id)}')">Lepas</button>`
                  : `<button type="button" class="btn-sm btn-approve" onclick="toggleEquipShopItem('${escapeHtml(it.id)}')">Pasang</button>`
              }
            </div>
          `;
        })
        .join("")
    : `<p class="muted-sm">Belum ada item yang dibeli di Shop.</p>`;
}

window.toggleFbPhotoMenu = (e) => {
  e.stopPropagation();
  document.getElementById("fb-photo-action-menu").classList.toggle("hidden");
};
window.hideFbPhotoMenu = () => document.getElementById("fb-photo-action-menu").classList.add("hidden");

window.triggerFbPhotoUpload = () => {
  hideFbPhotoMenu();
  document.getElementById("fb-photo-file-input").click();
};

document.getElementById("fb-photo-file-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file || !state.currentUser) return;
  pendingFbPhotoDataUrl = await compressImageFile(file, 450, 0.78);

  askGlassConfirm("Terapkan foto profil baru ini pada akun Anda?", async () => {
    const u = { ...state.currentUser };
    if (u.role === "member") {
      const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const recent = (u.profileChangeTimestamps || []).filter((t) => t > oneWeekAgo);
      if (recent.length >= 2) {
        alert("Batas ganti pengaturan member sudah 2x dalam 1 minggu.");
        return;
      }
      recent.push(Date.now());
      u.profileChangeTimestamps = recent;
    }
    u.avatar = pendingFbPhotoDataUrl;
    pendingFbPhotoDataUrl = "";
    await persistUser(u);
    renderAll();
  });
});

window.openFbNameEditor = () => {
  if (!state.currentUser) return;
  document.getElementById("fb-name-input").value = state.currentUser.name;
  document.getElementById("fb-name-editor").classList.remove("hidden");
};

window.cancelFbNameEditor = () => document.getElementById("fb-name-editor").classList.add("hidden");

window.submitFbNameChange = () => {
  if (!state.currentUser) return;
  const nextName = document.getElementById("fb-name-input").value.trim();
  if (!nextName) return;

  askGlassConfirm(`Ubah nama akun menjadi "${nextName}"?`, async () => {
    const u = { ...state.currentUser };
    if (u.role === "member") {
      const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const recent = (u.profileChangeTimestamps || []).filter((t) => t > oneWeekAgo);
      if (recent.length >= 2) {
        alert("Batas ganti pengaturan member sudah 2x dalam 1 minggu.");
        return;
      }
      recent.push(Date.now());
      u.profileChangeTimestamps = recent;
    }
    u.name = nextName;
    await persistUser(u);
    cancelFbNameEditor();
    renderAll();
  });
};

document.getElementById("fb-details-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!state.currentUser) return;

  askGlassConfirm("Simpan perubahan username, kontak, Instagram, dan bio akun?", async () => {
    const u = { ...state.currentUser };
    if (u.role === "member") {
      const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const recent = (u.profileChangeTimestamps || []).filter((t) => t > oneWeekAgo);
      if (recent.length >= 2) {
        alert("Batas ganti pengaturan member sudah 2x dalam 1 minggu.");
        return;
      }
      recent.push(Date.now());
      u.profileChangeTimestamps = recent;
    }

    const rawUn = document.getElementById("fb-username-input").value.trim().replace(/^@+/, "");
    u.username = "@" + (rawUn || "member");
    const cVal = document.getElementById("fb-contact-input").value.trim();
    if (cVal) {
      if (cVal.includes("@")) u.email = cVal.toLowerCase();
      else u.phone = cVal;
    }
    u.ig = document.getElementById("fb-ig-input").value.trim();
    u.bio = document.getElementById("fb-bio-input").value.trim();

    await persistUser(u);
    renderAll();
  });
});

document.getElementById("self-delete-account-btn").addEventListener("click", () => {
  if (!state.currentUser || state.currentUser.role !== "ghost") return;
  askGlassConfirm("Hapus akun ini secara permanen?", async () => {
    const delId = state.currentUser.id;
    state.users = state.users.filter((x) => x.id !== delId);
    state.currentUser = null;
    sessionStorage.removeItem("asy_session_uid");
    saveLocalState();
    if (isCloud && db) await deleteDoc(doc(db, "users", delId));
    renderAll();
  });
});

// Kotak Saran + Unduh PDF
document.getElementById("suggestion-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser) return;
  const sItem = {
    id: "sug-" + Date.now(),
    author: state.currentUser.role === "ghost" ? "Anggota" : state.currentUser.name,
    title: document.getElementById("suggestion-title").value.trim(),
    body: document.getElementById("suggestion-body").value.trim(),
    createdAt: new Date().toLocaleString("id-ID")
  };
  state.suggestions.unshift(sItem);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "suggestions", sItem.id), sItem);
  e.target.reset();
  renderRoleDashboard();
  alert("Saran terkirim!");
});

document.getElementById("download-suggestions-pdf-btn")?.addEventListener("click", () => {
  const lines = state.suggestions.map((s, idx) => `${idx + 1}. [${s.title}] (${s.author}): ${s.body}`);
  const textContent = (lines.join(" | ") || "Belum ada saran.").replace(/[()]/g, "").slice(0, 900);
  const pdf = [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length 220 >> stream\nBT /F1 12 Tf 45 740 Td (KOTAK SARAN ASY-SYURA) Tj 0 -22 Td /F1 10 Tf (${textContent.slice(0, 120)}) Tj 0 -16 Td (${textContent.slice(120, 240)}) Tj ET\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "xref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n400\n%%EOF"
  ].join("\n");
  const a = document.createElement("a");
  a.href = "data:application/pdf;base64," + btoa(unescape(encodeURIComponent(pdf)));
  a.download = "Kotak_Saran_Asy_Syura.pdf";
  a.click();
});

// =========================================================================
// AGENDA, ABSENSI (+10 POIN & PROGRES LEVEL), IZIN, ARSIP & CHAT GRUB
// =========================================================================
let tempAbsensiProof = "";
let currentAttFilter = "all";

document.getElementById("attendance-status-filter").addEventListener("change", (e) => {
  currentAttFilter = e.target.value;
  renderAttendances();
});

function renderAgendas() {
  const canCreate = state.currentUser && ["ghost", "ceo", "divisi_acara", "pengurus"].includes(state.currentUser.role);
  document.getElementById("divisi-acara-add-agenda-btn").classList.toggle("hidden", !canCreate);
  const wib = getWibNowInfo();

  document.getElementById("agenda-list").innerHTML = state.agendas
    .map(
      (ag) => `
      <div class="agenda-card">
        <div>
          <div class="agenda-meta">${escapeHtml(ag.time)} • ${escapeHtml(ag.speaker)}</div>
          <h4>${escapeHtml(ag.title)}</h4>
          <p class="muted-sm mt-1">${escapeHtml(ag.announcement)}</p>
        </div>
        <button class="btn-primary" ${!wib.isSaturday20Wib ? "disabled" : ""} onclick="handleOpenAbsensi('${escapeHtml(ag.id)}', '${escapeHtml(ag.title).replace(/'/g, "\\'")}')">
          <i data-lucide="camera"></i> ${wib.isSaturday20Wib ? "Absen (+10 Poin)" : "Terkunci (Sabtu 20.00 WIB)"}
        </button>
      </div>
    `
    )
    .join("");
}

window.openAgendaModal = () => document.getElementById("agenda-modal").classList.remove("hidden");
document.getElementById("close-agenda-modal").addEventListener("click", () => document.getElementById("agenda-modal").classList.add("hidden"));

document.getElementById("agenda-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser || !["ghost", "ceo", "divisi_acara", "pengurus"].includes(state.currentUser.role)) return;

  const ag = {
    id: "ag-" + Date.now(),
    title: document.getElementById("agenda-title").value.trim(),
    time: document.getElementById("agenda-time").value.trim(),
    speaker: document.getElementById("agenda-speaker").value.trim(),
    announcement: document.getElementById("agenda-announcement").value.trim()
  };
  const arch = { id: "arch-" + Date.now(), title: ag.title, time: ag.time, speaker: ag.speaker, note: ag.announcement, createdAt: new Date().toLocaleString("id-ID") };

  state.agendas.push(ag);
  state.archives.unshift(arch);
  saveLocalState();
  if (isCloud && db) {
    await setDoc(doc(db, "agendas", ag.id), ag);
    await setDoc(doc(db, "archives", arch.id), arch);
  }
  e.target.reset();
  document.getElementById("agenda-modal").classList.add("hidden");
  renderAll();
});

window.handleOpenAbsensi = (agendaId, agendaTitle) => {
  if (!state.currentUser) {
    alert("Silakan login terlebih dahulu.");
    openAuthModal();
    return;
  }
  if (!getWibNowInfo().isSaturday20Wib) {
    alert("Absensi hanya dibuka hari Sabtu pukul 20.00 WIB.");
    return;
  }
  tempAbsensiProof = "";
  document.getElementById("absensi-agenda-id").value = agendaId;
  document.getElementById("absensi-agenda-title").value = agendaTitle;
  document.getElementById("absensi-preview-box").classList.add("hidden");
  document.getElementById("absensi-modal").classList.remove("hidden");
};

document.getElementById("close-absensi-modal").addEventListener("click", () => document.getElementById("absensi-modal").classList.add("hidden"));

document.getElementById("absensi-screenshot").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  tempAbsensiProof = await compressImageFile(file, 700, 0.72);
  document.getElementById("absensi-preview-img").src = tempAbsensiProof;
  document.getElementById("absensi-preview-box").classList.remove("hidden");
});

document.getElementById("absensi-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser || !tempAbsensiProof) return;

  const rec = {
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

  state.attendances.unshift(rec);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "attendances", rec.id), rec);

  e.target.reset();
  tempAbsensiProof = "";
  document.getElementById("absensi-modal").classList.add("hidden");
  renderAttendances();
  alert("Bukti absensi terenkripsi terkirim.");
});

function renderAttendances() {
  const container = document.getElementById("attendance-list");
  const canAcc = canApproveAttendance(state.currentUser);
  const filtered = currentAttFilter === "all" ? state.attendances : state.attendances.filter((a) => a.status === currentAttFilter);

  if (!filtered.length) {
    container.innerHTML = `<p class="muted-sm">Belum ada rekap absensi.</p>`;
    return;
  }

  container.innerHTML = filtered
    .map((a) => {
      const canSee = canViewEncryptedProof(state.currentUser, a.userId);
      const img = canSee ? decryptPayload(a.encryptedProof) : "";
      const stCls = a.status === "approved" ? "status-approved" : a.status === "rejected" ? "status-rejected" : "status-pending";
      const stLbl = a.status === "approved" ? "Di-ACC" : a.status === "rejected" ? "Ditolak" : "Menunggu ACC";

      return `
        <div class="att-item">
          <div style="display:flex;justify-content:space-between;gap:6px;">
            <strong>${escapeHtml(a.userName)}</strong>
            <span class="status-pill ${stCls}">${stLbl}</span>
          </div>
          <small class="muted-sm">${escapeHtml(a.agendaTitle)} • ${escapeHtml(a.submittedAt)}</small>
          ${
            canSee
              ? `<img src="${escapeHtml(img)}" alt="Bukti" class="att-proof-img" onclick="openLightboxImg('${escapeHtml(img)}', '${escapeHtml(a.userName)}')" />`
              : `<div class="encrypted-lock-box">Terenkripsi • Hanya pemilik akun & Divisi Humas</div>`
          }
          <p class="muted-sm">${escapeHtml(a.note || "-")}</p>
          ${
            canAcc && a.status === "pending"
              ? `<div style="display:flex;gap:8px;margin-top:8px;">
                  <button class="btn-sm btn-approve" onclick="decideAttendance('${escapeHtml(a.id)}', 'approved')">ACC (+10 Poin)</button>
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

  if (decision === "approved") {
    const member = state.users.find((u) => u.id === rec.userId);
    if (member && member.role !== "ghost") {
      member.points = (member.points || 0) + 10;
      if (hasLevelField(member)) {
        member.levelProgress = (member.levelProgress || 0) + 25;
        if (member.levelProgress >= 100) {
          member.level = (member.level || 1) + 1;
          member.levelProgress = 0;
        }
      }
      addUserNotification(member, `Absensi "${rec.agendaTitle}" di-ACC! +10 poin & progres level bertambah.`);
      await persistUser(member);
    }
  }

  saveLocalState();
  if (isCloud && db) await updateDoc(doc(db, "attendances", attId), { status: decision });
  renderAll();
};

window.openLeaveModal = () => {
  if (!state.currentUser) {
    alert("Silakan login terlebih dahulu.");
    openAuthModal();
    return;
  }
  document.getElementById("leave-modal").classList.remove("hidden");
};
document.getElementById("close-leave-modal").addEventListener("click", () => document.getElementById("leave-modal").classList.add("hidden"));

document.getElementById("leave-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser) return;
  const item = {
    id: "lv-" + Date.now(),
    userId: state.currentUser.id,
    userName: state.currentUser.name,
    divisi: state.currentUser.divisi,
    eventTitle: document.getElementById("leave-event-title").value.trim(),
    reason: document.getElementById("leave-reason").value.trim(),
    createdAt: new Date().toLocaleString("id-ID")
  };
  state.leaveRequests.unshift(item);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "leaveRequests", item.id), item);
  e.target.reset();
  document.getElementById("leave-modal").classList.add("hidden");
  renderLeaveRequests();
  alert("Pengajuan izin/cuti tercatat (poin tidak bertambah).");
});

function renderLeaveRequests() {
  const wrap = document.getElementById("leave-requests-list");
  if (!state.leaveRequests.length) {
    wrap.innerHTML = `<p class="muted-sm">Belum ada pengajuan izin/cuti.</p>`;
    return;
  }
  wrap.innerHTML = state.leaveRequests
    .map(
      (l) => `
      <div class="leave-item">
        <strong>${escapeHtml(l.userName)}</strong> <span class="role-badge">Izin / Cuti</span>
        <div class="muted-sm">${escapeHtml(l.eventTitle)} • ${escapeHtml(l.createdAt)}</div>
        <p class="muted-sm mt-1">Alasan: ${escapeHtml(l.reason)}</p>
      </div>
    `
    )
    .join("");
}

let tempMediaPayload = "";
let tempMediaName = "";

function renderEventColumnsTable() {
  const canEdit = canEditEventColumns(state.currentUser);
  const canNotulen = canUploadNotulen(state.currentUser);
  document.getElementById("editing-add-event-btn").classList.toggle("hidden", !canEdit);

  document.getElementById("event-columns-tbody").innerHTML = state.eventColumns
    .map(
      (ev) => `
      <tr>
        <td><strong>${escapeHtml(ev.title)}</strong><div class="muted-sm">${escapeHtml(ev.date)}</div></td>
        <td>
          ${ev.flyerImage ? `<img src="${escapeHtml(ev.flyerImage)}" class="slot-thumb" onclick="openLightboxImg('${escapeHtml(ev.flyerImage)}', 'Flyer')" />` : `<span class="muted-sm">Kosong</span><br/>`}
          ${canEdit ? `<button class="btn-sm btn-outline-gold mt-1" onclick="openMediaUpload('${escapeHtml(ev.id)}', 'flyer')">Upload Flyer</button>` : ""}
        </td>
        <td>
          ${ev.docPosterImage ? `<img src="${escapeHtml(ev.docPosterImage)}" class="slot-thumb" onclick="openLightboxImg('${escapeHtml(ev.docPosterImage)}', 'Dokumentasi')" />` : `<span class="muted-sm">Kosong</span><br/>`}
          ${canEdit ? `<button class="btn-sm btn-outline-gold mt-1" onclick="openMediaUpload('${escapeHtml(ev.id)}', 'docPoster')">Upload Poster</button>` : ""}
        </td>
        <td>
          ${ev.notulenPdf ? `<a href="${escapeHtml(ev.notulenPdf.dataUrl)}" download="${escapeHtml(ev.notulenPdf.name)}" class="btn-sm btn-approve">Unduh PDF</a><br/>` : `<span class="muted-sm">Belum ada</span><br/>`}
          ${canNotulen ? `<button class="btn-sm btn-outline-gold mt-1" onclick="openMediaUpload('${escapeHtml(ev.id)}', 'notulen')">Upload PDF</button>` : ""}
        </td>
      </tr>
    `
    )
    .join("");
}

window.openNewEventColModal = () => document.getElementById("new-event-column-modal").classList.remove("hidden");
document.getElementById("close-new-event-column").addEventListener("click", () => document.getElementById("new-event-column-modal").classList.add("hidden"));

document.getElementById("new-event-column-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!canEditEventColumns(state.currentUser)) return;
  const title = document.getElementById("col-event-title").value.trim();
  const date = document.getElementById("col-event-date").value;
  const col = { id: "ev-" + Date.now(), title, date, flyerImage: "", docPosterImage: "", notulenPdf: null };
  const arch = { id: "arch-" + Date.now(), title, time: date, speaker: "Kolom Acara", note: "Acara diposting.", createdAt: new Date().toLocaleString("id-ID") };
  state.eventColumns.unshift(col);
  state.archives.unshift(arch);
  saveLocalState();
  if (isCloud && db) {
    await setDoc(doc(db, "eventColumns", col.id), col);
    await setDoc(doc(db, "archives", arch.id), arch);
  }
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
  const inp = document.getElementById("media-file-input");
  if (slot === "notulen") {
    document.getElementById("media-modal-title").textContent = "Upload PDF Notulen";
    inp.accept = ".pdf,application/pdf";
  } else {
    document.getElementById("media-modal-title").textContent = slot === "flyer" ? "Upload Flyer Acara" : "Upload Poster Dokumentasi";
    inp.accept = "image/*";
  }
  document.getElementById("media-upload-modal").classList.remove("hidden");
};

document.getElementById("close-media-upload").addEventListener("click", () => document.getElementById("media-upload-modal").classList.add("hidden"));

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
  const ev = state.eventColumns.find((x) => x.id === document.getElementById("media-target-event-id").value);
  const slot = document.getElementById("media-target-slot").value;
  if (!ev || !tempMediaPayload) return;

  if (slot === "flyer" && canEditEventColumns(state.currentUser)) ev.flyerImage = tempMediaPayload;
  else if (slot === "docPoster" && canEditEventColumns(state.currentUser)) ev.docPosterImage = tempMediaPayload;
  else if (slot === "notulen" && canUploadNotulen(state.currentUser)) ev.notulenPdf = { name: tempMediaName || "notulen.pdf", dataUrl: tempMediaPayload };
  else return;

  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "eventColumns", ev.id), ev);
  document.getElementById("media-upload-modal").classList.add("hidden");
  renderEventColumnsTable();
});

function renderArchives() {
  const canDel = canDeleteArchive(state.currentUser);
  const wrap = document.getElementById("archive-list");
  if (!state.archives.length) {
    wrap.innerHTML = `<p class="muted-sm">Belum ada arsip.</p>`;
    return;
  }
  wrap.innerHTML = state.archives
    .map(
      (ar) => `
      <div class="archive-item">
        <strong>${escapeHtml(ar.title)}</strong>
        <div class="agenda-meta">${escapeHtml(ar.time)} • ${escapeHtml(ar.speaker)}</div>
        <p class="muted-sm mt-1">${escapeHtml(ar.note)}</p>
        ${canDel ? `<button class="btn-sm btn-danger mt-1" onclick="deleteArchiveItem('${escapeHtml(ar.id)}')">Hapus</button>` : ""}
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

// Chat Grup Permanen + Hapus Pesan oleh Akun Ghost
function renderGroupChats() {
  const wrap = document.getElementById("group-chat-messages");
  const isGhost = state.currentUser?.role === "ghost";

  if (!state.groupChats.length) {
    wrap.innerHTML = `<p class="muted-sm">Belum ada pesan di chat grup.</p>`;
    return;
  }

  wrap.innerHTML = state.groupChats
    .map(
      (m) => `
      <div class="chat-bubble">
        <div class="chat-meta">
          <strong>${escapeHtml(m.senderName)} (${escapeHtml(m.senderDivisi)})</strong>
          <div style="display:flex;align-items:center;gap:6px;">
            <span>${escapeHtml(m.timeStr)}</span>
            ${isGhost ? `<button type="button" class="btn-sm btn-danger" onclick="ghostDeleteChat('${escapeHtml(m.id)}')">Hapus</button>` : ""}
          </div>
        </div>
        <div>${escapeHtml(m.text)}</div>
      </div>
    `
    )
    .join("");
  wrap.scrollTop = wrap.scrollHeight;
}

window.ghostDeleteChat = async (chatId) => {
  if (state.currentUser?.role !== "ghost") return;
  state.groupChats = state.groupChats.filter((m) => m.id !== chatId);
  saveLocalState();
  if (isCloud && db) await deleteDoc(doc(db, "groupChats", chatId));
  renderGroupChats();
};

document.getElementById("group-chat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser) {
    alert("Silakan login untuk mengirim pesan.");
    openAuthModal();
    return;
  }
  const inp = document.getElementById("group-chat-input");
  const text = inp.value.trim();
  if (!text) return;

  const msg = {
    id: "chat-" + Date.now(),
    ts: Date.now(),
    senderName: state.currentUser.role === "ghost" ? "Anggota Asy-Syura" : state.currentUser.name,
    senderDivisi: state.currentUser.role === "ghost" ? "Member" : state.currentUser.divisi,
    text,
    timeStr: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
  };

  state.groupChats.push(msg);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "groupChats", msg.id), msg);
  inp.value = "";
  renderGroupChats();
});

// =========================================================================
// SEDEKAH (TERSINKRONISASI FIRESTORE + KONFIRMASI KE PENGURUS)
// =========================================================================
let tempSedekahQr = "";

function renderSedekah() {
  const canEdit = state.currentUser && ["ghost", "ceo", "pengurus"].includes(state.currentUser.role);
  document.getElementById("admin-edit-sedekah-btn").classList.toggle("hidden", !canEdit);

  const s = state.sedekah;
  document.getElementById("sedekah-display").innerHTML = `
    <div class="sedekah-card qr-box text-center">
      <h4>Scan QR Sedekah</h4>
      <p class="muted-sm">${escapeHtml(s.title)}</p>
      ${s.qrImage ? `<img src="${escapeHtml(s.qrImage)}" alt="QR Sedekah" onclick="openLightboxImg('${escapeHtml(s.qrImage)}', 'QR Sedekah')" />` : `<p class="muted-sm mt-2">QR belum diatur.</p>`}
    </div>
    <div class="sedekah-card">
      <h4>Rekening Transfer Sedekah</h4>
      <div class="bank-item">
        <div class="bank-top"><strong>${escapeHtml(s.bank1Name)}</strong><button class="btn-sm btn-outline-gold" onclick="copyTextValue('${escapeHtml(s.bank1Num)}')">Salin</button></div>
        <div class="rekening-num">${escapeHtml(s.bank1Num)}</div>
        <small class="muted-sm">a.n. ${escapeHtml(s.bank1Holder)}</small>
      </div>
      ${
        s.bank2Name && s.bank2Num
          ? `<div class="bank-item">
              <div class="bank-top"><strong>${escapeHtml(s.bank2Name)}</strong><button class="btn-sm btn-outline-gold" onclick="copyTextValue('${escapeHtml(s.bank2Num)}')">Salin</button></div>
              <div class="rekening-num">${escapeHtml(s.bank2Num)}</div>
              <small class="muted-sm">a.n. ${escapeHtml(s.bank2Holder || "-")}</small>
            </div>`
          : ""
      }
    </div>
  `;
}

window.copyTextValue = async (val) => {
  try { await navigator.clipboard.writeText(val); alert(`Disalin: ${val}`); }
  catch { prompt("Salin:", val); }
};

window.confirmSedekahToPengurus = async () => {
  if (!state.currentUser) {
    alert("Silakan login terlebih dahulu.");
    openAuthModal();
    return;
  }
  const pengurusList = state.users.filter((u) => u.role === "pengurus");
  for (const p of pengurusList) {
    addUserNotification(p, `Konfirmasi scan QR sedekah dari ${state.currentUser.name} (${state.currentUser.username || state.currentUser.email}).`);
    await persistUser(p);
  }
  renderBellBadge();
  alert("Konfirmasi scan QR sedekah dikirim ke Pengurus! Poin ditambahkan oleh Akun Ghost.");
};

window.openSedekahModal = () => {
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
};

document.getElementById("close-sedekah-modal").addEventListener("click", () => document.getElementById("sedekah-modal").classList.add("hidden"));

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
  if (isCloud && db) await setDoc(doc(db, "settings", "sedekah"), state.sedekah);
  document.getElementById("sedekah-modal").classList.add("hidden");
  renderSedekah();
  alert("Data sedekah tersimpan ke Firestore!");
});

// =========================================================================
// MENU 4: DASHBOARD PERAN & AKTIVASI AKUN OLEH PENGURUS / CEO / GHOST
// =========================================================================
function generateSpeakerPdfBlobUrl(sp) {
  const pdf = [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length 210 >> stream\nBT /F1 13 Tf 50 730 Td (BIODATA PEMATERI) Tj 0 -22 Td /F1 10 Tf (Acara: ${sp.eventTitle.replace(/[()]/g, "")}) Tj 0 -16 Td (Pemateri: ${sp.speakerName.replace(/[()]/g, "")}) Tj 0 -16 Td (Tema: ${sp.theme.replace(/[()]/g, "")}) Tj ET\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "xref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n390\n%%EOF"
  ].join("\n");
  return "data:application/pdf;base64," + btoa(unescape(encodeURIComponent(pdf)));
}

function renderRoleDashboard() {
  const u = state.currentUser;
  if (!hasRoleMenu4(u)) return;

  const isGhost = u.role === "ghost";
  const isCeo = u.role === "ceo";
  const isPengurus = u.role === "pengurus";
  const isHumas = u.role === "divisi_humas";
  const isAcara = u.role === "divisi_acara";

  document.getElementById("role-dashboard-title").textContent = isGhost ? "Dashboard Pengelola" : `Dashboard ${u.divisi}`;

  document.getElementById("activity-dashboard-panel").classList.toggle("hidden", !(isPengurus || isCeo));
  document.getElementById("suggestions-pdf-panel").classList.toggle("hidden", !(isGhost || isCeo || isPengurus));
  document.getElementById("humas-panel").classList.toggle("hidden", !(isGhost || isCeo || isHumas));
  document.getElementById("acara-speaker-pdf-panel").classList.toggle("hidden", !(isGhost || isCeo || isPengurus || isAcara));
  document.getElementById("pengurus-create-member-panel").classList.toggle("hidden", !(isGhost || isCeo || isPengurus));
  document.getElementById("ceo-cover-panel").classList.toggle("hidden", !(isGhost || isCeo));
  document.getElementById("unlock-requests-panel").classList.toggle("hidden", !(isGhost || isCeo || isPengurus));
  document.getElementById("ghost-level-point-panel").classList.toggle("hidden", !isGhost);
  document.getElementById("user-management-panel").classList.toggle("hidden", !(isGhost || isCeo || isPengurus));

  if (isPengurus || isCeo) {
    const targets = state.users.filter((x) => x.role !== "ghost" && !x.blocked);
    document.getElementById("activity-metrics-list").innerHTML = targets
      .map((t) => {
        const accCount = state.attendances.filter((a) => a.userId === t.id && a.status === "approved").length;
        const lvCount = state.leaveRequests.filter((l) => l.userId === t.id).length;
        const lvlTxt = hasLevelField(t) ? ` • Lv.${t.level || 1}` : "";
        return `
          <div class="req-item">
            <strong>${escapeHtml(t.name)}</strong> <span class="role-badge">${escapeHtml(t.divisi)}</span>
            <div class="muted-sm mt-1">Hadir (ACC): ${accCount} • Izin: ${lvCount} • Poin: ${t.points || 0}${lvlTxt}</div>
          </div>
        `;
      })
      .join("");
  }

  document.getElementById("suggestions-list-preview").innerHTML = state.suggestions.length
    ? state.suggestions.map((s) => `<div class="req-item"><strong>${escapeHtml(s.title)}</strong> <small class="muted-sm">(${escapeHtml(s.author)})</small><p class="muted-sm mt-1">${escapeHtml(s.body)}</p></div>`).join("")
    : `<p class="muted-sm">Belum ada saran masuk.</p>`;

  document.getElementById("speaker-pdf-list").innerHTML = state.speakerPdfs.length
    ? state.speakerPdfs
        .map(
          (sp) => `
        <div class="req-item">
          <strong>${escapeHtml(sp.eventTitle)}</strong> — ${escapeHtml(sp.speakerName)}
          <div class="muted-sm">Tema: ${escapeHtml(sp.theme)}</div>
          <a href="${generateSpeakerPdfBlobUrl(sp)}" download="Biodata_${escapeHtml(sp.speakerName)}.pdf" class="btn-sm btn-approve mt-1" style="display:inline-block;text-decoration:none;">Unduh PDF</a>
        </div>
      `
        )
        .join("")
    : `<p class="muted-sm">Belum ada biodata pemateri.</p>`;

  document.getElementById("unlock-requests-list").innerHTML = state.unlockRequests.length
    ? state.unlockRequests
        .map((r) => {
          const acc = r.account || r.email;
          return `
            <div class="req-item">
              <strong>${escapeHtml(r.name)}</strong> (${escapeHtml(acc)}) • ${escapeHtml(r.status)}
              ${r.status === "pending" ? `<br/><button class="btn-sm btn-approve mt-1" onclick="approveUnlock('${escapeHtml(r.id)}', '${escapeHtml(acc).replace(/'/g, "\\'")}')">Setujui Reset</button>` : ""}
            </div>
          `;
        })
        .join("")
    : `<p class="muted-sm">Tidak ada permintaan buka kunci.</p>`;

  if (isGhost) {
    const nonGhost = state.users.filter((x) => x.role !== "ghost");
    document.getElementById("ghost-controls-list").innerHTML = nonGhost
      .map((t) => {
        const canLvl = hasLevelField(t);
        return `
          <div class="req-item">
            <strong>${escapeHtml(t.name)}</strong> <span class="role-badge">${escapeHtml(t.divisi)}</span>
            <div class="muted-sm">Poin: <strong>${t.points || 0}</strong> ${canLvl ? `• Level: <strong>${t.level || 1}</strong>` : "(Tanpa Level)"}</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
              <button class="btn-sm btn-approve" onclick="ghostAdjustPoints('${escapeHtml(t.id)}', 10)">+10 Poin</button>
              <button class="btn-sm btn-reject" onclick="ghostAdjustPoints('${escapeHtml(t.id)}', -10)">-10 Poin</button>
              ${
                canLvl
                  ? `<button class="btn-sm btn-outline-gold" onclick="ghostAdjustLevel('${escapeHtml(t.id)}', 1)">+1 Level</button>
                     <button class="btn-sm btn-danger" onclick="ghostAdjustLevel('${escapeHtml(t.id)}', -1)">-1 Level</button>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");
  }

  const listedUsers = state.users.filter((x) => x.role !== "ghost");
  document.getElementById("registered-users-list").innerHTML = listedUsers
    .map((t) => {
      const lvlBadge = hasLevelField(t) ? `<span class="level-badge">Lv.${t.level || 1}</span>` : "";
      return `
        <div class="user-row-card">
          <strong>${escapeHtml(t.name)}</strong> <span class="role-badge">${escapeHtml(t.divisi)}</span> ${lvlBadge}
          <div class="muted-sm">${escapeHtml(t.phone || t.email)} • ${t.points || 0} Poin</div>
          <div class="muted-sm">Status: ${t.blocked ? "Diblokir" : "Aktif"}</div>
          ${
            canManageUsers(u)
              ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                  <button class="btn-sm btn-outline-gold" onclick="changeUserLabel('${escapeHtml(t.id)}')">Ubah Label</button>
                  <button class="btn-sm btn-danger" onclick="kickOrBlockUser('${escapeHtml(t.id)}', 'kick')">Kick</button>
                  <button class="btn-sm btn-danger" onclick="kickOrBlockUser('${escapeHtml(t.id)}', 'block')">${t.blocked ? "Buka Blokir" : "Blokir"}</button>
                </div>`
              : ""
          }
        </div>
      `;
    })
    .join("");
}

window.ghostAdjustPoints = async (uid, delta) => {
  if (state.currentUser?.role !== "ghost") return;
  const t = state.users.find((x) => x.id === uid);
  if (!t) return;
  t.points = Math.max(0, (t.points || 0) + delta);
  addUserNotification(t, `Poin Anda diperbarui (${delta >= 0 ? "+" : ""}${delta} poin). Total: ${t.points} poin.`);
  await persistUser(t);
  renderAll();
};

window.ghostAdjustLevel = async (uid, delta) => {
  if (state.currentUser?.role !== "ghost") return;
  const t = state.users.find((x) => x.id === uid);
  if (!t || !hasLevelField(t)) return;
  t.level = Math.max(1, (t.level || 1) + delta);
  addUserNotification(t, `Level Anda diperbarui menjadi Level ${t.level}.`);
  await persistUser(t);
  renderAll();
};

document.getElementById("humas-speaker-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.currentUser || !["ghost", "ceo", "divisi_humas"].includes(state.currentUser.role)) return;
  const sp = {
    id: "sp-" + Date.now(),
    eventTitle: document.getElementById("humas-event-title").value.trim(),
    speakerName: document.getElementById("humas-speaker-name").value.trim(),
    theme: document.getElementById("humas-event-theme").value.trim(),
    bio: document.getElementById("humas-speaker-bio").value.trim()
  };
  state.speakerPdfs.unshift(sp);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "speakerPdfs", sp.id), sp);
  e.target.reset();
  renderRoleDashboard();
  alert("Biodata pemateri disimpan & PDF siap diunduh Divisi Acara.");
});

document.getElementById("pengurus-create-member-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!canManageUsers(state.currentUser)) return;
  const name = document.getElementById("pm-name").value.trim();
  const rawUn = document.getElementById("pm-username").value.trim().replace(/^@+/, "");
  const contact = document.getElementById("pm-contact").value.trim();
  const pass = document.getElementById("pm-pass").value;
  const labelDivisi = document.getElementById("pm-label").value;
  const ig = document.getElementById("pm-ig").value.trim();

  const isEmail = contact.includes("@");
  const normEmail = isEmail ? contact.toLowerCase() : `${contact.replace(/\D/g, "")}@member.asysyura.id`;
  const role = mapRoleFromDivision(labelDivisi);
  const isMember = role === "member";

  const newUser = {
    id: "usr-" + Date.now(),
    name,
    username: "@" + (rawUn || name.toLowerCase().replace(/\W+/g, "_")),
    email: normEmail,
    phone: isEmail ? "" : contact,
    passwordHash: await hashPassword(pass),
    role,
    divisi: labelDivisi,
    ig: ig || "https://instagram.com",
    bio: `Anggota ${labelDivisi}`,
    avatar: defaultAvatar(name),
    points: isMember ? 50 : 100,
    levelProgress: 0,
    ...(hasLevelField({ role }) ? { level: 1 } : {}),
    ownedItems: [],
    equippedBorder: "",
    equippedNameStyle: "",
    equippedTheme: "theme-emerald-gold",
    equippedChatTheme: "chat-theme-emerald",
    equippedIgBtn: "ig-btn-standard",
    notifications: [{ id: "n-" + Date.now(), text: `Akun diaktifkan (${labelDivisi}). Poin awal: ${isMember ? 50 : 100}.`, time: new Date().toLocaleString("id-ID") }],
    unreadNotifs: 1,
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
  alert(`Akun ${name} (${labelDivisi}) berhasil diaktifkan.`);
});

window.changeUserLabel = async (uid) => {
  if (!canManageUsers(state.currentUser)) return;
  const t = state.users.find((x) => x.id === uid && x.role !== "ghost");
  if (!t) return;
  const next = prompt("Label baru (Member, Divisi Acara, Divisi Humas, Divisi Editing, Pengurus, CEO/Founder):", t.divisi);
  if (!next || !next.trim()) return;
  t.divisi = next.trim();
  t.role = mapRoleFromDivision(t.divisi);
  if (!hasLevelField(t)) delete t.level;
  else if (!t.level) t.level = 1;
  await persistUser(t);
  renderAll();
};

window.kickOrBlockUser = async (uid, action) => {
  if (!canManageUsers(state.currentUser)) return;
  const t = state.users.find((x) => x.id === uid && x.role !== "ghost");
  if (!t) return;
  if (action === "kick") {
    if (!confirm(`Hapus/kick akun ${t.name}?`)) return;
    state.users = state.users.filter((x) => x.id !== uid);
    saveLocalState();
    if (isCloud && db) await deleteDoc(doc(db, "users", uid));
  } else {
    t.blocked = !t.blocked;
    await persistUser(t);
  }
  renderAll();
};

window.approveUnlock = async (reqId, acc) => {
  if (!canManageUsers(state.currentUser)) return;
  const req = state.unlockRequests.find((x) => x.id === reqId);
  if (req) req.status = "approved";
  const t = findUser(acc);
  if (t && t.role !== "ghost") {
    t.allowDirectReset = true;
    t.unlockRequested = false;
    await persistUser(t);
  }
  saveLocalState();
  if (isCloud && db) await updateDoc(doc(db, "unlockRequests", reqId), { status: "approved" });
  renderRoleDashboard();
};

document.getElementById("hero-cover-input").addEventListener("change", async (e) => {
  if (!state.currentUser || !["ghost", "ceo"].includes(state.currentUser.role)) return;
  const file = e.target.files[0];
  if (!file) return;
  state.heroCover = await compressImageFile(file, 1000, 0.72);
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "settings", "siteConfig"), { heroCover: state.heroCover });
  applyHeroCover();
  alert("Foto sampul web diperbarui untuk semua akun.");
});

document.getElementById("reset-hero-cover-btn").addEventListener("click", async () => {
  if (!state.currentUser || !["ghost", "ceo"].includes(state.currentUser.role)) return;
  state.heroCover = "";
  saveLocalState();
  if (isCloud && db) await setDoc(doc(db, "settings", "siteConfig"), { heroCover: "" });
  applyHeroCover();
  alert("Sampul web dikembalikan ke default.");
});

window.openLightboxImg = (src, caption = "") => {
  document.getElementById("lightbox-img").src = src;
  document.getElementById("lightbox-caption").textContent = caption;
  document.getElementById("lightbox").classList.remove("hidden");
};
document.getElementById("close-lightbox").addEventListener("click", () => document.getElementById("lightbox").classList.add("hidden"));
document.getElementById("menu-toggle").addEventListener("click", () => document.getElementById("nav-links").classList.toggle("open"));

loadAllData();
