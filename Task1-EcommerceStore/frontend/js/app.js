// App State
let cart = { items: [], total_price: 0, total_items: 0 };
let products = [];
let categories = [];

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
    await initializeApp();
    setupEventListeners();
});

async function initializeApp() {
    categories = await getCategories();
    products = await getProducts();
    await updateCart();
    renderCategories();
    renderProducts();
    renderCategoryFilter();
}

function setupEventListeners() {
    document.getElementById('cart-toggle').addEventListener('click', (e) => {
        e.preventDefault();
        toggleCart();
    });

    document.getElementById('user-menu').addEventListener('click', (e) => {
        e.preventDefault();
        toggleAuthModal();
    });

    document.getElementById('search-input').addEventListener('input', (e) => {
        filterAndRenderProducts(e.target.value, document.getElementById('category-filter').value);
    });

    document.getElementById('category-filter').addEventListener('change', (e) => {
        filterAndRenderProducts(document.getElementById('search-input').value, e.target.value);
    });
}

// Render Functions
function renderCategories() {
    const container = document.getElementById('categories-container');
    container.innerHTML = categories.map(cat => `
        <div class="category-card" onclick="filterByCategory(${cat.id})">
            <div style="font-size: 2rem;">🏷️</div>
            <h3>${cat.name}</h3>
            <p style="color: #6B7280; font-size: 0.875rem;">${cat.description || 'Browse items'}</p>
        </div>
    `).join('');
}

function renderProducts(prods = products) {
    const container = document.getElementById('products-container');
    
    if (prods.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">No products found</p>';
        return;
    }

    container.innerHTML = prods.map(product => `
        <div class="product-card">
            <div class="product-image">${getProductEmoji(product.category_name)}</div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-category">${product.category_name}</div>
                <div class="product-description">${product.description.substring(0, 100)}...</div>
                <div class="product-footer">
                    <div class="product-price">$${parseFloat(product.price).toFixed(2)}</div>
                    <div class="product-stock">${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</div>
                </div>
                <div class="product-actions">
                    <button class="btn-view-detail" onclick="showProductDetail(${product.id})">Details</button>
                    <button class="btn-add-cart" onclick="addProductToCart(${product.id})" ${!product.in_stock ? 'disabled' : ''}>
                        Add
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCategoryFilter() {
    const select = document.getElementById('category-filter');
    select.innerHTML += categories.map(cat => `
        <option value="${cat.id}">${cat.name}</option>
    `).join('');
}

async function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    
    if (!cart.items || cart.items.length === 0) {
        cartItemsContainer.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
        return;
    }

    cartItemsContainer.innerHTML = cart.items.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.product.name}</div>
                <div class="cart-item-price">$${parseFloat(item.product.price).toFixed(2)}</div>
                <div class="cart-item-controls">
                    <button onclick="updateItemQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span style="padding: 0 0.5rem;">${item.quantity}</span>
                    <button onclick="updateItemQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    <button onclick="removeItemFromCart(${item.id})" style="color: red;">Remove</button>
                </div>
            </div>
        </div>
    `).join('');

    document.getElementById('cart-total').textContent = `$${parseFloat(cart.total_price).toFixed(2)}`;
    document.querySelector('.cart-count').textContent = cart.total_items;
}

// Product Detail Modal
async function showProductDetail(productId) {
    const product = await getProductById(productId);
    if (!product) return;

    const container = document.getElementById('product-detail-container');
    container.innerHTML = `
        <div class="product-detail">
            <div class="product-detail-image">${getProductEmoji(product.category_name)}</div>
            <div class="product-detail-info">
                <h2>${product.name}</h2>
                <div class="category">${product.category_name}</div>
                <div class="description">${product.description}</div>
                <div class="price">$${parseFloat(product.price).toFixed(2)}</div>
                <div class="stock">
                    <strong>Stock:</strong> ${product.stock} items
                    ${product.in_stock ? '<span style="color: green; margin-left: 1rem;">✓ In Stock</span>' : '<span style="color: red;">Out of Stock</span>'}
                </div>
                <div class="quantity-selector">
                    <label for="qty">Quantity:</label>
                    <button onclick="document.getElementById('qty').value = Math.max(1, parseInt(document.getElementById('qty').value) - 1)">-</button>
                    <input type="number" id="qty" value="1" min="1" max="${product.stock}">
                    <button onclick="document.getElementById('qty').value = Math.min(${product.stock}, parseInt(document.getElementById('qty').value) + 1)">+</button>
                </div>
                <button class="btn btn-primary" onclick="addProductToCart(${product.id}, parseInt(document.getElementById('qty').value))" ${!product.in_stock ? 'disabled' : ''}>
                    Add to Cart
                </button>
            </div>
        </div>
    `;

    openModal('product-modal');
}

// Cart Functions
async function addProductToCart(productId, quantity = 1) {
    if (!authToken) {
        alert('Please login to add items to cart');
        toggleAuthModal();
        return;
    }

    const success = await addToCart(productId, quantity);
    if (success) {
        alert('Product added to cart!');
        await updateCart();
        closeProductModal();
    }
}

async function updateItemQuantity(itemId, newQuantity) {
    if (newQuantity < 1) {
        await removeFromCart(itemId);
    } else {
        await updateCartItem(itemId, newQuantity);
    }
    await updateCart();
}

async function removeItemFromCart(itemId) {
    await removeFromCart(itemId);
    await updateCart();
}

async function updateCart() {
    cart = await getCart();
    await renderCart();
}

function toggleCart() {
    document.getElementById('cart-sidebar').classList.toggle('active');
    document.getElementById('overlay').classList.toggle('active');
}

// Checkout
function goToCheckout() {
    if (!authToken) {
        alert('Please login to checkout');
        toggleAuthModal();
        return;
    }

    if (cart.items.length === 0) {
        alert('Your cart is empty');
        return;
    }

    toggleCart();
    document.getElementById('checkout-page').classList.add('active');
    
    const checkoutItems = document.getElementById('checkout-items');
    checkoutItems.innerHTML = cart.items.map(item => `
        <div class="checkout-item">
            <span>${item.product.name} x${item.quantity}</span>
            <span>$${(parseFloat(item.product.price) * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    document.getElementById('checkout-total').textContent = parseFloat(cart.total_price).toFixed(2);
}

async function submitOrder(e) {
    e.preventDefault();

    const email = document.getElementById('checkout-email').value;
    const phone = document.getElementById('checkout-phone').value;
    const address = document.getElementById('checkout-address').value;

    const result = await createOrder(email, phone, address);
    if (result.success) {
        alert('Order placed successfully!');
        document.getElementById('checkout-form').reset();
        document.getElementById('checkout-page').classList.remove('active');
        await updateCart();
    } else {
        alert('Error placing order: ' + JSON.stringify(result.error));
    }
}

// Filter Functions
async function filterAndRenderProducts(search = '', categoryId = '') {
    let filtered = products;

    if (search) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase())
        );
    }

    if (categoryId) {
        filtered = filtered.filter(p => p.category === parseInt(categoryId));
    }

    renderProducts(filtered);
}

async function filterByCategory(categoryId) {
    document.getElementById('category-filter').value = categoryId;
    filterAndRenderProducts('', categoryId);
}

// Auth Modal
function toggleAuthModal() {
    if (authToken && currentUser) {
        logout();
        alert('Logged out successfully');
        document.getElementById('user-menu').textContent = 'Account';
        return;
    }

    openModal('auth-modal');
    renderAuthModal();
}

function renderAuthModal() {
    const container = document.getElementById('auth-container');
    container.innerHTML = `
        <div class="auth-tabs">
            <button class="auth-tab-btn active" onclick="switchAuthTab('login')">Login</button>
            <button class="auth-tab-btn" onclick="switchAuthTab('register')">Register</button>
        </div>
        <form id="login-form" class="auth-form active" onsubmit="handleLogin(event)">
            <h3>Login</h3>
            <div class="form-group">
                <label>Username:</label>
                <input type="text" id="login-username" required>
            </div>
            <div class="form-group">
                <label>Password:</label>
                <input type="password" id="login-password" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">Login</button>
        </form>
        <form id="register-form" class="auth-form" onsubmit="handleRegister(event)">
            <h3>Register</h3>
            <div class="form-group">
                <label>Username:</label>
                <input type="text" id="register-username" required>
            </div>
            <div class="form-group">
                <label>Email:</label>
                <input type="email" id="register-email" required>
            </div>
            <div class="form-group">
                <label>Password:</label>
                <input type="password" id="register-password" required>
            </div>
            <div class="form-group">
                <label>Confirm Password:</label>
                <input type="password" id="register-confirm" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">Register</button>
        </form>
    `;
}

function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(`${tab}-form`).classList.add('active');
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    const result = await login(username, password);
    if (result.success) {
        alert('Login successful!');
        closeAuthModal();
        document.getElementById('user-menu').textContent = `Logout (${username})`;
        await updateCart();
    } else {
        alert('Login failed: ' + JSON.stringify(result.error));
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirm = document.getElementById('register-confirm').value;

    if (password !== confirm) {
        alert('Passwords do not match');
        return;
    }

    const result = await register(username, email, password);
    if (result.success) {
        alert('Registration successful! Please login.');
        switchAuthTab('login');
    } else {
        alert('Registration failed: ' + JSON.stringify(result.error));
    }
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

function closeAuthModal() {
    document.getElementById('auth-modal').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

function closeProductModal() {
    document.getElementById('product-modal').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

function closeModals() {
    document.getElementById('product-modal').classList.remove('active');
    document.getElementById('auth-modal').classList.remove('active');
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

// Utility Functions
function getProductEmoji(category) {
    const emojis = {
        'Electronics': '📱',
        'Fashion': '👕',
        'Home & Garden': '🏠',
        'default': '🛍️'
    };
    return emojis[category] || emojis['default'];
}
