"use strict";

// Configuration and State

const MAX_QUANTITY = 100;

const $ = id => document.getElementById(id);

let currentLanguage = localStorage.getItem("language") === "ge"
    ? "ge"
    : "en";

let selectedProduct = null;
let currentUser = null;
let authMode = "login";
let bag = loadSavedBag();

const productGrid = $("productGrid");
const productModal = $("productModal");
const bagModal = $("bagModal");
const bagItems = $("bagItems");
const accountModal = $("accountModal");
const checkoutModal = $("checkoutModal");
const confirmationModal = $("confirmationModal");
const ordersModal = $("ordersModal");
const ordersList = $("ordersList");
const addressInput = $("address");

// Translations

const translations = {
    en: {
        shopLink: "Shop",
        aboutLink: "About",
        accountButton: "Account",
        adminButton: "Admin Panel",
        heroSubtitle: "Handmade Jewelry",
        shopButton: "Explore Collection",
        collectionTitle: "The Collection",
        aboutTitle: "About Morani",
        aboutText: "Handmade jewelry inspired by nature, symbolism and individuality.",
        addToBag: "Add to Bag",

        bagTitle: "Shopping Bag",
        totalLabel: "Total:",
        checkoutButton: "Checkout",

        accountTitle: "My Account",
        loginTab: "Login",
        registerTab: "Register",
        emailLabel: "Email",
        passwordLabel: "Password",
        rememberLabel: "Remember me",
        welcomeText: "Welcome to Morani",
        logoutButton: "Logout",

        checkoutTitle: "Checkout",
        fullNameLabel: "Full Name",
        phoneLabel: "Phone Number",
        cityLabel: "City",
        addressLabel: "Delivery Address",
        paymentTitle: "Payment Method",
        paymentText: "Demo payment — no money will be charged.",
        checkoutTotalLabel: "Total:",
        placeOrderButton: "Place Order",

        confirmationTitle: "Thank you for your order!",
        continueShopping: "Continue Shopping",

        myOrdersButton: "My Orders",
        ordersTitle: "My Orders",
        backToAccount: "Back to Account"
    },

    ge: {
        shopLink: "მაღაზია",
        aboutLink: "ჩვენ შესახებ",
        accountButton: "ანგარიში",
        adminButton: "ადმინ პანელი",
        heroSubtitle: "ხელნაკეთი სამკაულები",
        shopButton: "კოლექციის ნახვა",
        collectionTitle: "კოლექცია",
        aboutTitle: "მორანის შესახებ",
        aboutText: "ბუნებით, სიმბოლიზმითა და ინდივიდუალობით შთაგონებული ხელნაკეთი სამკაულები.",
        addToBag: "კალათაში დამატება",

        bagTitle: "კალათა",
        totalLabel: "ჯამი:",
        checkoutButton: "შეკვეთის გაფორმება",

        accountTitle: "ჩემი ანგარიში",
        loginTab: "შესვლა",
        registerTab: "რეგისტრაცია",
        emailLabel: "ელფოსტა",
        passwordLabel: "პაროლი",
        rememberLabel: "დამიმახსოვრე",
        welcomeText: "კეთილი იყოს თქვენი მობრძანება",
        logoutButton: "გასვლა",

        checkoutTitle: "შეკვეთის გაფორმება",
        fullNameLabel: "სახელი და გვარი",
        phoneLabel: "ტელეფონის ნომერი",
        cityLabel: "ქალაქი",
        addressLabel: "მიწოდების მისამართი",
        paymentTitle: "გადახდის მეთოდი",
        paymentText: "სატესტო გადახდა — თანხა არ ჩამოგეჭრებათ.",
        checkoutTotalLabel: "ჯამი:",
        placeOrderButton: "შეკვეთის დადასტურება",

        confirmationTitle: "მადლობა შეკვეთისთვის!",
        continueShopping: "შოპინგის გაგრძელება",

        myOrdersButton: "ჩემი შეკვეთები",
        ordersTitle: "ჩემი შეკვეთები",
        backToAccount: "ანგარიშზე დაბრუნება"
    }
};

const messages = {
    en: {
        bag: "Bag",
        emptyBag: "Your bag is empty",
        remove: "Remove",
        close: "Close",
        increase: "Increase quantity",
        decrease: "Decrease quantity",
        navigation: "Main navigation",
        secondPhoto: "Second product photo",

        loading: "Loading...",
        productError: "Unable to load products.",
        authError: "Authentication failed.",
        registrationSuccess: "Registration successful. Please log in.",
        generalError: "Something went wrong. Please try again.",
        loginRequired: "Please log in to place an order.",
        orderError: "Unable to place order.",
        invalidAddress: "Please enter a valid delivery address.",

        emptyOrders: "You have no orders yet.",
        ordersError: "Unable to load your orders.",
        order: "Order",
        quantity: "Quantity",
        total: "Total:"
    },

    ge: {
        bag: "კალათა",
        emptyBag: "თქვენი კალათა ცარიელია",
        remove: "წაშლა",
        close: "დახურვა",
        increase: "რაოდენობის გაზრდა",
        decrease: "რაოდენობის შემცირება",
        navigation: "მთავარი ნავიგაცია",
        secondPhoto: "პროდუქტის მეორე ფოტო",

        loading: "იტვირთება...",
        productError: "პროდუქტების ჩატვირთვა ვერ მოხერხდა.",
        authError: "შეამოწმეთ შეყვანილი მონაცემები.",
        registrationSuccess: "რეგისტრაცია წარმატებულია. გთხოვთ, შეხვიდეთ.",
        generalError: "დაფიქსირდა შეცდომა.",
        loginRequired: "შეკვეთისთვის გთხოვთ შეხვიდეთ ანგარიშზე.",
        orderError: "შეკვეთის გაფორმება ვერ მოხერხდა.",
        invalidAddress: "გთხოვთ, მიუთითოთ სწორი მისამართი.",

        emptyOrders: "თქვენ ჯერ არ გაქვთ შეკვეთები.",
        ordersError: "შეკვეთების ჩატვირთვა ვერ მოხერხდა.",
        order: "შეკვეთა",
        quantity: "რაოდენობა",
        total: "ჯამი:"
    }
};

const orderStatuses = {
    en: {
        Pending: "Pending",
        Processing: "Processing",
        Shipped: "Shipped",
        Delivered: "Delivered",
        Cancelled: "Cancelled"
    },

    ge: {
        Pending: "მოლოდინში",
        Processing: "მუშავდება",
        Shipped: "გაგზავნილია",
        Delivered: "მიწოდებულია",
        Cancelled: "გაუქმებულია"
    }
};

// Utility Functions

function translate(key) {
    return messages[currentLanguage][key] || key;
}

function setText(id, value) {
    $(id).textContent = value;
}

function createElement(tag, className = "", text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    element.textContent = text;

    return element;
}

function createImage(src, alt) {
    const image = document.createElement("img");

    image.src = src;
    image.alt = alt;

    return image;
}

function createButton(text, onClick, className = "", label = "") {
    const button = createElement("button", className, text);

    button.type = "button";
    button.addEventListener("click", onClick);

    if (label) {
        button.setAttribute("aria-label", label);
    }

    return button;
}

function formatPrice(price) {
    return `${Number(price).toFixed(2)} ₾`;
}

function formatDate(value) {
    const hasTimezone =
        value.endsWith("Z") ||
        /[+-]\d{2}:\d{2}$/.test(value);

    const date = new Date(hasTimezone ? value : `${value}Z`);

    return date.toLocaleDateString(
        currentLanguage === "ge" ? "ka-GE" : "en-GB",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

function showAuthMessage(text, success = false) {
    const message = $("authMessage");

    message.textContent = text;
    message.style.color = success ? "#a6c49a" : "#df9696";
}

function getProductDescription(product) {
    return currentLanguage === "ge"
        ? product.descriptionGeorgian
        : product.description;
}

// API and Security

async function secureFetch(url, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const headers = new Headers(options.headers);

    const protectedMethods = ["POST", "PUT", "DELETE", "PATCH"];

    if (protectedMethods.includes(method)) {
        const response = await fetch("/api/security/csrf-token", {
            cache: "no-store",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Unable to get security token.");
        }

        const data = await response.json();

        if (!data.token) {
            throw new Error("Security token is missing.");
        }

        headers.set("X-CSRF-TOKEN", data.token);
    }

    return fetch(url, {
        ...options,
        headers,
        credentials: "same-origin"
    });
}

function postJson(url, data) {
    return secureFetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });
}

async function readResponse(response) {
    return response.json().catch(() => ({}));
}

// Language Management

function applyLanguage() {
    document.documentElement.lang =
        currentLanguage === "ge" ? "ka" : "en";

    Object.entries(translations[currentLanguage])
        .forEach(([id, text]) => {
            const element = $(id);

            if (element) {
                element.textContent = text;
            }
        });

    setText(
        "languageButton",
        currentLanguage === "en" ? "GE" : "EN"
    );

    document.querySelectorAll(".close-modal")
        .forEach(button => {
            button.setAttribute("aria-label", translate("close"));
        });

    document.querySelector(".navigation")
        .setAttribute("aria-label", translate("navigation"));

    $("modalSecondImage").alt = translate("secondPhoto");

    if (selectedProduct) {
        setText(
            "modalDescription",
            getProductDescription(selectedProduct)
        );
    }

    updateAuthInterface();
    renderBag();
    validateAddress();
}

function toggleLanguage() {
    currentLanguage = currentLanguage === "en" ? "ge" : "en";

    localStorage.setItem("language", currentLanguage);

    applyLanguage();

    if (ordersModal.open) {
        loadMyOrders();
    }
}

// Product Catalog

async function loadProducts() {
    productGrid.textContent = translate("loading");

    try {
        const response = await secureFetch("/api/products");

        if (!response.ok) {
            throw new Error("Failed to load products.");
        }

        const products = await response.json();

        productGrid.replaceChildren(
            ...products.map(createProductCard)
        );
    } catch (error) {
        console.error(error);
        productGrid.textContent = translate("productError");
    }
}

function createProductCard(product) {
    const card = createElement("article", "product-card");
    const imageContainer = createElement("div", "product-image");

    const image = createImage(product.imageUrl, product.name);
    const name = createElement("h3", "", product.name);

    const price = createElement(
        "p",
        "product-price",
        `${product.price} ₾`
    );

    imageContainer.append(image);
    card.append(imageContainer, name, price);

    card.tabIndex = 0;
    card.setAttribute("role", "button");

    card.addEventListener("click", () => openProduct(product));

    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openProduct(product);
        }
    });

    return card;
}

function openProduct(product) {
    selectedProduct = product;

    $("modalImage").src = product.imageUrl;
    $("modalImage").alt = product.name;

    setText("modalName", product.name);
    setText("modalPrice", `${product.price} ₾`);
    setText("modalDescription", getProductDescription(product));

    const secondImage = $("modalSecondImage");

    secondImage.hidden = !product.secondImageUrl;

    if (product.secondImageUrl) {
        secondImage.src = product.secondImageUrl;
    } else {
        secondImage.removeAttribute("src");
    }

    productModal.showModal();
}

// Shopping Bag

function loadSavedBag() {
    try {
        const savedBag = JSON.parse(
            localStorage.getItem("moraniBag") || "[]"
        );

        if (!Array.isArray(savedBag)) {
            return [];
        }

        return savedBag.filter(item =>
            item &&
            Number.isInteger(item.id) &&
            item.id > 0 &&
            typeof item.name === "string" &&
            typeof item.imageUrl === "string" &&
            Number.isFinite(item.price) &&
            item.price > 0 &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            item.quantity <= MAX_QUANTITY
        );
    } catch (error) {
        console.error("Unable to load saved bag.", error);
        return [];
    }
}

function saveBag() {
    localStorage.setItem("moraniBag", JSON.stringify(bag));
    renderBag();
}

function getBagTotal() {
    return bag.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );
}

function getBagItemCount() {
    return bag.reduce(
        (total, item) => total + item.quantity,
        0
    );
}

function addProductToBag(product) {
    const existingItem = bag.find(item => item.id === product.id);

    if (existingItem) {
        if (existingItem.quantity < MAX_QUANTITY) {
            existingItem.quantity++;
        }
    } else {
        bag.push({
            id: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            quantity: 1
        });
    }

    saveBag();
}

function changeQuantity(id, amount) {
    const item = bag.find(item => item.id === id);

    if (!item) {
        return;
    }

    const quantity = item.quantity + amount;

    if (quantity <= 0) {
        removeFromBag(id);
        return;
    }

    if (quantity > MAX_QUANTITY) {
        return;
    }

    item.quantity = quantity;

    saveBag();
}

function removeFromBag(id) {
    bag = bag.filter(item => item.id !== id);
    saveBag();
}

function createBagItem(item) {
    const row = createElement("div", "bag-item");
    const image = createImage(item.imageUrl, item.name);
    const details = createElement("div", "bag-item-details");

    const name = createElement("h3", "", item.name);

    const price = createElement(
        "p",
        "bag-item-price",
        formatPrice(item.price * item.quantity)
    );

    const controls = createElement("div", "quantity-controls");

    const minus = createButton(
        "−",
        () => changeQuantity(item.id, -1),
        "",
        translate("decrease")
    );

    const quantity = createElement("span", "", item.quantity);

    const plus = createButton(
        "+",
        () => changeQuantity(item.id, 1),
        "",
        translate("increase")
    );

    plus.disabled = item.quantity >= MAX_QUANTITY;

    const remove = createButton(
        translate("remove"),
        () => removeFromBag(item.id),
        "remove-item"
    );

    controls.append(minus, quantity, plus);
    details.append(name, price, controls, remove);
    row.append(image, details);

    return row;
}

function renderBag() {
    $("checkoutButton").disabled = bag.length === 0;

    if (bag.length === 0) {
        bagItems.replaceChildren(
            createElement("p", "empty-bag", translate("emptyBag"))
        );
    } else {
        bagItems.replaceChildren(...bag.map(createBagItem));
    }

    setText("bagTotal", formatPrice(getBagTotal()));

    setText(
        "cartButton",
        `${translate("bag")} (${getBagItemCount()})`
    );
}

function openBag() {
    renderBag();
    bagModal.showModal();
}

function handleAddToBag() {
    if (!selectedProduct) {
        return;
    }

    addProductToBag(selectedProduct);

    productModal.close();
    bagModal.showModal();
}

// Authentication

function updateAuthInterface() {
    const isLogin = authMode === "login";
    const isAuthenticated = currentUser !== null;

    $("adminButton").hidden = !currentUser?.isAdmin;

    $("loginTab").classList.toggle("active", isLogin);
    $("registerTab").classList.toggle("active", !isLogin);

    $("rememberSection").hidden = !isLogin;

    $("authPassword").autocomplete = isLogin
        ? "current-password"
        : "new-password";

    setText(
        "authSubmit",
        translations[currentLanguage][
        isLogin ? "loginTab" : "registerTab"
        ]
    );

    $("authSection").hidden = isAuthenticated;
    $("profileSection").hidden = !isAuthenticated;

    setText("profileEmail", currentUser?.email || "");
    showAuthMessage("");
}

function setAuthMode(mode) {
    authMode = mode;
    updateAuthInterface();
}

async function checkCurrentUser() {
    try {
        const response = await secureFetch("/api/auth/me", {
            cache: "no-store"
        });

        currentUser = response.ok
            ? await response.json()
            : null;
    } catch (error) {
        console.error(error);
        currentUser = null;
    }

    updateAuthInterface();
}

async function openAccount() {
    await checkCurrentUser();
    accountModal.showModal();
}

async function handleAuthSubmit(event) {
    event.preventDefault();

    const submitButton = $("authSubmit");

    if (submitButton.disabled) {
        return;
    }

    const submittedMode = authMode;

    const credentials = {
        email: $("authEmail").value.trim(),
        password: $("authPassword").value,
        rememberMe: $("rememberMe").checked
    };

    submitButton.disabled = true;
    $("loginTab").disabled = true;
    $("registerTab").disabled = true;

    showAuthMessage("");

    try {
        const response = await postJson(
            `/api/auth/${submittedMode}`,
            credentials
        );

        const data = await readResponse(response);

        if (!response.ok) {
            const errorMessage = currentLanguage === "ge"
                ? translate("authError")
                : data.errors?.join(" ") ||
                data.message ||
                translate("authError");

            showAuthMessage(errorMessage);
            return;
        }

        if (submittedMode === "register") {
            setAuthMode("login");

            showAuthMessage(
                translate("registrationSuccess"),
                true
            );
        } else {
            await checkCurrentUser();

            if (currentUser) {
                accountModal.close();
            } else {
                showAuthMessage(translate("generalError"));
            }
        }

        $("authPassword").value = "";
    } catch (error) {
        console.error(error);
        showAuthMessage(translate("generalError"));
    } finally {
        submitButton.disabled = false;
        $("loginTab").disabled = false;
        $("registerTab").disabled = false;
    }
}

async function logout() {
    const button = $("logoutButton");

    if (button.disabled) {
        return;
    }

    button.disabled = true;

    try {
        const response = await secureFetch("/api/auth/logout", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Logout failed.");
        }

        currentUser = null;

        $("authForm").reset();

        setAuthMode("login");
    } catch (error) {
        console.error(error);
        alert(translate("generalError"));
    } finally {
        button.disabled = false;
    }
}

// Checkout and Validation

function validateAddress() {
    const address = addressInput.value.trim();

    const isValid =
        address.length >= 5 &&
        address.length <= 300 &&
        /\p{L}/u.test(address);

    addressInput.setCustomValidity(
        isValid || addressInput.value === ""
            ? ""
            : translate("invalidAddress")
    );
}

async function openCheckout() {
    if (bag.length === 0) {
        return;
    }

    await checkCurrentUser();

    if (!currentUser) {
        bagModal.close();

        setAuthMode("login");

        accountModal.showModal();

        showAuthMessage(translate("loginRequired"));

        return;
    }

    setText("checkoutTotal", formatPrice(getBagTotal()));
    setText("checkoutMessage", "");

    bagModal.close();
    checkoutModal.showModal();
}

function createOrderRequest() {
    return {
        fullName: $("fullName").value.trim(),
        phone: $("phone").value.trim(),
        city: $("city").value.trim(),
        address: addressInput.value.trim(),

        items: bag.map(item => ({
            productId: item.id,
            quantity: item.quantity
        }))
    };
}

function showOrderConfirmation(order) {
    setText(
        "confirmationNumber",
        `${translate("order")} #${order.orderId}`
    );

    setText(
        "confirmationTotal",
        `${translate("total")} ${formatPrice(order.totalPrice)}`
    );

    confirmationModal.showModal();
}

async function handleCheckoutSubmit(event) {
    event.preventDefault();

    validateAddress();

    if (!$("checkoutForm").reportValidity()) {
        return;
    }

    const button = $("placeOrderButton");

    if (button.disabled || bag.length === 0) {
        return;
    }

    button.disabled = true;

    setText("checkoutMessage", "");

    try {
        const response = await postJson(
            "/api/orders",
            createOrderRequest()
        );

        const data = await readResponse(response);

        if (!response.ok) {
            setText(
                "checkoutMessage",
                currentLanguage === "ge"
                    ? translate("orderError")
                    : data.message || translate("orderError")
            );

            return;
        }

        bag = [];
        saveBag();

        $("checkoutForm").reset();
        addressInput.setCustomValidity("");

        checkoutModal.close();

        showOrderConfirmation(data);
    } catch (error) {
        console.error(error);

        setText(
            "checkoutMessage",
            translate("generalError")
        );
    } finally {
        button.disabled = false;
    }
}

function closeCheckout() {
    if ($("placeOrderButton").disabled) {
        return;
    }

    checkoutModal.close();
    bagModal.showModal();
}

function continueShopping() {
    confirmationModal.close();

    $("collection").scrollIntoView({
        behavior: "smooth"
    });
}

// Order History

function createOrderItem(item) {
    const row = createElement("div", "order-item");

    const image = createImage(
        item.imageUrl,
        item.productName
    );

    const details = createElement("div", "order-item-details");

    const name = createElement("h4", "", item.productName);

    const quantity = createElement(
        "p",
        "",
        `${translate("quantity")}: ${item.quantity}`
    );

    const price = createElement(
        "p",
        "",
        formatPrice(item.unitPrice * item.quantity)
    );

    details.append(name, quantity, price);
    row.append(image, details);

    return row;
}

function createOrderCard(order) {
    const card = createElement("article", "order-card");
    const header = createElement("div", "order-header");

    const orderNumber = createElement(
        "h3",
        "",
        `${translate("order")} #${order.id}`
    );

    const status = createElement(
        "span",
        "order-status",
        orderStatuses[currentLanguage][order.status] || order.status
    );

    const date = createElement(
        "p",
        "order-date",
        formatDate(order.createdAt)
    );

    header.append(orderNumber, status);
    card.append(header, date);

    order.items.forEach(item => {
        card.append(createOrderItem(item));
    });

    const total = createElement("div", "order-total");

    total.append(
        createElement("span", "", translate("total")),
        createElement("span", "", formatPrice(order.totalPrice))
    );

    card.append(total);

    return card;
}

async function loadMyOrders() {
    ordersList.textContent = translate("loading");

    try {
        const response = await secureFetch("/api/orders/my-orders", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Failed to load orders.");
        }

        const orders = await response.json();

        if (orders.length === 0) {
            ordersList.replaceChildren(
                createElement(
                    "p",
                    "empty-orders",
                    translate("emptyOrders")
                )
            );

            return;
        }

        ordersList.replaceChildren(
            ...orders.map(createOrderCard)
        );
    } catch (error) {
        console.error(error);
        ordersList.textContent = translate("ordersError");
    }
}

function openMyOrders() {
    accountModal.close();
    ordersModal.showModal();

    loadMyOrders();
}

function backToAccount() {
    ordersModal.close();
    accountModal.showModal();
}

// Admin Navigation

function openAdminPanel() {
    if (currentUser?.isAdmin) {
        window.location.href = "/admin.html";
    }
}

// Event Listeners

function initializeEventListeners() {
    $("languageButton").addEventListener("click", toggleLanguage);

    $("closeModal").addEventListener("click", () => {
        productModal.close();
    });

    productModal.addEventListener("click", event => {
        if (event.target === productModal) {
            productModal.close();
        }
    });

    $("addToBag").addEventListener("click", handleAddToBag);
    $("cartButton").addEventListener("click", openBag);

    $("closeBag").addEventListener("click", () => {
        bagModal.close();
    });

    $("accountButton").addEventListener("click", openAccount);

    $("closeAccount").addEventListener("click", () => {
        accountModal.close();
    });

    accountModal.addEventListener("close", () => {
        $("authPassword").value = "";
    });

    $("loginTab").addEventListener("click", () => {
        setAuthMode("login");
    });

    $("registerTab").addEventListener("click", () => {
        setAuthMode("register");
    });

    $("authForm").addEventListener("submit", handleAuthSubmit);
    $("logoutButton").addEventListener("click", logout);

    $("checkoutButton").addEventListener("click", openCheckout);
    $("closeCheckout").addEventListener("click", closeCheckout);

    $("checkoutForm").addEventListener(
        "submit",
        handleCheckoutSubmit
    );

    checkoutModal.addEventListener("cancel", event => {
        if ($("placeOrderButton").disabled) {
            event.preventDefault();
        }
    });

    addressInput.addEventListener("input", validateAddress);
    addressInput.addEventListener("blur", validateAddress);

    $("closeConfirmation").addEventListener("click", () => {
        confirmationModal.close();
    });

    $("continueShopping").addEventListener(
        "click",
        continueShopping
    );

    $("myOrdersButton").addEventListener("click", openMyOrders);

    $("closeOrders").addEventListener("click", () => {
        ordersModal.close();
    });

    $("backToAccount").addEventListener("click", backToAccount);
    $("adminButton").addEventListener("click", openAdminPanel);
}

// Application Initialization

function initialize() {
    initializeEventListeners();
    applyLanguage();
    loadProducts();
    checkCurrentUser();
}

initialize();