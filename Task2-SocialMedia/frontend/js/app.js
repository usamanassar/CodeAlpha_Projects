// App State
let currentUserData = null;
let viewingUser = null;
let isFollowing = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (!authToken) {
        showPage('auth');
    } else {
        loadCurrentUser();
        showPage('feed');
    }
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('search-users').addEventListener('input', (e) => {
        if (e.target.value.length > 0) {
            searchAndShowUsers(e.target.value);
        }
    });
}

// Pages
function showPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(page + '-page').classList.add('active');

    if (page === 'feed') loadFeed();
    if (page === 'profile') loadMyProfile();
    if (page === 'explore') loadExplore();
}

// Auth
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    document.getElementById(tab + '-form').classList.add('active');
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    const result = await login(username, password);
    if (result.token) {
        await loadCurrentUser();
        showPage('feed');
    } else {
        alert('Login failed');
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
    if (result.id) {
        alert('Registration successful! Please login.');
        switchAuthTab('login');
    } else {
        alert('Registration failed');
    }
}

async function handleLogout() {
    authToken = null;
    localStorage.removeItem('authToken');
    showPage('auth');
}

// User Functions
async function loadCurrentUser() {
    const profile = await getProfile();
    if (profile) {
        currentUserData = profile;
        document.getElementById('sidebar-username').textContent = profile.username;
        document.getElementById('sidebar-followers').textContent = profile.followers_count + ' followers';
        document.getElementById('sidebar-following').textContent = profile.following_count + ' following';
    }
}

// Feed
async function loadFeed() {
    const posts = await getFeed();
    renderPosts(posts, 'posts-feed');
}

async function submitPost() {
    const content = document.getElementById('post-content').value;
    if (!content) {
        alert('Post content is required');
        return;
    }

    const result = await createPost(content);
    if (result.id) {
        document.getElementById('post-content').value = '';
        loadFeed();
    } else {
        alert('Failed to create post');
    }
}

// Render Posts
function renderPosts(posts, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = posts.map(post => `
        <div class="post">
            <div class="post-header">
                <div class="post-author" onclick="viewUserProfile('${post.author.username}')">
                    <div class="post-avatar">👤</div>
                    <div class="post-author-info">
                        <h4>${post.author.username}</h4>
                        <small>${new Date(post.created_at).toLocaleDateString()}</small>
                    </div>
                </div>
                <button class="post-menu">⋯</button>
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-stats">
                <span>${post.likes_count} likes • ${post.comments_count} comments</span>
            </div>
            <div class="post-actions">
                <button class="action-btn ${post.is_liked ? 'liked' : ''}" onclick="toggleLike(${post.id}, this)">
                    ${post.is_liked ? '❤️' : '🤍'} Like
                </button>
                <button class="action-btn" onclick="toggleComments(${post.id})">💬 Comment</button>
                <button class="action-btn">↗️ Share</button>
            </div>
            <div class="comments hidden" id="comments-${post.id}">
                ${post.comments.map(c => `
                    <div class="comment">
                        <div class="comment-author">${c.author.username}</div>
                        <div class="comment-content">${c.content}</div>
                        <div class="comment-time">${new Date(c.created_at).toLocaleDateString()}</div>
                    </div>
                `).join('')}
                <div class="add-comment">
                    <input type="text" placeholder="Add a comment..." id="comment-input-${post.id}">
                    <button onclick="submitComment(${post.id})">Post</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function toggleLike(postId, btn) {
    if (btn.classList.contains('liked')) {
        await unlikePost(postId);
        btn.classList.remove('liked');
        btn.textContent = '🤍 Like';
    } else {
        await likePost(postId);
        btn.classList.add('liked');
        btn.textContent = '❤️ Like';
    }
    loadFeed();
}

function toggleComments(postId) {
    const comments = document.getElementById(`comments-${postId}`);
    comments.classList.toggle('hidden');
}

async function submitComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const content = input.value;
    if (!content) return;

    await addComment(postId, content);
    input.value = '';
    loadFeed();
}

// Profile
async function loadMyProfile() {
    const profile = currentUserData;
    const posts = await getUserPosts(profile.username);

    document.getElementById('profile-name').textContent = profile.username;
    document.getElementById('profile-bio').textContent = profile.bio || 'No bio yet';
    document.getElementById('profile-posts').textContent = posts.length;
    document.getElementById('profile-followers').textContent = profile.followers_count;
    document.getElementById('profile-following').textContent = profile.following_count;

    document.getElementById('edit-profile-btn').classList.remove('hidden');
    document.getElementById('follow-btn').classList.add('hidden');

    renderPosts(posts, 'user-posts');
}

function editProfile() {
    document.getElementById('edit-profile-modal').classList.remove('hidden');
    document.getElementById('overlay').classList.add('active');
    document.getElementById('edit-bio').value = currentUserData.bio || '';
}

async function saveProfile() {
    const bio = document.getElementById('edit-bio').value;
    await updateProfile(bio);
    closeEditProfile();
    loadMyProfile();
}

function closeEditProfile() {
    document.getElementById('edit-profile-modal').classList.add('hidden');
    document.getElementById('overlay').classList.remove('active');
}

function closeModals() {
    document.getElementById('edit-profile-modal').classList.add('hidden');
    document.getElementById('overlay').classList.remove('active');
}

// Other User Profile
async function viewUserProfile(username) {
    if (username === currentUserData.username) {
        showPage('profile');
        return;
    }

    showPage('other-profile');
    const profiles = await searchUsers(username);
    const profile = profiles.find(p => p.username === username);
    
    if (!profile) {
        alert('User not found');
        return;
    }

    const posts = await getUserPosts(username);
    
    document.getElementById('other-profile-name').textContent = profile.username;
    document.getElementById('other-profile-bio').textContent = profile.bio || 'No bio';
    document.getElementById('other-profile-posts').textContent = posts.length;
    document.getElementById('other-profile-followers').textContent = profile.followers_count;
    document.getElementById('other-profile-following').textContent = profile.following_count;

    renderPosts(posts, 'other-user-posts');
    viewingUser = profile;
}

async function toggleFollowOther() {
    if (isFollowing) {
        await unfollowUser(viewingUser.id);
        isFollowing = false;
        document.getElementById('follow-other-btn').textContent = 'Follow';
    } else {
        await followUser(viewingUser.id);
        isFollowing = true;
        document.getElementById('follow-other-btn').textContent = 'Following';
    }
}

// Explore
async function loadExplore() {
    const results = document.getElementById('search-results');
    results.innerHTML = '<p>Search for users above to explore</p>';
}

async function searchAndShowUsers(query) {
    const profiles = await searchUsers(query);
    const results = document.getElementById('search-results');
    
    results.innerHTML = profiles.map(p => `
        <div class="user-card-result" onclick="viewUserProfile('${p.username}')">
            <div class="user-card-result-info">
                <div class="user-card-result-avatar">👤</div>
                <div>
                    <h4>${p.username}</h4>
                    <small>${p.followers_count} followers</small>
                </div>
            </div>
            <button class="btn btn-primary" onclick="event.stopPropagation(); toggleFollowSearch(${p.id})">Follow</button>
        </div>
    `).join('');

    showPage('explore');
}

async function toggleFollowSearch(userId) {
    await followUser(userId);
    alert('User followed');
}
