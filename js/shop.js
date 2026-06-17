(function () {
  "use strict";

  function setupCategoryFilter() {
    var filterButtons = document.querySelectorAll(".filter-btn");
    var productCards = document.querySelectorAll(".product-card");

    if (!filterButtons.length || !productCards.length) {
      return;
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var selectedCategory = button.getAttribute("data-filter");

        filterButtons.forEach(function (other) {
          other.classList.remove("active");
        });
        button.classList.add("active");

        productCards.forEach(function (card) {
          var matchesCategory =
            selectedCategory === "alle" ||
            card.getAttribute("data-category") === selectedCategory;
          card.style.display = matchesCategory ? "" : "none";
        });
      });
    });
  }

  function getToastElement() {
    var toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    return toast;
  }

  var toastTimeout;

  function showToast(message) {
    var toast = getToastElement();
    toast.textContent = message;
    toast.classList.add("visible");

    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(function () {
      toast.classList.remove("visible");
    }, 2500);
  }

  function setupCartButtons() {
    var cartButtons = document.querySelectorAll(".btn-cart");

    cartButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        showToast("Produkt wurde zum Warenkorb hinzugefügt");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupCategoryFilter();
    setupCartButtons();
  });
})();
