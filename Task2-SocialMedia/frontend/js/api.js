const API_BASE = 'http://localhost:8000/api';
let authToken = localStorage.getItem('authToken');
let currentUser = null;

// Auth
async function register(username, email, password) {
    try {
        const res = await fetch(`${API_BASE}/register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, password_confirm: password, first_name: '', last_name: '' })
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

async function login(username, password) {
    try {
        const res = await fetch(`${API_BASE}/auth/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok && data.token) {
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
        }
        return data;
    } catch (e) { return { error: e.message }; }
}

// Posts
async function getFeed() {
    try {
        const res = await fetch(`${API_BASE}/posts/feed/`, {
            headers: { 'Authorization': `Token ${authToken}` }
        });
        return await res.json();
    } catch (e) { return []; }
}

async function createPost(content, image = null) {
    const formData = new FormData();
    formData.append('content', content);
    if (image) formData.append('image', image);

    try {
        const res = await fetch(`${API_BASE}/posts/create_post/`, {
            method: 'POST',
            headers: { 'Authorization': `Token ${authToken}` },
            body: formData
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

async function likePost(postId) {
    try {
        const res = await fetch(`${API_BASE}/posts/${postId}/like_post/`, {
            method: 'POST',
            headers: { 'Authorization': `Token ${authToken}` }
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

async function unlikePost(postId) {
    try {
        const res = await fetch(`${API_BASE}/posts/${postId}/unlike_post/`, {
            method: 'POST',
            headers: { 'Authorization': `Token ${authToken}` }
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

// Comments
async function addComment(postId, content) {
    try {
        const res = await fetch(`${API_BASE}/comments/add_comment/`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}` 
            },
            body: JSON.stringify({ post_id: postId, content })
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

// Profile
async function getProfile() {
    try {
        const res = await fetch(`${API_BASE}/profiles/me/`, {
            headers: { 'Authorization': `Token ${authToken}` }
        });
        return await res.json();
    } catch (e) { return null; }
}

async function getUserProfile(userId) {
    try {
        const res = await fetch(`${API_BASE}/profiles/${userId}/`);
        return await res.json();
    } catch (e) { return null; }
}

async function getUserPosts(username) {
    try {
        const res = await fetch(`${API_BASE}/posts/user_posts/?username=${username}`);
        return await res.json();
    } catch (e) { return []; }
}

async function updateProfile(bio) {
    try {
        const res = await fetch(`${API_BASE}/profiles/update_profile/`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}` 
            },
            body: JSON.stringify({ bio })
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

// Follow
async function followUser(userId) {
    try {
        const res = await fetch(`${API_BASE}/follow/follow_user/`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}` 
            },
            body: JSON.stringify({ user_id: userId })
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

async function unfollowUser(userId) {
    try {
        const res = await fetch(`${API_BASE}/follow/unfollow_user/`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}` 
            },
            body: JSON.stringify({ user_id: userId })
        });
        return await res.json();
    } catch (e) { return { error: e.message }; }
}

// Users
async function searchUsers(query) {
    try {
        const res = await fetch(`${API_BASE}/profiles/`);
        const data = await res.json();
        return data.filter(p => p.username.toLowerCase().includes(query.toLowerCase()));
    } catch (e) { return []; }
}
