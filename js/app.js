const PRODUCTS = [
    { id: "ninja-h2", name: "Kawasaki Ninja H2", category: "Sport", price: 1250000, engine: "998 cc", gear: "6 vites", fuel: "Benzin", image: "images/ninja-h2.webp", badge: "Premium sport" },
    { id: "blue-naked", name: "Yamaha MT Serisi", category: "Naked", price: 245000, engine: "321 cc", gear: "6 vites", fuel: "Benzin", image: "images/blue-naked.webp", badge: "Şehir & performans" },
    { id: "classic-125", name: "Klasik 125", category: "Klasik", price: 68500, engine: "125 cc", gear: "5 vites", fuel: "Benzin", image: "images/classic-125.webp", badge: "Klasik tarz" },
    { id: "ninja-650", name: "Kawasaki Ninja 650", category: "Sport", price: 490000, engine: "649 cc", gear: "6 vites", fuel: "Benzin", image: "images/ninja-650.webp", badge: "Sport touring" },
    { id: "carbon-sport", name: "Karbon Sport Özel", category: "Sport", price: 1850000, engine: "1000 cc sınıfı", gear: "6 vites", fuel: "Benzin", image: "images/carbon-sport.webp", badge: "Özel tasarım" },
    { id: "retro-scooter", name: "Retro 50 Scooter", category: "Scooter", price: 85000, engine: "50 cc", gear: "Otomatik", fuel: "Benzin", image: "images/retro-scooter.webp", badge: "Pratik şehir içi" }
];
const money = value => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(value);
const getCart = () => { try { return JSON.parse(localStorage.getItem("algul_cart") || "[]"); } catch { return []; } };
const saveCart = cart => { localStorage.setItem("algul_cart", JSON.stringify(cart)); updateHeaderCount(); };
const findProduct = id => PRODUCTS.find(p => p.id === id);
function updateHeaderCount() {
    const count = getCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll("#header-cart-count").forEach(el => el.textContent = count);
}
function productCard(p) {
    return `<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.badge}</span></div><div class="product-info"><div class="product-category">${p.category}</div><h3>${p.name}</h3><div class="product-specs"><span>${p.engine}</span><span>${p.gear}</span><span>${p.fuel}</span></div><div class="product-bottom"><div class="product-price">${money(p.price)}<small>Örnek satış fiyatı</small></div><button class="add-button" data-add="${p.id}" aria-label="${p.name} sepete ekle">+</button></div></div></article>`;
}
function addToCart(id) {
    const product = findProduct(id); if (!product) return;
    const cart = getCart(); const item = cart.find(x => x.id === id);
    if (item) item.qty += 1; else cart.push({ id, qty: 1 });
    saveCart(cart);
    const button = document.querySelector(`[data-add="${id}"]`);
    if (button) { button.textContent = "✓"; setTimeout(() => button.textContent = "+", 900); }
}
function bindAddButtons() { document.querySelectorAll("[data-add]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.add))); }
function renderFeatured() {
    const target = document.getElementById("featured-products"); if (!target) return;
    target.innerHTML = PRODUCTS.slice(0, 3).map(productCard).join(""); bindAddButtons();
}
function renderCatalog() {
    const target = document.getElementById("product-list"); if (!target) return;
    const search = (document.getElementById("product-search")?.value || "").toLocaleLowerCase("tr-TR");
    const category = document.getElementById("product-category")?.value || "all";
    const sort = document.getElementById("product-sort")?.value || "recommended";
    let items = PRODUCTS.filter(p => (p.name + " " + p.category + " " + p.engine).toLocaleLowerCase("tr-TR").includes(search) && (category === "all" || p.category === category));
    if (sort === "price-low") items.sort((a, b) => a.price - b.price);
    if (sort === "price-high") items.sort((a, b) => b.price - a.price);
    target.innerHTML = items.map(productCard).join("");
    const count = document.getElementById("product-count"); if (count) count.textContent = `${items.length} motosiklet listeleniyor`;
    document.getElementById("product-empty")?.classList.toggle("hidden", items.length !== 0);
    bindAddButtons();
}
function renderCart() {
    const target = document.getElementById("cart-items"); if (!target) return;
    const cart = getCart().filter(item => findProduct(item.id));
    const empty = document.getElementById("cart-empty"); empty?.classList.toggle("hidden", cart.length > 0);
    target.innerHTML = cart.map(item => {
        const p = findProduct(item.id); return `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><h3>${p.name}</h3><p>${p.category} · ${p.engine} · Adet: ${item.qty}</p><button class="remove-item" data-remove="${p.id}">Sepetten kaldır</button></div><div class="cart-item-price">${money(p.price * item.qty)}</div></div>`;
    }).join("");
    target.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => { saveCart(getCart().filter(x => x.id !== btn.dataset.remove)); renderCart(); }));
    const count = cart.reduce((s, x) => s + x.qty, 0), total = cart.reduce((s, x) => s + findProduct(x.id).price * x.qty, 0);
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set("cart-count", count); set("cart-subtotal", money(total)); set("cart-total", money(total));
}
function renderCheckoutSummary() {
    const target = document.getElementById("checkout-summary"); if (!target) return;
    const cart = getCart().filter(item => findProduct(item.id));
    target.innerHTML = cart.map(item => { const p = findProduct(item.id); return `<div class="checkout-product-row"><img src="${p.image}" alt="${p.name}" class="checkout-product-image"><div class="checkout-product-info"><strong>${p.name}</strong><small>${p.category} · ${p.engine} · Adet: ${item.qty}</small></div><b class="checkout-product-price">${money(p.price * item.qty)}</b></div>`; }).join("");
    const total = cart.reduce((s, x) => s + findProduct(x.id).price * x.qty, 0);
    const el = document.getElementById("checkout-total"); if (el) el.textContent = money(total);
}
document.addEventListener("DOMContentLoaded", () => {
    updateHeaderCount(); renderFeatured(); renderCatalog(); renderCart(); renderCheckoutSummary();
    const toggle = document.querySelector(".menu-toggle"), links = document.querySelector(".nav-links");
    toggle?.addEventListener("click", () => { const open = links.classList.toggle("open"); toggle.setAttribute("aria-expanded", String(open)); });
    ["product-search", "product-category", "product-sort"].forEach(id => document.getElementById(id)?.addEventListener(id === "product-search" ? "input" : "change", renderCatalog));
    const contact = document.getElementById("contact-form");
    contact?.addEventListener("submit", event => { event.preventDefault(); if (contact.checkValidity()) { document.getElementById("contact-feedback").textContent = "Formunuz hazırlandı. Bu sürümde mesaj işletmeye gönderilmez."; contact.reset(); } });
    const checkout = document.getElementById("checkout-form");
    checkout?.addEventListener("submit", event => {
        event.preventDefault();
        const feedback = document.getElementById("checkout-feedback");
        if (getCart().length === 0) { feedback.textContent = "Sepetiniz boş. Önce katalogdan ürün ekleyin."; return; }
        if (!checkout.checkValidity()) { checkout.reportValidity(); return; }
        feedback.textContent = "";
        document.getElementById("order-success")?.classList.remove("hidden");
        saveCart([]);
        renderCart(); renderCheckoutSummary();
    });
});
