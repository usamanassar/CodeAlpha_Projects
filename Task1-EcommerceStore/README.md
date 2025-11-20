# Task 1: E-Commerce Store

A full-stack e-commerce application with Django backend and responsive frontend.

## Features

✅ **Product Catalog**
- Browse products by category
- Product search functionality
- Product details modal

✅ **Shopping Cart**
- Add/remove items
- Update quantities
- Persistent cart storage

✅ **User Management**
- User registration & login
- User authentication
- Profile management

✅ **Order Processing**
- Checkout flow
- Order history
- Order tracking

✅ **Responsive Design**
- Mobile-friendly interface
- Tablet optimized
- Desktop support

## Backend Setup (Django)

### Requirements
- Python 3.8+
- pip (Python package manager)

### Installation

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # On Windows
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

5. Create superuser (admin):
```bash
python manage.py createsuperuser
```

6. Populate sample data (optional):
```bash
python manage.py populate_db
```

7. Run development server:
```bash
python manage.py runserver
```

The backend will run on `http://localhost:8000`

### API Endpoints

**Products:**
- GET `/api/products/` - List all products
- GET `/api/products/{id}/` - Get product details
- GET `/api/products/featured/` - Get featured products
- GET `/api/products/by_category/?category_id=1` - Filter by category

**Categories:**
- GET `/api/categories/` - List all categories

**Cart:**
- GET `/api/cart/` - View cart
- POST `/api/cart/add_item/` - Add item to cart
- POST `/api/cart/remove_item/` - Remove item from cart
- POST `/api/cart/update_item/` - Update item quantity

**Orders:**
- GET `/api/orders/` - List user orders
- POST `/api/orders/create_order/` - Create order

**Authentication:**
- POST `/api/register/` - Register new user
- POST `/api/user/` - Get/update user details

## Frontend Setup

### Requirements
- Modern web browser
- Live Server or any HTTP server

### Installation

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Open with live server:
- Using VS Code: Right-click `index.html` → "Open with Live Server"
- Or use Python: `python -m http.server 3000`

The frontend will run on `http://localhost:3000`

## File Structure

```
Task1-EcommerceStore/
├── backend/
│   ├── ecommerce/          # Django project settings
│   ├── store/              # Main app
│   │   ├── models.py       # Database models
│   │   ├── views.py        # API views
│   │   ├── serializers.py  # DRF serializers
│   │   └── urls.py         # URL routing
│   ├── manage.py           # Django CLI
│   └── requirements.txt    # Python dependencies
└── frontend/
    ├── index.html          # Main page
    ├── css/
    │   └── styles.css      # Styling (responsive)
    └── js/
        ├── api.js          # API calls
        └── app.js          # Main app logic
```

## Database Models

**Product** - Store product information
**Category** - Product categories
**Cart** - User shopping cart
**CartItem** - Items in cart
**Order** - Customer orders
**OrderItem** - Items in orders

## Key Technologies

- **Backend**: Django, Django REST Framework
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Database**: SQLite (default)
- **Authentication**: Token-based
- **API**: RESTful

## Security Features

- CORS configuration
- Authentication required for cart/orders
- Input validation
- Password hashing
- CSRF protection

## Mobile Responsiveness

The application features:
- Responsive grid layouts
- Mobile-first design
- Touch-friendly buttons
- Flexible navigation
- Optimized for all screen sizes

## Testing

1. Start backend server
2. Start frontend server
3. Register a new account
4. Browse products
5. Add items to cart
6. Proceed to checkout
7. Place order

## Future Enhancements

- Payment gateway integration (Stripe, PayPal)
- Product reviews and ratings
- Wishlist functionality
- Email notifications
- Admin dashboard
- Advanced search filters
- Product recommendations

## License

This project is for educational purposes.
