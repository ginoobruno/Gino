(() => {
  const STORAGE_KEY = "impetu_perfumes_seleccion_v1";

  const state = {
    filter: "Todos",
    search: "",
    cart: loadCart()
  };

  const els = {
    mesStockLabel: document.getElementById("mesStockLabel"),
    ubicacionLabel: document.getElementById("ubicacionLabel"),
    horarioLabel: document.getElementById("horarioLabel"),
    instagramLink: document.getElementById("instagramLink"),
    directWhatsappBtn: document.getElementById("directWhatsappBtn"),
    productGrid: document.getElementById("productGrid"),
    catalogMeta: document.getElementById("catalogMeta"),
    searchInput: document.getElementById("searchInput"),
    filterBtns: document.querySelectorAll(".filter-btn"),
    cartCount: document.getElementById("cartCount"),
    contactCartCount: document.getElementById("contactCartCount"),
    floatingCartBtn: document.getElementById("floatingCartBtn"),
    floatingCount: document.getElementById("floatingCount"),
    floatingTotal: document.getElementById("floatingTotal"),
    openCartBtn: document.getElementById("openCartBtn"),
    contactOpenCartBtn: document.getElementById("contactOpenCartBtn"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartDrawer: document.getElementById("cartDrawer"),
    drawerBackdrop: document.getElementById("drawerBackdrop"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    drawerFooter: document.getElementById("drawerFooter"),
    cartTotal: document.getElementById("cartTotal"),
    customerName: document.getElementById("customerName"),
    sendWhatsappBtn: document.getElementById("sendWhatsappBtn"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileNav: document.getElementById("mobileNav"),
    mobileNavLinks: document.querySelectorAll(".mobile-nav-link")
  };

  function getEffectivePrice(product) {
    if (product.precio && Number(product.precio) > 0) {
      return Number(product.precio);
    }
    if (TIENDA_CONFIG.precioPorDefecto && Number(TIENDA_CONFIG.precioPorDefecto) > 0) {
      return Number(TIENDA_CONFIG.precioPorDefecto);
    }
    return 0;
  }

  function formatPrice(amount) {
    if (!amount || amount <= 0) return "Consultar precio";
    return `${TIENDA_CONFIG.moneda}${Number(amount).toLocaleString("es-AR")}`;
  }

  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => {
        const product = PERFUMES_STOCK.find((p) => p.id === item.id);
        return product && product.disponible && item.qty > 0;
      });
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignorar si el navegador bloquea localStorage
    }
  }

  function initStoreConfig() {
    if (els.mesStockLabel) els.mesStockLabel.textContent = TIENDA_CONFIG.mesStock;
    if (els.ubicacionLabel) els.ubicacionLabel.textContent = TIENDA_CONFIG.ubicacion;
    if (els.horarioLabel) els.horarioLabel.textContent = TIENDA_CONFIG.horario;

    if (els.instagramLink) {
      els.instagramLink.href = TIENDA_CONFIG.instagram;
      els.instagramLink.textContent = TIENDA_CONFIG.instagramUsuario;
    }

    if (els.directWhatsappBtn) {
      const msg = encodeURIComponent(
        `Hola ${TIENDA_CONFIG.nombre}, quiero consultar por los extractos de ${TIENDA_CONFIG.mlPorDefecto || 60} ml en stock.`
      );
      els.directWhatsappBtn.href = `https://wa.me/${TIENDA_CONFIG.whatsapp}?text=${msg}`;
    }
  }

  function getFilteredProducts() {
    const query = state.search.trim().toLowerCase();
    return PERFUMES_STOCK.filter((item) => {
      let matchesFilter = true;
      if (state.filter === "StockInmediato") matchesFilter = Boolean(item.stockInmediato);
      else if (state.filter === "NuevosIngresos") matchesFilter = Boolean(item.nuevoIngreso);
      else if (state.filter === "LineaArabe") matchesFilter = Boolean(item.lineaArabe);
      else if (state.filter !== "Todos") matchesFilter = item.categoria === state.filter;

      if (!matchesFilter) return false;
      if (!query) return true;

      const searchable = [
        item.nombre,
        item.marca,
        item.categoria,
        item.notas || ""
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }

  function createBottlePlaceholder(nombre) {
    const safeName = escapeHtml(nombre);
    return `
      <svg viewBox="0 0 180 160" width="150" height="134" fill="none" aria-label="${safeName}">
        <rect x="74" y="14" width="32" height="20" rx="3" fill="#0B1F3A" />
        <rect x="79" y="34" width="22" height="9" rx="2" fill="#486581" />
        <rect x="46" y="43" width="88" height="104" rx="12" fill="#FFFFFF" stroke="#0B1F3A" stroke-width="2" />
        <rect x="58" y="66" width="64" height="54" rx="4" fill="#0B1F3A" />
        <text x="90" y="90" text-anchor="middle" fill="#FFFFFF" font-family="Cormorant Garamond, serif" font-size="11" font-weight="700" letter-spacing="1.4">ÍMPETU</text>
        <text x="90" y="104" text-anchor="middle" fill="#D9E2EC" font-family="Plus Jakarta Sans, sans-serif" font-size="5.5" letter-spacing="1.2">EXTRACTO 60ML</text>
      </svg>
    `;
  }

  function renderCatalog() {
    const products = getFilteredProducts();
    const availableCount = products.filter((p) => p.disponible).length;

    els.catalogMeta.textContent = `Mostrando ${products.length} fragancia${
      products.length === 1 ? "" : "s"
    } (${availableCount} disponible${availableCount === 1 ? "" : "s"}).`;

    if (products.length === 0) {
      els.productGrid.innerHTML = `
        <div class="empty-state">
          <p>No encontramos perfumes que coincidan con tu búsqueda o filtro.</p>
        </div>
      `;
      return;
    }

    els.productGrid.innerHTML = products
      .map((item) => {
        const cartItem = state.cart.find((c) => c.id === item.id);
        const qtyInCart = cartItem ? cartItem.qty : 0;
        const price = getEffectivePrice(item);

        const mediaHtml = item.imagen
          ? `<img src="${escapeHtml(item.imagen)}" alt="${escapeHtml(item.nombre)}" loading="lazy" />`
          : createBottlePlaceholder(item.nombre);

        const topTag = item.stockInmediato
          ? `<span class="product-tag">Stock Inmediato</span>`
          : item.nuevoIngreso
          ? `<span class="product-tag">Nuevo Ingreso</span>`
          : "";

        const stockHtml = item.disponible
          ? `<span class="product-stock-pill stock-ok">Disponible</span>`
          : `<span class="product-stock-pill stock-out">Agotado</span>`;

        const badges = [];
        if (item.stockInmediato) badges.push('<span class="mini-badge badge-immediate">Entrega inmediata</span>');
        if (item.nuevoIngreso) badges.push('<span class="mini-badge badge-new">Nuevo ingreso</span>');
        if (item.lineaArabe) badges.push('<span class="mini-badge badge-arab">Línea Árabe</span>');

        const buttonLabel = !item.disponible
          ? "Sin stock"
          : qtyInCart > 0
          ? `Agregado (${qtyInCart})`
          : "+ Agregar";

        return `
          <article class="product-card ${item.disponible ? "" : "is-out"}">
            <div class="product-media">
              ${mediaHtml}
              ${topTag}
              ${stockHtml}
            </div>
            <div class="product-body">
              <span class="product-category">${escapeHtml(item.categoria)}</span>
              <h3 class="product-title">${escapeHtml(item.nombre)}</h3>
              <p class="product-inspiration">${escapeHtml(item.marca || "Ímpetu Selección")}</p>
              ${badges.length ? `<div class="product-badges-row">${badges.join("")}</div>` : ""}

              <div class="product-footer">
                <div class="product-price-wrap">
                  <span class="product-price">${formatPrice(price)}</span>
                  <span class="product-ml">Extracto · ${item.ml || 60} ml</span>
                </div>
                <button
                  type="button"
                  class="add-btn ${qtyInCart > 0 ? "in-cart" : ""}"
                  data-add-id="${escapeHtml(item.id)}"
                  ${item.disponible ? "" : "disabled"}
                >
                  ${buttonLabel}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getCartDetails() {
    let totalItems = 0;
    let totalAmount = 0;
    let hasUnpriced = false;

    const detailed = state.cart
      .map((entry) => {
        const product = PERFUMES_STOCK.find((p) => p.id === entry.id);
        if (!product) return null;
        const unitPrice = getEffectivePrice(product);
        if (unitPrice <= 0) hasUnpriced = true;
        const subtotal = unitPrice * entry.qty;
        totalItems += entry.qty;
        totalAmount += subtotal;
        return { product, qty: entry.qty, unitPrice, subtotal };
      })
      .filter(Boolean);

    return { detailed, totalItems, totalAmount, hasUnpriced };
  }

  function renderCart() {
    const { detailed, totalItems, totalAmount, hasUnpriced } = getCartDetails();

    els.cartCount.textContent = String(totalItems);
    els.contactCartCount.textContent = String(totalItems);
    els.cartTotal.textContent = hasUnpriced && totalAmount === 0
      ? "A confirmar por WhatsApp"
      : formatPrice(totalAmount);

    if (totalItems > 0) {
      els.floatingCartBtn.hidden = false;
      els.floatingCount.textContent = `${totalItems} perfume${totalItems === 1 ? "" : "s"}`;
      els.floatingTotal.textContent = totalAmount > 0 ? formatPrice(totalAmount) : "Listo para enviar";
    } else {
      els.floatingCartBtn.hidden = true;
    }

    if (detailed.length === 0) {
      els.cartItemsContainer.innerHTML = `
        <div class="drawer-empty">
          <p>Todavía no agregaste perfumes a tu selección.</p>
          <p>Elige los extractos que te gusten del catálogo para armar tu mensaje de WhatsApp.</p>
        </div>
      `;
      els.drawerFooter.style.display = "none";
      return;
    }

    els.drawerFooter.style.display = "grid";
    els.cartItemsContainer.innerHTML = detailed
      .map(
        ({ product, qty, unitPrice, subtotal }) => `
          <div class="cart-item">
            <div class="cart-item-info">
              <h4>${escapeHtml(product.nombre)}</h4>
              <div class="cart-item-meta">${escapeHtml(product.marca || "")} · Extracto ${product.ml || 60} ml</div>
              <div class="cart-item-meta">
                <strong>${unitPrice > 0 ? `Subtotal: ${formatPrice(subtotal)}` : "Precio a consultar"}</strong>
              </div>
            </div>
            <div class="cart-item-actions">
              <div class="qty-control" aria-label="Cantidad de ${escapeHtml(product.nombre)}">
                <button type="button" class="qty-btn" data-qty-action="dec" data-id="${escapeHtml(product.id)}" aria-label="Restar unidad">−</button>
                <span class="qty-value">${qty}</span>
                <button type="button" class="qty-btn" data-qty-action="inc" data-id="${escapeHtml(product.id)}" aria-label="Sumar unidad">+</button>
              </div>
              <button type="button" class="remove-item-btn" data-remove-id="${escapeHtml(product.id)}">
                Quitar
              </button>
            </div>
          </div>
        `
      )
      .join("");
  }

  function addToCart(id) {
    const product = PERFUMES_STOCK.find((p) => p.id === id && p.disponible);
    if (!product) return;

    const existing = state.cart.find((c) => c.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id, qty: 1 });
    }

    saveCart();
    renderCatalog();
    renderCart();
  }

  function updateQty(id, delta) {
    const index = state.cart.findIndex((c) => c.id === id);
    if (index === -1) return;

    state.cart[index].qty += delta;
    if (state.cart[index].qty <= 0) {
      state.cart.splice(index, 1);
    }

    saveCart();
    renderCatalog();
    renderCart();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter((c) => c.id !== id);
    saveCart();
    renderCatalog();
    renderCart();
  }

  function clearCart() {
    state.cart = [];
    saveCart();
    renderCatalog();
    renderCart();
  }

  function openDrawer() {
    els.drawerBackdrop.hidden = false;
    els.cartDrawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    els.drawerBackdrop.hidden = true;
    els.cartDrawer.hidden = true;
    document.body.style.overflow = "";
  }

  function toggleMobileMenu(forceOpen) {
    if (!els.mobileNav || !els.mobileMenuBtn) return;
    const isOpen = typeof forceOpen === "boolean" ? forceOpen : els.mobileNav.hidden;
    els.mobileNav.hidden = !isOpen;
    els.mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  }

  function sendOrderToWhatsapp() {
    const { detailed, totalAmount } = getCartDetails();
    if (detailed.length === 0) return;

    const customer = els.customerName.value.trim();
    const lines = [
      `Hola ${TIENDA_CONFIG.nombre}, quiero consultar/pedir estos extractos de perfume:`
    ];

    if (customer) {
      lines.push(`Nombre: ${customer}`);
    }

    lines.push("");
    detailed.forEach(({ product, qty, subtotal }) => {
      const priceText = subtotal > 0 ? ` — ${formatPrice(subtotal)}` : "";
      const brandText = product.marca ? ` (${product.marca})` : "";
      lines.push(`- ${qty}x ${product.nombre}${brandText} · ${product.ml || 60} ml${priceText}`);
    });

    lines.push("");
    if (totalAmount > 0) {
      lines.push(`Total estimado: ${formatPrice(totalAmount)}`);
    }
    lines.push("¿Me confirmas disponibilidad, precio y formas de entrega?");

    const url = `https://wa.me/${TIENDA_CONFIG.whatsapp}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function bindEvents() {
    els.filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        els.filterBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });
        renderCatalog();
      });
    });

    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderCatalog();
    });

    els.productGrid.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add-id]");
      if (!addBtn) return;
      addToCart(addBtn.dataset.addId);
    });

    els.cartItemsContainer.addEventListener("click", (e) => {
      const qtyBtn = e.target.closest("[data-qty-action]");
      if (qtyBtn) {
        const delta = qtyBtn.dataset.qtyAction === "inc" ? 1 : -1;
        updateQty(qtyBtn.dataset.id, delta);
        return;
      }

      const removeBtn = e.target.closest("[data-remove-id]");
      if (removeBtn) {
        removeFromCart(removeBtn.dataset.removeId);
      }
    });

    els.openCartBtn.addEventListener("click", openDrawer);
    els.contactOpenCartBtn.addEventListener("click", openDrawer);
    els.floatingCartBtn.addEventListener("click", openDrawer);
    els.closeCartBtn.addEventListener("click", closeDrawer);
    els.drawerBackdrop.addEventListener("click", closeDrawer);
    els.clearCartBtn.addEventListener("click", clearCart);
    els.sendWhatsappBtn.addEventListener("click", sendOrderToWhatsapp);

    if (els.mobileMenuBtn) {
      els.mobileMenuBtn.addEventListener("click", () => toggleMobileMenu());
    }

    els.mobileNavLinks.forEach((link) => {
      link.addEventListener("click", () => toggleMobileMenu(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.cartDrawer.hidden) closeDrawer();
        if (els.mobileNav && !els.mobileNav.hidden) toggleMobileMenu(false);
      }
    });
  }

  initStoreConfig();
  bindEvents();
  renderCatalog();
  renderCart();
})();
