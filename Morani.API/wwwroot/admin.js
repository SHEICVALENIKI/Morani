let adminUser = null;

const sections = {
    dashboard: document.getElementById("dashboardSection"),
    products: document.getElementById("productsSection"),
    orders: document.getElementById("ordersSection")
};

const tabs = {
    dashboard: document.getElementById("dashboardTab"),
    products: document.getElementById("productsTab"),
    orders: document.getElementById("ordersTab")
};

async function checkAdmin() {

    try {

        const response = await fetch("/api/auth/me", {
            cache: "no-store"
        });

        if (!response.ok) {
            window.location.replace("/");
            return;
        }

        adminUser = await response.json();

        if (!adminUser.isAdmin) {
            window.location.replace("/");
            return;
        }

        document.getElementById("adminEmail").textContent =
            adminUser.email;

        document.body.hidden = false;

        await loadDashboard();

    } catch (error) {

        console.error(error);

        window.location.replace("/");
    }
}

function showSection(sectionName) {

    Object.keys(sections).forEach(name => {

        sections[name].hidden = name !== sectionName;

        tabs[name].classList.toggle(
            "active",
            name === sectionName
        );
    });

    const titles = {
        dashboard: "Dashboard",
        products: "Products",
        orders: "Orders"
    };

    document.getElementById("pageTitle").textContent =
        titles[sectionName];
}

async function loadDashboard() {

    try {

        const [productsResponse, ordersResponse] =
            await Promise.all([

                fetch("/api/products", {
                    cache: "no-store"
                }),

                fetch("/api/admin/orders", {
                    cache: "no-store"
                })
            ]);

        if (ordersResponse.status === 401 ||
            ordersResponse.status === 403) {

            window.location.replace("/");
            return;
        }

        if (!productsResponse.ok || !ordersResponse.ok) {
            throw new Error("Unable to load dashboard.");
        }

        const products = await productsResponse.json();
        const orders = await ordersResponse.json();

        const pendingOrders = orders.filter(
            order => order.status === "Pending"
        );

        const deliveredOrders = orders.filter(
            order => order.status === "Delivered"
        );

        document.getElementById("totalProducts")
            .textContent = products.length;

        document.getElementById("totalOrders")
            .textContent = orders.length;

        document.getElementById("pendingOrders")
            .textContent = pendingOrders.length;

        document.getElementById("deliveredOrders")
            .textContent = deliveredOrders.length;

    } catch (error) {

        console.error(error);

        document.getElementById("totalProducts")
            .textContent = "Error";

        document.getElementById("totalOrders")
            .textContent = "Error";

        document.getElementById("pendingOrders")
            .textContent = "Error";

        document.getElementById("deliveredOrders")
            .textContent = "Error";
    }
}

tabs.dashboard.addEventListener("click", () => {

    showSection("dashboard");

    loadDashboard();
});

tabs.products.addEventListener("click", () => {

    showSection("products");

    loadAdminProducts();
});

tabs.orders.addEventListener("click", () => {
    showSection("orders");
    loadAdminOrders();
});

document.getElementById("adminLogout")
    .addEventListener("click", async () => {

        try {

            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            if (response.ok || response.status === 401) {

                window.location.replace("/");

            } else {

                alert("Unable to log out. Please try again.");
            }

        } catch (error) {

            console.error(error);

            alert("Something went wrong.");
        }
    });

window.addEventListener("pageshow", event => {

    if (event.persisted) {

        document.body.hidden = true;

        checkAdmin();
    }
});

checkAdmin();

const adminProductsList =
    document.getElementById("adminProductsList");

const productFormModal =
    document.getElementById("productFormModal");

const productForm =
    document.getElementById("productForm");

let editingProductId = null;
let adminProducts = [];

async function loadAdminProducts() {

    adminProductsList.textContent = "Loading products...";

    try {

        const response = await fetch("/api/products", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        adminProducts = await response.json();

        adminProductsList.innerHTML = "";

        if (adminProducts.length === 0) {

            adminProductsList.textContent =
                "No products found.";

            return;
        }

        adminProducts.forEach(product => {

            const card = document.createElement("article");
            card.className = "admin-product-card";

            const image = document.createElement("img");
            image.src = product.imageUrl;
            image.alt = product.name;

            const details = document.createElement("div");
            details.className = "admin-product-details";

            const name = document.createElement("h3");
            name.textContent = product.name;

            const price = document.createElement("p");
            price.textContent =
                product.price.toFixed(2) + " ₾";

            const category = document.createElement("p");
            category.textContent = product.category;

            const displayOrder = document.createElement("p");

            displayOrder.textContent =
                "Display Order: " + product.displayOrder;

            details.append(
                name,
                price,
                category,
                displayOrder
            );

            const actions = document.createElement("div");
            actions.className = "admin-product-actions";

            const editButton = document.createElement("button");

            editButton.className = "edit-product-button";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {

                openEditProduct(product);
            });

            const deleteButton =
                document.createElement("button");

            deleteButton.className = "delete-product-button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {

                deleteProduct(product);
            });

            actions.append(editButton, deleteButton);

            card.append(image, details, actions);

            adminProductsList.appendChild(card);
        });

    } catch (error) {

        console.error(error);

        adminProductsList.textContent =
            "Unable to load products.";
    }
}

function openAddProduct() {

    editingProductId = null;

    productForm.reset();

    document.getElementById("productFormTitle")
        .textContent = "Add Product";

    document.getElementById("productFormMessage")
        .textContent = "";

    const nextOrder = Math.max(
        0,
        ...adminProducts.map(product => product.displayOrder)
    ) + 1;

    document.getElementById("productDisplayOrder")
        .value = nextOrder;

    document.getElementById("productImageUrl").value = "";

    document.getElementById("productSecondImageUrl").value = "";

    resetImageInputs();

    productFormModal.showModal();
}

function openEditProduct(product) {

    editingProductId = product.id;

    document.getElementById("productFormTitle")
        .textContent = "Edit Product";

    document.getElementById("productFormMessage")
        .textContent = "";

    document.getElementById("productName")
        .value = product.name;

    document.getElementById("productPrice")
        .value = product.price;

    document.getElementById("productCategory")
        .value = product.category;

    document.getElementById("productDescription")
        .value = product.description;

    document.getElementById("productDescriptionGeorgian")
        .value = product.descriptionGeorgian;

    document.getElementById("productImageUrl")
        .value = product.imageUrl;

    document.getElementById("productSecondImageUrl")
        .value = product.secondImageUrl || "";

    document.getElementById("productDisplayOrder")
        .value = product.displayOrder;

    resetImageInputs();

    productFormModal.showModal();
}

document.getElementById("addProductButton")
    .addEventListener("click", openAddProduct);

document.getElementById("closeProductForm")
    .addEventListener("click", () => {

        productFormModal.close();
    });

productForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (imageUploadInProgress) {
        return;
    }

    const message =
        document.getElementById("productFormMessage");

    const saveButton =
        document.getElementById("saveProductButton");

    message.textContent = "";

    const product = {

        name: document.getElementById("productName")
            .value.trim(),

        price: Number(
            document.getElementById("productPrice").value
        ),

        category: document.getElementById("productCategory")
            .value,

        description: document.getElementById("productDescription")
            .value.trim(),

        descriptionGeorgian:
            document.getElementById("productDescriptionGeorgian")
                .value.trim(),

        imageUrl: document.getElementById("productImageUrl")
            .value.trim(),

        secondImageUrl:
            document.getElementById("productSecondImageUrl")
                .value.trim() || null,

        displayOrder: Number(
            document.getElementById("productDisplayOrder").value
        )
    };

    if (product.name.length < 2 ||
        product.name.length > 100) {

        message.textContent = "Enter a valid product name.";
        return;
    }

    if (!Number.isFinite(product.price) ||
        product.price < 0.01 ||
        product.price > 100000) {

        message.textContent = "Enter a valid price.";
        return;
    }

    const allowedCategories = [
        "Earrings",
        "Necklaces",
        "Chokers"
    ];

    if (!allowedCategories.includes(product.category)) {

        message.textContent = "Select a valid category.";
        return;
    }

    if (product.description.length < 2 ||
        product.description.length > 2000 ||
        product.descriptionGeorgian.length < 2 ||
        product.descriptionGeorgian.length > 2000) {

        message.textContent =
            "Enter valid descriptions in both languages.";

        return;
    }

    const imagePattern =
        /^\/images\/products\/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png)$/i;

    if (!imagePattern.test(product.imageUrl)) {

        message.textContent = "Enter a valid main image path.";
        return;
    }

    if (product.secondImageUrl &&
        !imagePattern.test(product.secondImageUrl)) {

        message.textContent = "Enter a valid second image path.";
        return;
    }

    if (!Number.isInteger(product.displayOrder) ||
        product.displayOrder < 1 ||
        product.displayOrder > 100000) {

        message.textContent = "Enter a valid display order.";
        return;
    }

    const isEditing = editingProductId !== null;

    const url = isEditing
        ? `/api/products/${editingProductId}`
        : "/api/products";

    const method = isEditing ? "PUT" : "POST";

    if (isEditing) {
        product.id = editingProductId;
    }

    saveButton.disabled = true;

    try {

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(product)
        });

        if (response.status === 401 ||
            response.status === 403) {

            window.location.replace("/");
            return;
        }

        if (!response.ok) {

            const data = await response.json()
                .catch(() => ({}));

            const validationErrors = data.errors
                ? Object.values(data.errors).flat().join(" ")
                : "";

            message.textContent =
                validationErrors ||
                data.message ||
                "Unable to save product.";

            return;
        }

        productFormModal.close();

        await loadAdminProducts();

        await loadDashboard();

    } catch (error) {

        console.error(error);

        message.textContent =
            "Something went wrong. Please try again.";

    } finally {

        saveButton.disabled = false;
    }
});

async function deleteProduct(product) {

    const confirmed = confirm(
        `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            `/api/products/${product.id}`,
            {
                method: "DELETE"
            }
        );

        if (response.status === 401 ||
            response.status === 403) {

            window.location.replace("/");
            return;
        }

        if (!response.ok) {

            alert("Unable to delete product.");
            return;
        }

        await loadAdminProducts();

        await loadDashboard();

    } catch (error) {

        console.error(error);

        alert("Something went wrong. Please try again.");
    }
}

let imageUploadInProgress = false;

function updateImagePreviews() {

    const images = [
        {
            url: "productImageUrl",
            preview: "mainImagePreview"
        },
        {
            url: "productSecondImageUrl",
            preview: "secondImagePreview"
        }
    ];

    images.forEach(image => {

        const url = document.getElementById(image.url).value;

        const preview =
            document.getElementById(image.preview);

        if (url) {

            preview.src = url;
            preview.hidden = false;

        } else {

            preview.removeAttribute("src");
            preview.hidden = true;
        }
    });

    document.getElementById("removeSecondImage").hidden =
        !document.getElementById("productSecondImageUrl").value;
}

function resetImageInputs() {

    document.getElementById("mainImageFile").value = "";
    document.getElementById("secondImageFile").value = "";

    document.getElementById("mainImageMessage").textContent = "";
    document.getElementById("secondImageMessage").textContent = "";

    updateImagePreviews();
}

async function uploadProductImage(
    fileInputId,
    imageUrlId,
    messageId
) {

    if (imageUploadInProgress) {
        return;
    }

    const fileInput = document.getElementById(fileInputId);
    const message = document.getElementById(messageId);
    const file = fileInput.files[0];

    const saveButton =
        document.getElementById("saveProductButton");

    const mainInput =
        document.getElementById("mainImageFile");

    const secondInput =
        document.getElementById("secondImageFile");

    const closeButton =
        document.getElementById("closeProductForm");

    const removeButton =
        document.getElementById("removeSecondImage");

    message.textContent = "";

    if (!file) {
        return;
    }

    const allowedExtensions = /\.(jpg|jpeg|png|webp)$/i;

    if (!allowedExtensions.test(file.name)) {

        message.style.color = "#df9696";

        message.textContent =
            "Only JPG, JPEG, PNG and WEBP files are allowed.";

        fileInput.value = "";
        return;
    }

    if (file.size === 0 ||
        file.size > 10 * 1024 * 1024) {

        message.style.color = "#df9696";

        message.textContent =
            "Select a valid image under 10 MB.";

        fileInput.value = "";
        return;
    }

    const formData = new FormData();

    formData.append("file", file);

    imageUploadInProgress = true;

    saveButton.disabled = true;
    mainInput.disabled = true;
    secondInput.disabled = true;
    closeButton.disabled = true;
    removeButton.disabled = true;

    message.style.color = "#c49a56";
    message.textContent = "Uploading image...";

    try {

        const response = await fetch("/api/images/upload", {

            method: "POST",
            body: formData
        });

        if (response.status === 401 ||
            response.status === 403) {

            window.location.replace("/");
            return;
        }

        const data = await response.json()
            .catch(() => ({}));

        if (!response.ok || !data.imageUrl) {

            message.style.color = "#df9696";

            message.textContent =
                data.message || "Unable to upload image.";

            return;
        }

        document.getElementById(imageUrlId).value =
            data.imageUrl;

        updateImagePreviews();

        message.style.color = "#a6c49a";

        message.textContent =
            "Image uploaded successfully.";

    } catch (error) {

        console.error(error);

        message.style.color = "#df9696";

        message.textContent =
            "Something went wrong. Please try again.";

    } finally {

        imageUploadInProgress = false;

        saveButton.disabled = false;
        mainInput.disabled = false;
        secondInput.disabled = false;
        closeButton.disabled = false;
        removeButton.disabled = false;

        fileInput.value = "";
    }
}

document.getElementById("mainImageFile")
    .addEventListener("change", () => {

        uploadProductImage(
            "mainImageFile",
            "productImageUrl",
            "mainImageMessage"
        );
    });

document.getElementById("secondImageFile")
    .addEventListener("change", () => {

        uploadProductImage(
            "secondImageFile",
            "productSecondImageUrl",
            "secondImageMessage"
        );
    });

document.getElementById("removeSecondImage")
    .addEventListener("click", () => {

        if (imageUploadInProgress) {
            return;
        }

        document.getElementById("productSecondImageUrl")
            .value = "";

        document.getElementById("secondImageFile")
            .value = "";

        document.getElementById("secondImageMessage")
            .textContent = "";

        updateImagePreviews();
    });

productFormModal.addEventListener("cancel", event => {

    if (imageUploadInProgress) {
        event.preventDefault();
    }
});

const adminOrdersList =
    document.getElementById("adminOrdersList");

const orderStatuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
];

function createOrderElement(tag, text, className) {

    const element = document.createElement(tag);

    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}

async function loadAdminOrders() {

    adminOrdersList.textContent = "Loading orders...";

    try {

        const response = await fetch("/api/admin/orders", {
            cache: "no-store"
        });

        if (response.status === 401 ||
            response.status === 403) {

            window.location.replace("/");
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load orders.");
        }

        const orders = await response.json();

        adminOrdersList.innerHTML = "";

        if (orders.length === 0) {

            adminOrdersList.textContent = "No orders found.";
            return;
        }

        orders.forEach(order => {

            const card = document.createElement("article");

            card.className = "admin-order-card";

            const header = document.createElement("div");

            header.className = "admin-order-header";

            const title = createOrderElement(
                "h3",
                "Order #" + order.id
            );

            const status = createOrderElement(
                "span",
                order.status,
                "order-status " + order.status.toLowerCase()
            );

            header.append(title, status);

            const date = createOrderElement(
                "p",
                new Date(order.createdAt).toLocaleString(),
                "admin-order-date"
            );

            const customer = document.createElement("div");

            customer.className = "admin-order-customer";

            customer.append(

                createOrderElement(
                    "h4", "Customer Information"
                ),

                createOrderElement(
                    "p", "Name: " + order.fullName
                ),

                createOrderElement(
                    "p", "Email: " + (order.email || "Unknown")
                ),

                createOrderElement(
                    "p", "Phone: " + order.phone
                ),

                createOrderElement(
                    "p", "City: " + order.city
                ),

                createOrderElement(
                    "p", "Address: " + order.address
                )
            );

            const items = document.createElement("div");

            items.className = "admin-order-items";

            items.appendChild(
                createOrderElement("h4", "Ordered Products")
            );

            order.items.forEach(item => {

                const itemRow = document.createElement("div");

                itemRow.className = "admin-order-item";

                const image = document.createElement("img");

                image.src = item.imageUrl;
                image.alt = item.productName;

                const details = document.createElement("div");

                details.append(

                    createOrderElement(
                        "h4", item.productName
                    ),

                    createOrderElement(
                        "p", "Quantity: " + item.quantity
                    ),

                    createOrderElement(
                        "p",
                        "Unit Price: " +
                        item.unitPrice.toFixed(2) + " ₾"
                    )
                );

                const price = createOrderElement(
                    "p",
                    (item.unitPrice * item.quantity)
                        .toFixed(2) + " ₾",
                    "admin-order-item-price"
                );

                itemRow.append(image, details, price);

                items.appendChild(itemRow);
            });

            const summary = document.createElement("div");

            summary.className = "admin-order-summary";

            summary.append(

                createOrderElement(
                    "h3",
                    "Total: " +
                    order.totalPrice.toFixed(2) + " ₾"
                ),

                createOrderElement(
                    "p",
                    "Payment: " + order.paymentStatus
                )
            );

            const controls = document.createElement("div");

            controls.className = "admin-order-controls";

            const select = document.createElement("select");

            select.setAttribute("aria-label", "Order status");

            orderStatuses.forEach(orderStatus => {

                const option = document.createElement("option");

                option.value = orderStatus;
                option.textContent = orderStatus;

                select.appendChild(option);
            });

            select.value = order.status;

            const updateButton = createOrderElement(
                "button",
                "Update Status"
            );

            const message = createOrderElement(
                "p",
                "",
                "admin-order-message"
            );

            message.setAttribute("aria-live", "polite");

            updateButton.addEventListener("click", async () => {

                if (select.value === order.status) {

                    message.textContent =
                        "Order status has not changed.";

                    return;
                }

                if (select.value === "Cancelled") {

                    const confirmed = confirm(
                        "Are you sure you want to cancel this order?"
                    );

                    if (!confirmed) {
                        return;
                    }
                }

                await updateOrderStatus(
                    order.id,
                    select.value,
                    updateButton,
                    select,
                    message
                );
            });

            controls.append(select, updateButton);

            card.append(
                header,
                date,
                customer,
                items,
                summary,
                controls,
                message
            );

            adminOrdersList.appendChild(card);
        });

    } catch (error) {

        console.error(error);

        adminOrdersList.textContent =
            "Unable to load orders.";
    }
}

async function updateOrderStatus(
    orderId,
    status,
    button,
    select,
    message
) {

    if (!orderStatuses.includes(status)) {

        message.textContent = "Invalid order status.";
        return;
    }

    button.disabled = true;
    select.disabled = true;

    message.textContent = "Updating status...";

    try {

        const response = await fetch(
            `/api/admin/orders/${orderId}/status`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: status
                })
            }
        );

        if (response.status === 401 ||
            response.status === 403) {

            window.location.replace("/");
            return;
        }

        if (!response.ok) {

            const data = await response.json()
                .catch(() => ({}));

            message.textContent =
                data.message || "Unable to update status.";

            return;
        }

        await loadAdminOrders();
        await loadDashboard();

    } catch (error) {

        console.error(error);

        message.textContent =
            "Something went wrong. Please try again.";

    } finally {

        button.disabled = false;
        select.disabled = false;
    }
}