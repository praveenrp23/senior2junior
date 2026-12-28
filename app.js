// 1. Default sample items (first time open pannumbodhu kaatum)
const defaultItems = [
  {
    id: 1,
    title: "Casio fx-991EX Scientific Calculator",
    price: 750,
    category: "Gadgets",
    condition: "Like New",
    seller: "Karthik - CSE 3rd Yr",
    phone: "9876543210",
    image: "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=600&q=80",
    desc: "Used for 2 semesters. Works perfectly with box."
  },
  {
    id: 2,
    title: "Mini Drafter + Drawing Board Clip",
    price: 400,
    category: "Lab Gear",
    condition: "Gently Used",
    seller: "Arun - Mech 2nd Yr",
    phone: "9123456780",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&q=80",
    desc: "Good condition, useful for EG lab."
  },
  {
    id: 3,
    title: "Engineering Mathematics I & II Books",
    price: 350,
    category: "Books",
    condition: "Gently Used",
    seller: "Divya - ECE 3rd Yr",
    phone: "9000012345",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80",
    desc: "Clean pages, no missing sheets."
  },
  {
    id: 4,
    title: "Prestige Electric Kettle (1.5L)",
    price: 550,
    category: "Hostel",
    condition: "Like New",
    seller: "Surya - IT 4th Yr",
    phone: "9988776655",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&q=80",
    desc: "Leaving hostel, working condition."
  }
];

// 2. Load items from localStorage (illana defaultItems use pannu)
let items = JSON.parse(localStorage.getItem("senior2junior_items")) || defaultItems;
let activeCategory = "All";

// 3. DOM Elements
const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryChips = document.querySelectorAll(".chip");
const sellModal = document.getElementById("sellModal");
const openSellModal = document.getElementById("openSellModal");
const closeSellModal = document.getElementById("closeSellModal");
const sellForm = document.getElementById("sellForm");

// 4. Render Items Function
function renderItems() {
  const query = searchInput.value.toLowerCase().trim();

  const filtered = items.filter((item) => {
    const matchCategory = activeCategory === "All" || item.category === activeCategory;
    const matchSearch =
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.seller.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    itemsGrid.innerHTML = `<p style="color:#64748b; grid-column:1/-1; text-align:center; padding:24px 0;">No items found. Try another search or post the first ad!</p>`;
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

// 5. Category Filter Click
categoryChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    categoryChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.category;
    renderItems();
  });
});

// 6. Search Input Live Filter
searchInput.addEventListener("input", renderItems);

// 7. Open / Close Modal
openSellModal.addEventListener("click", () => {
  sellModal.classList.remove("hidden");
});

closeSellModal.addEventListener("click", () => {
  sellModal.classList.add("hidden");
});

sellModal.addEventListener("click", (e) => {
  if (e.target === sellModal) {
    sellModal.classList.add("hidden");
  }
});

// 8. Submit New Item Form
sellForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const newItem = {
    id: Date.now(),
    title: document.getElementById("itemTitle").value.trim(),
    price: Number(document.getElementById("itemPrice").value),
    category: document.getElementById("itemCategory").value,
    condition: document.getElementById("itemCondition").value,
    seller: document.getElementById("sellerName").value.trim(),
    phone: document.getElementById("sellerPhone").value.trim(),
    image: document.getElementById("itemImage").value.trim(),
    desc: document.getElementById("itemDesc").value.trim()
  };

  items.unshift(newItem); // Put newest item on top
  localStorage.setItem("senior2junior_items", JSON.stringify(items));

  sellForm.reset();
  sellModal.classList.add("hidden");
  renderItems();
});

// Initial Load
renderItems();
