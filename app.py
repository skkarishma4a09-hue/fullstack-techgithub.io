"""
AuraStore Full Stack Web Application - Advanced E-Commerce Platform
Flask Entry Point with SQLite database, Flask-Login, and REST API.
"""

import os
import uuid
from datetime import datetime
from flask import Flask, request, jsonify, render_template, redirect, url_for, flash, session
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from models import db, User, Product, Order, OrderItem, Review

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'aurastore-super-secret-key-2026')
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///ecommerce.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Initialize Database with Seed Products & Admin Account
@app.cli.command("init-db")
def init_db():
    """Initializes the database and seeds starter products and admin user."""
    db.create_all()
    seed_data()
    print("Database initialized successfully.")

def seed_data():
    if not User.query.filter_by(email='admin@aurastore.com').first():
        admin = User(
            name='AuraStore Admin',
            email='admin@aurastore.com',
            role='admin',
            phone='+1 (800) 555-0199',
            address='100 Tech Park Way',
            city='San Francisco',
            state='CA',
            postal_code='94103'
        )
        admin.set_password('password123')
        db.session.add(admin)

    if not User.query.filter_by(email='john@aurastore.com').first():
        customer = User(
            name='John Doe',
            email='john@aurastore.com',
            role='customer',
            phone='+1 (555) 321-7890',
            address='123 Market Street, Apt 4B',
            city='San Francisco',
            state='CA',
            postal_code='94103'
        )
        customer.set_password('password123')
        db.session.add(customer)

    if Product.query.count() == 0:
        sample_products = [
            Product(
                name="Sony WH-1000XM5 Wireless Headphones",
                description="Industry-leading noise canceling with two processors and 8 microphones. Up to 30-hour battery life with quick charging.",
                category="Electronics",
                price=349.99,
                original_price=399.99,
                stock=24,
                image="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                rating=4.9,
                num_reviews=128,
                featured=True
            ),
            Product(
                name="Apple Watch Series 9 GPS 45mm",
                description="Smarter, brighter, and mightier. Advanced health and fitness sensors with Double Tap gesture control.",
                category="Electronics",
                price=389.00,
                original_price=429.00,
                stock=18,
                image="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
                rating=4.8,
                num_reviews=94,
                featured=True
            ),
            Product(
                name="Nike Air Max Retro Premium Sneakers",
                description="Iconic design meets cutting-edge Air cushioning for all-day streetwear comfort and traction.",
                category="Fashion",
                price=145.00,
                original_price=175.00,
                stock=30,
                image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
                rating=4.7,
                num_reviews=76,
                featured=True
            ),
            Product(
                name="De'Longhi Espresso Coffee Machine",
                description="15-bar professional pump pressure with adjustable manual cappuccino system for barista-quality drinks at home.",
                category="Home",
                price=199.95,
                original_price=249.95,
                stock=12,
                image="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
                rating=4.8,
                num_reviews=45,
                featured=False
            )
        ]
        db.session.bulk_save_objects(sample_products)

    db.session.commit()

# --- API ROUTES ---

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "AuraStore Backend Engine", "version": "2.4.0"})

@app.route('/api/thank-you/<order_number>', methods=['GET'])
def get_thank_you_order(order_number):
    order = Order.query.filter_by(order_number=order_number).first()
    if not order:
        return jsonify({"error": "Order not found"}), 404
    
    order_dict = order.to_dict()
    return jsonify({
        "order": order_dict,
        "summary": {
            "orderNumber": order.order_number,
            "estimatedDelivery": "3-5 Business Days",
            "supportEmail": "support@aurastore.com",
            "supportPhone": "+1 (800) 555-0199",
            "trackingNumber": f"TRK-{order.order_number.replace('ORD-', '').replace('CA-', '')}",
            "message": "Thank you for your purchase at AuraStore! We have received your order and our fulfillment team is preparing it for shipment."
        }
    })

@app.route('/api/products', methods=['GET'])
def get_products():
    category = request.args.get('category')
    search = request.args.get('search')
    query = Product.query
    if category and category != 'all':
        query = query.filter_by(category=category)
    if search:
        query = query.filter(Product.name.ilike(f'%{search}%'))
    products = query.all()
    return jsonify([p.to_dict() for p in products])

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    product = Product.query.get_or_404(product_id)
    return jsonify(product.to_dict())

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    name = data.get('name', '').strip()
    password = data.get('password', '')

    if not email or not name or not password:
        return jsonify({"error": "Missing required fields"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 400

    user = User(name=name, email=email, role='customer')
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    login_user(user)
    return jsonify({"message": "Registration successful", "user": user.to_dict()}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    login_user(user)
    return jsonify({"message": "Login successful", "user": user.to_dict()})

@app.route('/api/auth/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out successfully"})

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json() or {}
    items_data = data.get('items', [])
    if not items_data:
        return jsonify({"error": "Order items cannot be empty"}), 400

    order_num = f"CA-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:4].upper()}"
    
    order = Order(
        order_number=order_num,
        user_id=current_user.id if current_user.is_authenticated else None,
        customer_name=data.get('customerName', 'Guest'),
        email=data.get('email', ''),
        phone=data.get('phone', ''),
        address=data.get('address', ''),
        city=data.get('city', ''),
        state=data.get('state', ''),
        postal_code=data.get('postalCode', ''),
        subtotal=float(data.get('subtotal', 0)),
        tax=float(data.get('tax', 0)),
        shipping=float(data.get('shipping', 0)),
        discount=float(data.get('discount', 0)),
        total=float(data.get('total', 0)),
        payment_method=data.get('paymentMethod', 'Cash on Delivery'),
        payment_status='Paid' if data.get('paymentMethod') == 'Demo Card Payment' else 'Pending',
        status='Pending'
    )
    db.session.add(order)
    db.session.flush()

    for item in items_data:
        order_item = OrderItem(
            order_id=order.id,
            product_id=int(item['productId']),
            product_name=item['productName'],
            product_image=item['productImage'],
            price=float(item['price']),
            quantity=int(item['quantity']),
            subtotal=float(item['price']) * int(item['quantity'])
        )
        db.session.add(order_item)

        # Deduct stock
        product = Product.query.get(int(item['productId']))
        if product:
            product.stock = max(0, product.stock - int(item['quantity']))

    db.session.commit()
    return jsonify({"message": "Order created successfully", "order": order.to_dict()}), 201

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        seed_data()
    app.run(host='0.0.0.0', port=5000, debug=True)
