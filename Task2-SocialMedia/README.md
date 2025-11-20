# Task 2: Social Media Platform

A full-featured social media application built with Django and vanilla JavaScript.

## Features

✅ **User Management**
- User registration & authentication
- User profiles with bio
- Profile pictures (avatar emoji)
- Follow/Unfollow system

✅ **Posts & Content**
- Create posts with text
- Like/Unlike posts
- Comment on posts
- Like comments
- Post feed from followed users
- User-specific post feeds

✅ **Social Features**
- Follow other users
- View follower/following lists
- Search for users
- User discovery/Explore page
- View other user profiles

✅ **Responsive Design**
- Mobile-friendly interface
- Tablet optimized
- Desktop support
- Responsive layout

## Backend Setup (Django)

### Requirements
- Python 3.8+
- pip

### Installation

1. Navigate to backend:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Setup database:
```bash
python manage.py makemigrations
python manage.py migrate
```

5. Create admin user:
```bash
python manage.py createsuperuser
```

6. Run server:
```bash
python manage.py runserver
```

Backend: `http://localhost:8000`

### API Endpoints

**Authentication:**
- POST `/api/register/` - Register user
- POST `/api/auth/login/` - Login user

**Profiles:**
- GET `/api/profiles/` - List all profiles
- GET `/api/profiles/me/` - Get current user profile
- GET `/api/profiles/{id}/` - Get user profile
- PUT `/api/profiles/update_profile/` - Update profile

**Posts:**
- GET `/api/posts/` - List posts
- GET `/api/posts/feed/` - Get user feed
- POST `/api/posts/create_post/` - Create post
- POST `/api/posts/{id}/like_post/` - Like post
- POST `/api/posts/{id}/unlike_post/` - Unlike post
- GET `/api/posts/user_posts/` - Get user's posts

**Comments:**
- POST `/api/comments/add_comment/` - Add comment
- DELETE `/api/comments/{id}/delete_comment/` - Delete comment
- POST `/api/comments/{id}/like_comment/` - Like comment

**Follow:**
- GET `/api/follow/followers/` - Get followers
- GET `/api/follow/following/` - Get following list
- POST `/api/follow/follow_user/` - Follow user
- POST `/api/follow/unfollow_user/` - Unfollow user

## Frontend Setup

### Requirements
- Modern web browser
- Live Server

### Installation

1. Navigate to frontend:
```bash
cd frontend
```

2. Run with Live Server:
- VS Code: Right-click `index.html` → "Open with Live Server"
- Or: `python -m http.server 3000`

Frontend: `http://localhost:3000`

## File Structure

```
Task2-SocialMedia/
├── backend/
│   ├── social_media/        # Project settings
│   ├── social_app/          # Main app
│   │   ├── models.py        # Database models
│   │   ├── views.py         # API views
│   │   ├── serializers.py   # DRF serializers
│   │   └── urls.py          # Routes
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── css/styles.css       # Responsive styling
    └── js/
        ├── api.js           # API calls
        └── app.js           # App logic
```

## Database Models

**UserProfile** - Extended user info with bio
**Post** - User posts
**Comment** - Comments on posts
**Like** - Post likes
**CommentLike** - Comment likes
**Follow** - Follow relationships

## Key Features Details

### Feed System
- Shows posts from followed users
- Real-time like/comment updates
- Chronological ordering

### Comment System
- Add comments to posts
- Like individual comments
- View all comments on post

### Follow System
- Follow/Unfollow users
- View follower count
- See who you're following

### Profile Management
- Edit bio
- Update profile picture (emoji)
- View post count
- See followers/following

## Technologies Used

- **Backend**: Django, DRF
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Database**: SQLite
- **API**: RESTful
- **Auth**: Token-based

## Security Features

- CORS configuration
- Authentication required for actions
- Password validation
- Token-based API auth

## Mobile Responsive

- Flexible sidebar on mobile
- Optimized grid layouts
- Touch-friendly buttons
- Adaptive typography

## Usage

1. Start Django backend
2. Start frontend server
3. Register a new account
4. Explore and follow users
5. Create posts
6. Like/Comment on posts
7. View your profile

## Future Enhancements

- Direct messaging
- Notifications system
- Hashtags and trending
- Post sharing/retweets
- Search filters
- User recommendations
- Email notifications
- Dark mode

## License

Educational project
