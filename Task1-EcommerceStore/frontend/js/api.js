// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

let authToken = localStorage.getItem('authToken');
let currentUser = null;

// Auth Functions
async function register(username, email, password, firstName = '', lastName = '') {
    try {
        const response = await fetch(`${API_BASE_URL}/register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username, email, password, password_confirm: password,
                first_name: firstName, last_name: lastName
            })
        });
        const data = await response.json();
        if (response.ok) {
            return { success: true, data };
        }
        return { success: false, error: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

async function login(username, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (response.ok) {
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            return { success: true, data };
        }
        return { success: false, error: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
}

// Category Functions
async function getCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories/`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
}

// Product Functions
async function getProducts(search = '', category = '') {
    try {
        let url = `${API_BASE_URL}/products/?`;
        if (search) url += `search=${search}&`;
        if (category) url += `category__id=${category}&`;
        
        const response = await fetch(url);
        const data = await response.json();
        return data.results || data;
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

async function getProductById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${id}/`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

// Cart Functions
async function getCart() {
    if (!authToken) return { items: [], total_price: 0, total_items: 0 };
    
    try {
        const response = await fetch(`${API_BASE_URL}/cart/`, {
            headers: { 'Authorization': `Token ${authToken}` }
        });
        const data = await response.json();
        return Array.isArray(data) ? data[0] : data;
    } catch (error) {
        console.error('Error fetching cart:', error);
        return { items: [], total_price: 0, total_items: 0 };
    }
}

async function addToCart(productId, quantity = 1) {
    if (!authToken) {
        alert('Please login to add items to cart');
        return false;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/cart/add_item/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}`
            },
            body: JSON.stringify({ product_id: productId, quantity })
        });
        return response.ok;
    } catch (error) {
        console.error('Error adding to cart:', error);
        return false;
    }
}

async function updateCartItem(itemId, quantity) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/update_item/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}`
            },
            body: JSON.stringify({ item_id: itemId, quantity })
        });
        return response.ok;
    } catch (error) {
        console.error('Error updating cart item:', error);
        return false;
    }
}

async function removeFromCart(itemId) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/remove_item/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}`
            },
            body: JSON.stringify({ item_id: itemId })
        });
        return response.ok;
    } catch (error) {
        console.error('Error removing from cart:', error);
        return false;
    }
}

// Order Functions
async function createOrder(email, phone, shippingAddress) {
    try {
        const response = await fetch(`${API_BASE_URL}/orders/create_order/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}`
            },
            body: JSON.stringify({
                email, phone, shipping_address: shippingAddress
            })
        });
        const data = await response.json();
        return response.ok ? { success: true, data } : { success: false, error: data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

async function getOrders() {
    if (!authToken) return [];

    try {
        const response = await fetch(`${API_BASE_URL}/orders/`, {
            headers: { 'Authorization': `Token ${authToken}` }
        });
        const data = await response.json();
        return Array.isArray(data) ? data : data.results || [];
    } catch (error) {
        console.error('Error fetching orders:', error);
        return [];
    }
}
