const STORAGE_KEY = "athar-store-v1";

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `athar-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const seedData = {
  products: [
    {
      id: makeId(),
      name: "Olive Leaf Soap",
      category: "Soap",
      price: 9,
      stock: 36,
      image: "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=900&q=80",
      ingredients: "Olive oil, laurel oil, rosemary leaf",
      description: "A gentle bar for daily cleansing with a fresh botanical finish."
    },
    {
      id: makeId(),
      name: "Aloe Skin Cream",
      category: "Skin Cream",
      price: 18,
      stock: 22,
      image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
      ingredients: "Aloe vera, shea butter, vitamin E",
      description: "A soft cream for everyday moisture and a calm skin feel."
    },
    {
      id: makeId(),
      name: "Argan Hair Oil",
      category: "Hair Oil",
      price: 24,
      stock: 18,
      image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80",
      ingredients: "Argan oil, jojoba oil, rosemary",
      description: "A nourishing oil for shine, softness, and dry hair ends."
    },
    {
      id: makeId(),
      name: "Rose Body Oil",
      category: "Body Oil",
      price: 21,
      stock: 16,
      image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80",
      ingredients: "Sweet almond oil, rose extract, calendula",
      description: "A silky body oil with a soft floral scent and smooth finish."
    },
    {
      id: makeId(),
      name: "Cedar Bloom Perfume",
      category: "Perfume",
      price: 34,
      stock: 12,
      image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
      ingredients: "Cedarwood, citrus peel, white florals",
      description: "A refined natural scent with green woods and bright flowers."
    },
    {
      id: makeId(),
      name: "Herbal Skin Oil",
      category: "Skin Oil",
      price: 20,
      stock: 20,
      image: "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80",
      ingredients: "Grapeseed oil, chamomile, lavender",
      description: "A light oil for a healthy glow after showering or cleansing."
    }
  ],
  offers: [
    { id: makeId(), title: "Green Ritual", discount: 12, category: "Skin Cream", code: "GREEN12" }
  ],
  orders: [],
  cart: []
};

let state = loadState();

const productGrid = document.querySelector("#productGrid");
const categoryFilter = document.querySelector("#categoryFilter");
const searchInput = document.querySelector("#searchInput");
const cartDrawer = document.querySelector("#cartDrawer");
const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const productForm = document.querySelector("#productForm");
const offerForm = document.querySelector("#offerForm");
const lookupPhone = document.querySelector("#lookupPhone");
const customerOrderList = document.querySelector("#customerOrderList");
const orderDayFilter = document.querySelector("#orderDayFilter");
const orderMonthFilter = document.querySelector("#orderMonthFilter");

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return cloneSeed();
  try {
    return JSON.parse(stored);
  } catch {
    return cloneSeed();
  }
}

function cloneSeed() {
  return JSON.parse(JSON.stringify(seedData));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

function normalizePhone(phone) {
  return phone.replace(/\D/g, "");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function activeOfferFor(product) {
  return state.offers.find((offer) => offer.category.toLowerCase() === product.category.toLowerCase());
}

function productSalePrice(product) {
  const offer = activeOfferFor(product);
  if (!offer) return product.price;
  return Number((product.price * (1 - offer.discount / 100)).toFixed(2));
}

function renderCategories() {
  if (!categoryFilter) return;
  const selected = categoryFilter.value || "All";
  const categories = ["All", ...new Set(state.products.map((product) => product.category))];
  categoryFilter.innerHTML = categories.map((category) => {
    const label = category === "All" ? "All products" : category;
    return `<option value="${category}">${label}</option>`;
  }).join("");
  categoryFilter.value = categories.includes(selected) ? selected : "All";
}

function renderProducts() {
  if (!productGrid || !searchInput || !categoryFilter) return;
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value || "All";
  const filtered = state.products.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const haystack = `${product.name} ${product.category} ${product.ingredients} ${product.description}`.toLowerCase();
    return matchesCategory && haystack.includes(query);
  });

  productGrid.innerHTML = filtered.map((product) => {
    const offer = activeOfferFor(product);
    const salePrice = productSalePrice(product);
    const priceMarkup = offer
      ? `<span class="price">${formatMoney(salePrice)}</span><span class="pill">${offer.discount}% off</span>`
      : `<span class="price">${formatMoney(product.price)}</span>`;

    return `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}">
        <div class="product-body">
          <div class="product-meta">
            <div><span class="pill">${product.category}</span><h3>${product.name}</h3></div>
            <div>${priceMarkup}</div>
          </div>
          <p>${product.description}</p>
          <p><strong>Ingredients:</strong> ${product.ingredients}</p>
          <button class="button primary" type="button" data-add-cart="${product.id}" ${product.stock <= 0 ? "disabled" : ""}>
            ${product.stock <= 0 ? "Out of stock" : "Add to cart"}
          </button>
        </div>
      </article>
    `;
  }).join("") || `<p>No products match your search yet.</p>`;
}

function calculateCartTotal(code = "") {
  const subtotal = state.cart.reduce((sum, line) => {
    const product = state.products.find((item) => item.id === line.productId);
    return product ? sum + productSalePrice(product) * line.quantity : sum;
  }, 0);

  const offer = state.offers.find((item) => item.code.toLowerCase() === code.trim().toLowerCase());
  if (!offer) return Number(subtotal.toFixed(2));

  const matchingTotal = state.cart.reduce((sum, line) => {
    const product = state.products.find((item) => item.id === line.productId);
    if (!product || product.category.toLowerCase() !== offer.category.toLowerCase()) return sum;
    return sum + product.price * line.quantity;
  }, 0);

  return Number((subtotal - matchingTotal * (offer.discount / 100)).toFixed(2));
}

function renderCart() {
  if (!cartCount || !cartItems || !cartTotal) return;
  const count = state.cart.reduce((sum, line) => sum + line.quantity, 0);
  cartCount.textContent = count;

  if (!state.cart.length) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    cartTotal.textContent = formatMoney(0);
    return;
  }

  cartItems.innerHTML = state.cart.map((line) => {
    const product = state.products.find((item) => item.id === line.productId);
    if (!product) return "";
    return `
      <article class="cart-line">
        <header>
          <div><h3>${product.name}</h3><p>${formatMoney(productSalePrice(product))} each</p></div>
          <button class="icon-button" type="button" data-remove-cart="${product.id}">Remove</button>
        </header>
        <div class="quantity-control">
          <button type="button" data-cart-minus="${product.id}">-</button>
          <span>${line.quantity}</span>
          <button type="button" data-cart-plus="${product.id}">+</button>
        </div>
      </article>
    `;
  }).join("");

  const discountCode = document.querySelector("#discountCode")?.value || "";
  cartTotal.textContent = formatMoney(calculateCartTotal(discountCode));
}

function renderAdminProducts() {
  const adminProductList = document.querySelector("#adminProductList");
  if (!adminProductList) return;
  adminProductList.innerHTML = state.products.map((product) => `
    <article class="admin-item">
      <header>
        <div><h3>${product.name}</h3><p>${product.category} | ${formatMoney(product.price)} | ${product.stock} in stock</p></div>
        <span class="pill">${product.ingredients}</span>
      </header>
      <p>${product.description}</p>
      <div class="admin-actions">
        <button type="button" data-edit-product="${product.id}">Edit</button>
        <button class="danger" type="button" data-delete-product="${product.id}">Delete</button>
      </div>
    </article>
  `).join("");
}

function renderOrders() {
  const orderList = document.querySelector("#orderList");
  if (!orderList) return;
  const filteredOrders = filterAdminOrders();
  const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
  const pending = filteredOrders.filter((order) => order.status === "Pending").length;
  document.querySelector("#metricOrders").textContent = filteredOrders.length;
  document.querySelector("#metricRevenue").textContent = formatMoney(totalRevenue);
  document.querySelector("#metricPending").textContent = pending;

  orderList.innerHTML = filteredOrders.map((order) => `
    <article class="admin-item">
      <header>
        <div><h3>Order ${order.id.slice(0, 8).toUpperCase()}</h3><p>${order.customer.name} | ${order.customer.phone} | ${order.customer.address}</p></div>
        <span class="price">${formatMoney(order.total)}</span>
      </header>
      <p>${order.items.map((item) => `${item.quantity} x ${item.name}`).join(", ")}</p>
      <div class="admin-actions">
        <button type="button" data-order-status="${order.id}" data-status="Pending">Pending</button>
        <button type="button" data-order-status="${order.id}" data-status="Preparing">Preparing</button>
        <button type="button" data-order-status="${order.id}" data-status="Delivered">Delivered</button>
        <button class="danger" type="button" data-delete-order="${order.id}">Delete</button>
      </div>
      <span class="pill">${order.status}</span>
    </article>
  `).join("") || "<p>No orders found for this date filter.</p>";
}

function filterAdminOrders() {
  const selectedDay = orderDayFilter?.value || "";
  const selectedMonth = orderMonthFilter?.value || "";

  if (selectedDay) {
    return state.orders.filter((order) => order.createdAt.slice(0, 10) === selectedDay);
  }

  if (selectedMonth) {
    return state.orders.filter((order) => order.createdAt.slice(0, 7) === selectedMonth);
  }

  return state.orders;
}

function renderOffers() {
  const offerList = document.querySelector("#offerList");
  if (!offerList) return;
  offerList.innerHTML = state.offers.map((offer) => `
    <article class="admin-item">
      <header>
        <div><h3>${offer.title}</h3><p>${offer.discount}% discount on ${offer.category}</p></div>
        <span class="pill">${offer.code}</span>
      </header>
      <div class="admin-actions">
        <button type="button" data-edit-offer="${offer.id}">Edit</button>
        <button class="danger" type="button" data-delete-offer="${offer.id}">Delete</button>
      </div>
    </article>
  `).join("") || "<p>No offers yet.</p>";
}

function renderCustomerOrders(phone = "") {
  if (!customerOrderList || !lookupPhone) return;
  const cleanPhone = normalizePhone(phone || lookupPhone.value);
  if (!cleanPhone) {
    customerOrderList.innerHTML = "<p>Enter your phone number to view your orders.</p>";
    return;
  }

  const orders = state.orders.filter((order) => normalizePhone(order.customer.phone) === cleanPhone);
  customerOrderList.innerHTML = orders.map((order) => `
    <article class="customer-order-card">
      <header>
        <div>
          <h3>Order ${order.id.slice(0, 8).toUpperCase()}</h3>
          <p>${escapeHtml(order.customer.name)} | ${escapeHtml(order.customer.phone)} | ${escapeHtml(order.customer.address)}</p>
        </div>
        <span class="pill">${escapeHtml(order.status)}</span>
      </header>
      <div class="order-summary">
        <p><strong>Total:</strong> ${formatMoney(order.total)}</p>
        <p><strong>Placed:</strong> ${new Date(order.createdAt).toLocaleDateString("en-US")}</p>
      </div>
      <div class="customer-order-items">
        ${order.items.map((item) => `
          <div class="customer-order-item">
            <div>
              <strong>${escapeHtml(item.name)}</strong>
              <span>${formatMoney(item.price)} each</span>
            </div>
            <div class="quantity-control">
              <button type="button" data-order-item-minus="${order.id}" data-product-id="${item.productId}">-</button>
              <span>${item.quantity}</span>
              <button type="button" data-order-item-plus="${order.id}" data-product-id="${item.productId}">+</button>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="form-actions">
        <button class="button ghost" type="button" data-cancel-customer-order="${order.id}">Cancel order</button>
      </div>
    </article>
  `).join("") || "<p>No orders found for this phone number.</p>";
}

function recalculateOrderTotal(order) {
  order.total = Number(order.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
}

function updateCustomerOrderItem(orderId, productId, change) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;

  const orderItem = order.items.find((item) => item.productId === productId);
  const product = state.products.find((item) => item.id === productId);
  if (!orderItem || !product) return;

  if (change > 0) {
    if (product.stock <= 0) {
      alert("This product does not have more stock available.");
      return;
    }
    orderItem.quantity += 1;
    product.stock -= 1;
  } else {
    orderItem.quantity -= 1;
    product.stock += 1;
    if (orderItem.quantity <= 0) {
      order.items = order.items.filter((item) => item.productId !== productId);
    }
  }

  if (!order.items.length) {
    state.orders = state.orders.filter((item) => item.id !== orderId);
  } else {
    recalculateOrderTotal(order);
  }

  renderAll();
}

function renderAll() {
  renderCategories();
  renderProducts();
  renderCart();
  renderAdminProducts();
  renderOrders();
  renderOffers();
  renderCustomerOrders();
  saveState();
}

function addToCart(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product || product.stock <= 0) return;

  const line = state.cart.find((item) => item.productId === productId);
  if (line) {
    if (line.quantity < product.stock) line.quantity += 1;
  } else {
    state.cart.push({ productId, quantity: 1 });
  }

  renderAll();
}

function updateCartQuantity(productId, change) {
  const product = state.products.find((item) => item.id === productId);
  const line = state.cart.find((item) => item.productId === productId);
  if (!product || !line) return;

  line.quantity += change;
  if (line.quantity <= 0) {
    state.cart = state.cart.filter((item) => item.productId !== productId);
  }
  if (line.quantity > product.stock) {
    line.quantity = product.stock;
  }

  renderAll();
}

function fillProductForm(product) {
  if (!productForm) return;
  document.querySelector("#productId").value = product.id;
  document.querySelector("#productName").value = product.name;
  document.querySelector("#productCategory").value = product.category;
  document.querySelector("#productPrice").value = product.price;
  document.querySelector("#productStock").value = product.stock;
  document.querySelector("#productImage").value = "";
  document.querySelector("#productIngredients").value = product.ingredients;
  document.querySelector("#productDescription").value = product.description;
}

function fillOfferForm(offer) {
  if (!offerForm) return;
  document.querySelector("#offerId").value = offer.id;
  document.querySelector("#offerTitle").value = offer.title;
  document.querySelector("#offerDiscount").value = offer.discount;
  document.querySelector("#offerCategory").value = offer.category;
  document.querySelector("#offerCode").value = offer.code;
}

productGrid?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-cart]");
  if (button) addToCart(button.dataset.addCart);
});

document.querySelector("#openCart")?.addEventListener("click", () => {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
});

document.querySelector("#closeCart")?.addEventListener("click", () => {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
});

cartItems?.addEventListener("click", (event) => {
  const plus = event.target.closest("[data-cart-plus]");
  const minus = event.target.closest("[data-cart-minus]");
  const remove = event.target.closest("[data-remove-cart]");
  if (plus) updateCartQuantity(plus.dataset.cartPlus, 1);
  if (minus) updateCartQuantity(minus.dataset.cartMinus, -1);
  if (remove) {
    state.cart = state.cart.filter((line) => line.productId !== remove.dataset.removeCart);
    renderAll();
  }
});

document.querySelector("#discountCode")?.addEventListener("input", (event) => {
  cartTotal.textContent = formatMoney(calculateCartTotal(event.target.value));
});

document.querySelector("#checkoutForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.cart.length) return;

  const orderItems = state.cart.map((line) => {
    const product = state.products.find((item) => item.id === line.productId);
    return {
      productId: product.id,
      name: product.name,
      price: productSalePrice(product),
      quantity: line.quantity
    };
  });

  const order = {
    id: makeId(),
    createdAt: new Date().toISOString(),
    status: "Pending",
    customer: {
      name: document.querySelector("#customerName").value.trim(),
      phone: document.querySelector("#customerPhone").value.trim(),
      address: document.querySelector("#customerAddress").value.trim()
    },
    items: orderItems,
    total: calculateCartTotal(document.querySelector("#discountCode").value)
  };

  orderItems.forEach((line) => {
    const product = state.products.find((item) => item.id === line.productId);
    if (product) product.stock = Math.max(0, product.stock - line.quantity);
  });

  state.orders.unshift(order);
  state.cart = [];
  event.target.reset();
  cartDrawer.classList.remove("open");
  renderAll();
  alert("Order placed. You can check it from the My Orders page.");
});

productForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const productId = document.querySelector("#productId").value;
  const existingProduct = state.products.find((product) => product.id === productId);
  const imageFile = document.querySelector("#productImage").files[0];
  let productImage = existingProduct?.image || "";

  if (imageFile) {
    productImage = await readFileAsDataUrl(imageFile);
  }

  if (!productImage) {
    alert("Please upload a product image before saving.");
    return;
  }

  const payload = {
    id: productId || makeId(),
    name: document.querySelector("#productName").value.trim(),
    category: document.querySelector("#productCategory").value.trim(),
    price: Number(document.querySelector("#productPrice").value),
    stock: Number(document.querySelector("#productStock").value),
    image: productImage,
    ingredients: document.querySelector("#productIngredients").value.trim(),
    description: document.querySelector("#productDescription").value.trim()
  };

  const existingIndex = state.products.findIndex((product) => product.id === payload.id);
  if (existingIndex >= 0) state.products[existingIndex] = payload;
  else state.products.unshift(payload);

  productForm.reset();
  document.querySelector("#productId").value = "";
  renderAll();
});

document.querySelector("#resetProductForm")?.addEventListener("click", () => {
  productForm.reset();
  document.querySelector("#productId").value = "";
});

offerForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const payload = {
    id: document.querySelector("#offerId").value || makeId(),
    title: document.querySelector("#offerTitle").value.trim(),
    discount: Number(document.querySelector("#offerDiscount").value),
    category: document.querySelector("#offerCategory").value.trim(),
    code: document.querySelector("#offerCode").value.trim().toUpperCase()
  };

  const existingIndex = state.offers.findIndex((offer) => offer.id === payload.id);
  if (existingIndex >= 0) state.offers[existingIndex] = payload;
  else state.offers.unshift(payload);

  offerForm.reset();
  document.querySelector("#offerId").value = "";
  renderAll();
});

document.querySelector("#resetOfferForm")?.addEventListener("click", () => {
  offerForm.reset();
  document.querySelector("#offerId").value = "";
});

document.querySelector(".admin-tabs")?.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-admin-tab]");
  if (!tab) return;

  document.querySelectorAll(".tab").forEach((button) => button.classList.remove("active"));
  document.querySelectorAll(".admin-panel").forEach((panel) => panel.classList.remove("active"));
  tab.classList.add("active");
  document.querySelector(`#admin-${tab.dataset.adminTab}`).classList.add("active");
});

document.querySelector("#adminProductList")?.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-edit-product]");
  const remove = event.target.closest("[data-delete-product]");
  if (edit) {
    const product = state.products.find((item) => item.id === edit.dataset.editProduct);
    if (product) fillProductForm(product);
  }
  if (remove && confirm("Delete this product?")) {
    state.products = state.products.filter((item) => item.id !== remove.dataset.deleteProduct);
    state.cart = state.cart.filter((line) => line.productId !== remove.dataset.deleteProduct);
    renderAll();
  }
});

document.querySelector("#orderList")?.addEventListener("click", (event) => {
  const status = event.target.closest("[data-order-status]");
  const remove = event.target.closest("[data-delete-order]");
  if (status) {
    const order = state.orders.find((item) => item.id === status.dataset.orderStatus);
    if (order) order.status = status.dataset.status;
    renderAll();
  }
  if (remove && confirm("Delete this order?")) {
    state.orders = state.orders.filter((item) => item.id !== remove.dataset.deleteOrder);
    renderAll();
  }
});

orderDayFilter?.addEventListener("change", () => {
  if (orderDayFilter.value && orderMonthFilter) orderMonthFilter.value = "";
  renderOrders();
});

orderMonthFilter?.addEventListener("change", () => {
  if (orderMonthFilter.value && orderDayFilter) orderDayFilter.value = "";
  renderOrders();
});

document.querySelector("#clearOrderFilters")?.addEventListener("click", () => {
  if (orderDayFilter) orderDayFilter.value = "";
  if (orderMonthFilter) orderMonthFilter.value = "";
  renderOrders();
});

document.querySelector("#offerList")?.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-edit-offer]");
  const remove = event.target.closest("[data-delete-offer]");
  if (edit) {
    const offer = state.offers.find((item) => item.id === edit.dataset.editOffer);
    if (offer) fillOfferForm(offer);
  }
  if (remove && confirm("Delete this offer?")) {
    state.offers = state.offers.filter((item) => item.id !== remove.dataset.deleteOffer);
    renderAll();
  }
});

document.querySelector("#customerOrderSearch")?.addEventListener("submit", (event) => {
  event.preventDefault();
  renderCustomerOrders(lookupPhone.value);
});

customerOrderList?.addEventListener("click", (event) => {
  const plus = event.target.closest("[data-order-item-plus]");
  const minus = event.target.closest("[data-order-item-minus]");
  const button = event.target.closest("[data-cancel-customer-order]");

  if (plus) {
    updateCustomerOrderItem(plus.dataset.orderItemPlus, plus.dataset.productId, 1);
    return;
  }

  if (minus) {
    updateCustomerOrderItem(minus.dataset.orderItemMinus, minus.dataset.productId, -1);
    return;
  }

  if (!button) return;

  if (confirm("Cancel and delete this order?")) {
    state.orders = state.orders.filter((order) => order.id !== button.dataset.cancelCustomerOrder);
    renderAll();
  }
});

searchInput?.addEventListener("input", renderProducts);
categoryFilter?.addEventListener("change", renderProducts);

renderAll();
