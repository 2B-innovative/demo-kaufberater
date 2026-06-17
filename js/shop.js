(function () {
  "use strict";

  var PRODUCTS = {
    "SKU-KL-6205": { name: "Rillenkugellager 6205-2RS", price: 8.50, url: "product/kugellager-6205.html" },
    "SKU-KL-6310": { name: "Rillenkugellager 6310-ZZ", price: 24.90, url: "product/kugellager-6310.html" },
    "SKU-RL-NU210": { name: "Zylinderrollenlager NU210-E", price: 34.70, url: "product/rollenlager-nu210.html" },
    "SKU-RL-22314": { name: "Pendelrollenlager 22314-E1", price: 89.00, url: "product/rollenlager-22314.html" },
    "SKU-DI-OR42": { name: "O-Ring OR-42-NBR", price: 0.85, url: "product/dichtung-or-42.html" },
    "SKU-DI-VR75": { name: "Radialwellendichtring VR-75-FKM", price: 12.40, url: "product/dichtung-vr-75.html" },
    "SKU-WL-UCF210": { name: "Stehlagergehäuse UCF-210", price: 45.60, url: "product/wellenlager-ucf-210.html" },
    "SKU-WL-SY35": { name: "Flanschlagereinheit SY-35-TF", price: 38.20, url: "product/wellenlager-sy-35.html" }
  };

  var DOCS = {
    "produktkatalog-kugellager": { name: "Produktkatalog Kugellager", file: "docs/produktkatalog-kugellager.pdf" },
    "produktkatalog-rollenlager": { name: "Produktkatalog Rollenlager", file: "docs/produktkatalog-rollenlager.pdf" },
    "produktkatalog-dichtungen": { name: "Produktkatalog Dichtungen", file: "docs/produktkatalog-dichtungen.pdf" },
    "einbauanleitung-waelzlager": { name: "Einbauanleitung Wälzlager", file: "docs/einbauanleitung-waelzlager.pdf" },
    "auswahlleitfaden-waelzlager": { name: "Auswahlleitfaden Wälzlager", file: "docs/auswahlleitfaden-waelzlager.pdf" },
    "auswahlleitfaden-dichtungen": { name: "Auswahlleitfaden Dichtungen", file: "docs/auswahlleitfaden-dichtungen.pdf" },
    "fehlerbehebung-wartung": { name: "Fehlerbehebung und Wartung", file: "docs/fehlerbehebung-wartung.pdf" },
    "technische-datenblaetter": { name: "Technische Datenblätter", file: "docs/technische-datenblaetter.pdf" }
  };

  function formatPrice(value) {
    return "€" + value.toFixed(2).replace(".", ",");
  }

  function isInSubdirectory() {
    return window.location.pathname.indexOf("/product/") !== -1;
  }

  function resolveUrl(relative) {
    if (isInSubdirectory()) {
      return "../" + relative;
    }
    return relative;
  }

  var toastTimeout;

  function showToast(message) {
    var toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(function () {
      toast.classList.remove("visible");
    }, 2500);
  }

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem("pt24_cart")) || [];
    } catch (ignored) {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem("pt24_cart", JSON.stringify(items));
  }

  function renderCartBadge() {
    var badges = document.querySelectorAll(".cart-badge");
    var count = loadCart().reduce(function (sum, item) { return sum + item.quantity; }, 0);
    badges.forEach(function (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? "" : "none";
    });
  }

  function renderCartDrawer() {
    var container = document.querySelector(".cart-items");
    var totalElement = document.querySelector(".cart-total strong");
    if (!container || !totalElement) return;

    var items = loadCart();
    if (items.length === 0) {
      container.innerHTML = '<div class="cart-empty">Ihr Warenkorb ist leer</div>';
      totalElement.textContent = formatPrice(0);
      return;
    }

    var html = "";
    var total = 0;
    items.forEach(function (item) {
      var product = PRODUCTS[item.sku];
      if (!product) return;
      var subtotal = product.price * item.quantity;
      total += subtotal;
      html += '<div class="cart-item" data-sku="' + item.sku + '">' +
        '<div class="cart-item-info">' +
          '<a href="' + resolveUrl(product.url) + '" class="cart-item-name">' + product.name + '</a>' +
          '<span class="cart-item-price">' + formatPrice(product.price) + '</span>' +
        '</div>' +
        '<div class="cart-item-actions">' +
          '<button class="cart-qty-btn cart-qty-minus" type="button">-</button>' +
          '<span class="cart-qty-value">' + item.quantity + '</span>' +
          '<button class="cart-qty-btn cart-qty-plus" type="button">+</button>' +
          '<button class="cart-item-remove" type="button" aria-label="Entfernen">&times;</button>' +
        '</div>' +
      '</div>';
    });
    container.innerHTML = html;
    totalElement.textContent = formatPrice(total);

    container.querySelectorAll(".cart-item").forEach(function (element) {
      var sku = element.getAttribute("data-sku");
      element.querySelector(".cart-qty-plus").addEventListener("click", function () {
        addToCart(sku);
      });
      element.querySelector(".cart-qty-minus").addEventListener("click", function () {
        removeFromCart(sku, false);
      });
      element.querySelector(".cart-item-remove").addEventListener("click", function () {
        removeFromCart(sku, true);
      });
    });
  }

  function addToCart(sku) {
    var product = PRODUCTS[sku];
    if (!product) return;
    var items = loadCart();
    var existing = items.find(function (item) { return item.sku === sku; });
    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({ sku: sku, quantity: 1 });
    }
    saveCart(items);
    renderCartBadge();
    renderCartDrawer();
    showToast(product.name + " zum Warenkorb hinzugefügt");
  }

  function removeFromCart(sku, removeAll) {
    var items = loadCart();
    var index = items.findIndex(function (item) { return item.sku === sku; });
    if (index === -1) return;
    if (removeAll || items[index].quantity <= 1) {
      items.splice(index, 1);
    } else {
      items[index].quantity -= 1;
    }
    saveCart(items);
    renderCartBadge();
    renderCartDrawer();
  }

  function clearCart() {
    saveCart([]);
    renderCartBadge();
    renderCartDrawer();
    showToast("Warenkorb geleert");
  }

  function toggleCart() {
    var drawer = document.querySelector(".cart-drawer");
    var overlay = document.querySelector(".cart-overlay");
    if (!drawer || !overlay) return;
    var isOpen = drawer.classList.contains("open");
    drawer.classList.toggle("open");
    overlay.classList.toggle("open");
    if (!isOpen) renderCartDrawer();
  }

  function setupCartUI() {
    document.querySelectorAll(".cart-toggle").forEach(function (button) {
      button.addEventListener("click", toggleCart);
    });

    var closeButton = document.querySelector(".cart-close");
    if (closeButton) closeButton.addEventListener("click", toggleCart);

    var overlay = document.querySelector(".cart-overlay");
    if (overlay) overlay.addEventListener("click", toggleCart);

    var clearButton = document.querySelector(".cart-clear");
    if (clearButton) clearButton.addEventListener("click", clearCart);

    renderCartBadge();
  }

  function setupCartButtons() {
    document.querySelectorAll(".btn-cart").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        var sku = button.getAttribute("data-sku");
        if (!sku) {
          var card = button.closest(".product-card");
          if (card) {
            var skuElement = card.querySelector(".product-sku");
            if (skuElement) sku = skuElement.textContent.trim();
          }
        }
        if (sku) addToCart(sku);
      });
    });
  }

  function setupCategoryFilter() {
    var filterButtons = document.querySelectorAll(".filter-btn");
    var productCards = document.querySelectorAll(".product-card");
    if (!filterButtons.length || !productCards.length) return;

    var params = new URLSearchParams(window.location.search);
    var initialCategory = params.get("category");

    if (initialCategory) {
      filterButtons.forEach(function (button) {
        button.classList.remove("active");
        if (button.getAttribute("data-filter") === initialCategory) {
          button.classList.add("active");
        }
      });
      productCards.forEach(function (card) {
        card.style.display = card.getAttribute("data-category") === initialCategory ? "" : "none";
      });
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var selectedCategory = button.getAttribute("data-filter");
        filterButtons.forEach(function (other) { other.classList.remove("active"); });
        button.classList.add("active");
        productCards.forEach(function (card) {
          var matches = selectedCategory === "alle" || card.getAttribute("data-category") === selectedCategory;
          card.style.display = matches ? "" : "none";
        });
        if (selectedCategory === "alle") {
          history.replaceState(null, "", window.location.pathname);
        } else {
          history.replaceState(null, "", "?category=" + selectedCategory);
        }
      });
    });
  }

  window.ShopCart = {
    add: addToCart,
    remove: removeFromCart,
    clear: clearCart,
    toggle: toggleCart,
    getItems: loadCart,
    getCount: function () {
      return loadCart().reduce(function (sum, item) { return sum + item.quantity; }, 0);
    },
    getTotal: function () {
      return loadCart().reduce(function (sum, item) {
        var product = PRODUCTS[item.sku];
        return sum + (product ? product.price * item.quantity : 0);
      }, 0);
    }
  };

  window.ShopProducts = PRODUCTS;
  window.ShopDocs = DOCS;
  window.ShopResolveUrl = resolveUrl;

  document.addEventListener("DOMContentLoaded", function () {
    setupCategoryFilter();
    setupCartButtons();
    setupCartUI();
  });
})();
