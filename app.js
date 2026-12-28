import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 1. Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyBAtCevDa0j0ghSSJdczMQZgSVkPhE620k",
  authDomain: "senior2junior-1e782.firebaseapp.com",
  projectId: "senior2junior-1e782",
  storageBucket: "senior2junior-1e782.firebasestorage.app",
  messagingSenderId: "1089002245998",
  appId: "1:1089002245998:web:502369e15cd53f4b383b7f"
};

// 2. Initialize Firebase & Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const itemsCol = collection(db, "items");

// 3. State & DOM Elements
let items = [];
let activeCategory = "All";

const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryChips = document.querySelectorAll(".chip");
const sellModal = document.getElementById("sellModal");
const openSellModal = document.getElementById("openSellModal");
const closeSellModal = document.getElementById("closeSellModal");
const sellForm = document.getElementById("sellForm");

// 4. Real-Time Listener (Database-la item add aana udane live-ah update aagum)
const q = query(itemsCol, orderBy("createdAt", "desc"));
onSnapshot(
  q,
  (snapshot) => {
    items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    renderItems();
  },
  (error) => {
    console.error("Firestore error:", error);
    itemsGrid.innerHTML = `<p style="color:#ef4444; grid-column:1/-1; text-align:center; padding:24px 0;">Database connect aagala. Console (F12) error check pannu.</p>`;
  }
);

// 5. Render Items
function renderItems() {
  const searchTerm = searchInput.value.toLowerCase().trim();

  const filtered = items.filter((item) => {
    const matchCategory = activeCategory === "All" || item.category === activeCategory;
    const matchSearch =
      item.title.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm) ||
      item.seller.toLowerCase().includes(searchTerm);
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    itemsGrid.innerHTML = `<p style="color:#64748b; grid-column:1/-1; text-align:center; padding:24px 0;">No items yet. Click "+ Sell Item" to post the first ad!</p>`;
    return;
  }

  itemsGrid.innerHTML = filtered
    .map((item) => {
      const placeholderImg =
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&q=80";
      const imgUrl = item.image && item.image.trim() !== "" ? item.image : placeholderImg;

      const whatsappText = encodeURIComponent(
        `Hi ${item.seller.split("-")[0].trim()}, I'm interested in your "${item.title}" (₹${item.price}) listed on Senior2Junior!`
      );
      const whatsappLink = `https://wa.me/91${item.phone}?text=${whatsappText}`;

      return `
        <article class="card">
          <img src="${imgUrl}" alt="${item.title}" loading="lazy" />
          <div class="card-body">
            <div class="card-meta">
              <span>${item.category}</span>
              <span>${item.condition}</span>
            </div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-price">₹${item.price}</p>
            <p class="card-seller">By ${item.seller}</p>
            <a href="${whatsappLink}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp">
              Chat on WhatsApp
            </a>
          </div>
        </article>
      `;
    })
    .join("");
}

// 6. Category & Search Listeners
categoryChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    categoryChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.category;
    renderItems();
  });
});

searchInput.addEventListener("input", renderItems);

// 7. Modal Controls
openSellModal.addEventListener("click", () => sellModal.classList.remove("hidden"));
closeSellModal.addEventListener("click", () => sellModal.classList.add("hidden"));
sellModal.addEventListener("click", (e) => {
  if (e.target === sellModal) sellModal.classList.add("hidden");
});

// 8. Submit New Item to Firestore
sellForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const submitBtn = sellForm.querySelector(".btn-submit");
  submitBtn.disabled = true;
  submitBtn.textContent = "Posting...";

  try {
    await addDoc(itemsCol, {
      title: document.getElementById("itemTitle").value.trim(),
      price: Number(document.getElementById("itemPrice").value),
      category: document.getElementById("itemCategory").value,
      condition: document.getElementById("itemCondition").value,
      seller: document.getElementById("sellerName").value.trim(),
      phone: document.getElementById("sellerPhone").value.trim(),
      image: document.getElementById("itemImage").value.trim(),
      desc: document.getElementById("itemDesc").value.trim(),
      createdAt: serverTimestamp()
    });

    sellForm.reset();
    sellModal.classList.add("hidden");
  } catch (err) {
    console.error("Add item error:", err);
    alert("Item post panna mudiyala. Console (F12) check pannu.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Post Ad Now";
  }
});
