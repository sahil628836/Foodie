var swiper = new Swiper(".mySwiper", {
    loop: true,
    navigation: {
        nextEl: "#next",
        prevEl: "#prev",
    },
});

const cartIcon = document.querySelector(".cart-icon");
const cartTab = document.querySelector(".cart-tab");
const closeBtn = document.querySelector(".close-btn");
const itemContainer = document.querySelector(".item-container");
const cartList = document.querySelector(".cart-list");
const cartTotal = document.querySelector(".cart-total");
const cartValue = document.querySelector(".cart-value");
const humburger = document.querySelector(".bars");
const mobileMenu = document.querySelector(".mobile-menu");
const bars = document.querySelector(".fa-bars")

cartIcon.addEventListener("click", () => cartTab.classList.add("cart-tab-active"));
closeBtn.addEventListener("click", (e) => {
    e.preventDefault();
    cartTab.classList.remove("cart-tab-active");
});
if (humburger && mobileMenu && bars) {
    humburger.addEventListener("click", () => {
        mobileMenu.classList.toggle("mobile-menu-active");
        bars.classList.toggle("fa-bars");
        bars.classList.toggle("fa-xmark");
    });
}

let productList = [];
let cartProduct = [];

const updateTotal = () => {
    let totalPrice = 0;
    let totalQuantity = 0;

    document.querySelectorAll(".product-cnt").forEach(cartItem => {

        const quantity = parseInt(cartItem.querySelector(".quantity-value").textContent);
        const price = parseFloat(
            cartItem.querySelector(".product-total").textContent.replace("$", "")
        );
        totalPrice += price;
        totalQuantity += quantity
    });

    cartTotal.textContent = `$${totalPrice.toFixed(2)}`;
    cartValue.textContent = totalQuantity;
}

const showCards = () => {
    productList.forEach(product => {
        const menu = document.createElement("div");
        menu.classList.add("menu");

        menu.innerHTML = `
        <div class="item-img">
            <img src="${product.image}" alt="">
        </div>
        <h3>${product.name}</h3>
        <h4>${product.price}</h4>
        <div class="btn cart-btn">
            Add to Cart
        </div>`

        itemContainer.appendChild(menu);

        const cartBtn = menu.querySelector(".cart-btn");

        cartBtn.addEventListener("click", (e) => {
            e.preventDefault();
            addToCart(product);
        })
    })
}

const addToCart = (product) => {

    const existingProduct = cartProduct.find(item => item.id === product.id);
    if (existingProduct) {

        alert("it is already in your cart!");
        return;
    }

    cartProduct.push(product)

    let quantity = 1;
    let price = parseFloat(product.price.replace("$", ""))


    const cartItem = document.createElement("div");
    cartItem.classList.add("product-cnt");

    cartItem.innerHTML = `
    <div class="product-box flex">
        <div class="image-container">
            <img src="${product.image}" alt="">
        </div>
        <div>
            <h4>${product.name}</h4>
            <h4 class="product-total">${product.price}</h4>
        </div>
    </div>
    <div class="flex">
        <a href="" class="quantity-btn minus">
            <i class="fa-solid fa-minus"></i>
        </a>
    
        <h4 class="quantity-value">${quantity}</h4>
    
        <a href="" class="quantity-btn plus">
            <i class="fa-solid fa-plus"></i>
        </a>
    </div>`

    cartList.appendChild(cartItem);
    updateTotal();

    const plusBtn = cartItem.querySelector(".plus");
    const quantityValue = cartItem.querySelector(".quantity-value")
    const itemTotal = cartItem.querySelector(".product-total")
    const minusBtn = cartItem.querySelector(".minus")

    plusBtn.addEventListener("click", (e) => {
        e.preventDefault();
        quantity++;
        quantityValue.textContent = quantity;
        itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
        updateTotal();
    })

    minusBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (quantity > 1) {
            quantity--;
            quantityValue.textContent = quantity;
            itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
            updateTotal();
        } else {
            cartItem.classList.add("slide-out")

            setTimeout(() => {
                cartItem.remove();
                cartProduct = cartProduct.filter(item => item.id !== product.id);
                updateTotal();

            }, 300
            )
        }
    })
}

const searchInput = document.querySelector("#searchInput");
const clearSearch = document.querySelector("#clearSearch");
const noResults = document.querySelector("#noResults");

const filterProducts = () => {
    const query = searchInput.value.trim().toLowerCase();
    const menuItems = itemContainer.querySelectorAll(".menu");
    let visibleCount = 0;

    menuItems.forEach(item => {
        const name = item.querySelector("h3").textContent.toLowerCase();
        if (name.includes(query)) {
            item.style.display = "";
            visibleCount++;
        } else {
            item.style.display = "none";
        }
    });

    noResults.style.display = visibleCount === 0 ? "block" : "none";
    clearSearch.style.display = query.length > 0 ? "inline-flex" : "none";
};

searchInput.addEventListener("input", filterProducts);

clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    filterProducts();
    searchInput.focus();
});


fetch("products.json")
    .then(response => response.json())
    .then(data => {
        productList = data;
        showCards();
    });

// DARK MODE TOGGLE
const themeToggle = document.querySelector("#themeToggle");
const themeIcon = themeToggle.querySelector("i");

const applyTheme = (dark) => {
    document.body.classList.toggle("dark", dark);
    themeIcon.className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    localStorage.setItem("theme", dark ? "dark" : "light");
};

// Load saved preference
applyTheme(localStorage.getItem("theme") === "dark");

themeToggle.addEventListener("click", () => {
    applyTheme(!document.body.classList.contains("dark"));
});

// CHECKOUT MODAL
const checkoutBtn = document.querySelector(".checkout-btn");
const orderModal = document.querySelector("#orderModal");
const modalClose = document.querySelector("#modalClose");
const modalItems = document.querySelector("#modalItems");
const modalTotal = document.querySelector("#modalTotal");
const confirmOrder = document.querySelector("#confirmOrder");
const successOverlay = document.querySelector("#successOverlay");
const successClose = document.querySelector("#successClose");

checkoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (cartProduct.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    modalItems.innerHTML = "";
    document.querySelectorAll(".product-cnt").forEach(cartItem => {
        const name = cartItem.querySelector("h4").textContent;
        const imgSrc = cartItem.querySelector("img").src;
        const quantity = cartItem.querySelector(".quantity-value").textContent;
        const total = cartItem.querySelector(".product-total").textContent;
        const item = document.createElement("div");
        item.classList.add("modal-item");
        item.innerHTML = `
            <img src="${imgSrc}" alt="">
            <div class="modal-item-info">
                <h4>${name}</h4>
                <p>Qty: ${quantity}</p>
            </div>
            <span class="modal-item-price">${total}</span>
        `;
        modalItems.appendChild(item);
    });
    modalTotal.textContent = cartTotal.textContent;
    orderModal.classList.add("active");
});

modalClose.addEventListener("click", () => orderModal.classList.remove("active"));
orderModal.addEventListener("click", (e) => {
    if (e.target === orderModal) orderModal.classList.remove("active");
});

confirmOrder.addEventListener("click", () => {
    orderModal.classList.remove("active");
    successOverlay.classList.add("active");
});

successClose.addEventListener("click", () => {
    successOverlay.classList.remove("active");
    cartTab.classList.remove("cart-tab-active");
    cartList.innerHTML = "";
    cartProduct = [];
    updateTotal();
});