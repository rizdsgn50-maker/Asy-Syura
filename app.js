import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================================
// KONFIGURASI BACKEND FIREBASE (Ganti dengan config proyek Firebase kamu)
// =========================================================================
const firebaseConfig = {
  apiKey: "ISI_API_KEY_KAMU",
  authDomain: "ISI_PROJECT_ID.firebaseapp.com",
  projectId: "ISI_PROJECT_ID",
  storageBucket: "ISI_PROJECT_ID.appspot.com",
  messagingSenderId: "ISI_SENDER_ID",
  appId: "ISI_APP_ID"
};

// PIN Pengurus untuk keamanan upload & hapus dokumentasi
const ADMIN_PIN = "1234";

// Cek apakah Firebase sudah dikonfigurasi atau masih mode demo lokal
const isFirebaseConfigured = firebaseConfig.apiKey !== "ISI_API_KEY_KAMU";
let db = null;

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

// =========================================================================
// INISIALISASI UI & IKON
// =========================================================================
lucide.createIcons();

// Toggle Menu Mobile
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

// Scroll Reveal Observer
const revealElements = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
      }
    });
  },
  { threshold: 0.12 }
);
revealElements.forEach((el) => observer.observe(el));

// =========================================================================
// LOGIKA MODAL UPLOAD & LIGHTBOX
// =========================================================================
const uploadModal = document.getElementById("upload-modal");
const openBtns = [
  document.getElementById("open-upload-modal"),
  document.getElementById("open-upload-modal-2")
];
const closeUploadBtn = document.getElementById("close-upload-modal");

openBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    uploadModal.classList.remove("hidden");
    navLinks.classList.remove("open");
  });
});

closeUploadBtn.addEventListener("click", () => {
  uploadModal.classList.add("hidden");
});

// Preview & Kompresi Gambar Otomatis (Agar ringan di HP & Firestore)
const imageInput = document.getElementById("kajian-image");
const previewBox = document.getElementById("image-preview-box");
const previewImg = document.getElementById("image-preview");
let compressedBase64Image = "";

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxWidth = 800; // Resolusi optimal untuk web & mobile
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Kompresi ke JPEG kualitas 75%
      compressedBase64Image = canvas.toDataURL("image/jpeg", 0.75);
      previewImg.src = compressedBase64Image;
      previewBox.classList.remove("hidden");
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

// =========================================================================
// BACKEND CRUD: SIMPAN, AMBIL, FILTER & HAPUS DOKUMENTASI
// =========================================================================
const galleryContainer = document.getElementById("gallery-container");
const uploadForm = document.getElementById("upload-form");
const submitBtn = document.getElementById("submit-btn");

let allDocs = [];
let currentFilter = "all";

// Data bawaan awal jika database masih kosong
const defaultDocs = [
  {
    id: "sample-1",
    title: "Kajian Umum Rutinan: Menggapai Keberkahan Ilmu",
    speaker: "Ustadzah Annisa Azizah",
    category: "Kajian Umum",
    date: "2026-11-27",
    description: "Pembahasan adab menuntut ilmu di era digital dan menjaga keikhlasan niat dalam bermajelis.",
    imageUrl: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "sample-2",
    title: "Ngaji Kitab Ta'lim Muta'allim",
    speaker: "Dewan Masyayikh Asy-Syura",
    category: "Kitab Kuning",
    date: "2026-12-01",
    description: "Kajian mingguan membahas fasal memilih guru, teman belajar, dan ketekunan santri.",
    imageUrl: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80"
  }
];

async function fetchDocumentations() {
  galleryContainer.innerHTML = `<div class="loading-state">Memuat dokumentasi...</div>`;

  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, "kajian_docs"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      allDocs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (allDocs.length === 0) allDocs = defaultDocs;
    } catch (err) {
      console.error("Gagal memuat dari Firebase:", err);
      allDocs = defaultDocs;
    }
  } else {
    // Mode penyimpanan lokal browser (sebelum Firebase diisi)
    const saved = JSON.parse(localStorage.getItem("asysyura_docs") || "null");
    allDocs = saved && saved.length > 0 ? saved : defaultDocs;
  }

  renderGallery();
}

function renderGallery() {
  const filtered =
    currentFilter === "all"
      ? allDocs
      : allDocs.filter((item) => item.category === currentFilter);

  if (filtered.length === 0) {
    galleryContainer.innerHTML = `<p style="color:var(--text-muted)">Belum ada dokumentasi pada kategori ini.</p>`;
    return;
  }

  galleryContainer.innerHTML = filtered
    .map(
      (item) => `
      <article class="doc-card glass-card">
        <div class="doc-thumb" onclick="openLightbox('${item.id}')">
          <span class="doc-category">${item.category}</span>
          <img src="${item.imageUrl}" alt="${item.title}" loading="lazy" />
        </div>
        <div class="doc-body">
          <div class="doc-meta">${item.date} • ${item.speaker}</div>
          <h4>${item.title}</h4>
          <p>${item.description || "Dokumentasi kegiatan majelis rutin Asy-Syura."}</p>
          <div class="doc-footer">
            <span>Majelis Asy-Syura</span>
            ${
              !item.id.startsWith("sample-")
                ? `<button class="btn-delete" onclick="deleteDocItem('${item.id}')">Hapus</button>`
                : `<span>Arsip Contoh</span>`
            }
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// Submit Upload Dokumentasi
uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const pin = document.getElementById("admin-pin").value;
  if (pin !== ADMIN_PIN) {
    alert("PIN Pengurus salah! Silakan cek kembali.");
    return;
  }

  if (!compressedBase64Image) {
    alert("Silakan pilih foto dokumentasi terlebih dahulu.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Menyimpan...";

  const newDoc = {
    title: document.getElementById("kajian-title").value.trim(),
    speaker: document.getElementById("kajian-speaker").value.trim(),
    category: document.getElementById("kajian-category").value,
    date: document.getElementById("kajian-date").value,
    description: document.getElementById("kajian-desc").value.trim(),
    imageUrl: compressedBase64Image,
    createdAt: Date.now()
  };

  try {
    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, "kajian_docs"), newDoc);
    } else {
      const currentLocal = JSON.parse(localStorage.getItem("asysyura_docs") || "[]");
      newDoc.id = "local-" + Date.now();
      currentLocal.unshift(newDoc);
      localStorage.setItem("asysyura_docs", JSON.stringify(currentLocal));
    }

    uploadForm.reset();
    previewBox.classList.add("hidden");
    compressedBase64Image = "";
    uploadModal.classList.add("hidden");
    await fetchDocumentations();
    alert("Dokumentasi kajian berhasil dipublikasikan!");
  } catch (err) {
    alert("Terjadi kesalahan saat mengupload: " + err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Simpan & Publikasikan";
  }
});

// Hapus Dokumentasi
window.deleteDocItem = async (id) => {
  const pin = prompt("Masukkan PIN Pengurus untuk menghapus:");
  if (pin !== ADMIN_PIN) {
    alert("PIN salah!");
    return;
  }

  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, "kajian_docs", id));
  } else {
    const currentLocal = JSON.parse(localStorage.getItem("asysyura_docs") || "[]");
    const updated = currentLocal.filter((item) => item.id !== id);
    localStorage.setItem("asysyura_docs", JSON.stringify(updated));
  }
  await fetchDocumentations();
};

// Filter Kategori
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderGallery();
  });
});

// Lightbox Preview
const lightbox = document.getElementById("lightbox");
window.openLightbox = (id) => {
  const item = allDocs.find((d) => d.id === id);
  if (!item) return;
  document.getElementById("lightbox-img").src = item.imageUrl;
  document.getElementById("lightbox-title").textContent = item.title;
  document.getElementById("lightbox-meta").textContent = `${item.date} | Pemateri: ${item.speaker}`;
  lightbox.classList.remove("hidden");
};

document.getElementById("close-lightbox").addEventListener("click", () => {
  lightbox.classList.add("hidden");
});

// Jalankan saat halaman dimuat
fetchDocumentations();
