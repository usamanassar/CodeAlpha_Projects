import os
from django.core.management.base import BaseCommand
from store.models import Category, Product


class Command(BaseCommand):
    help = 'Populate database with sample products'

    def handle(self, *args, **options):
        # Create categories
        categories_data = [
            {'name': 'Electronics', 'description': 'Electronic devices and gadgets'},
            {'name': 'Fashion', 'description': 'Clothing and accessories'},
            {'name': 'Home & Garden', 'description': 'Home and garden items'},
        ]

        for cat_data in categories_data:
            Category.objects.get_or_create(**cat_data)

        # Create sample products
        products_data = [
            {
                'name': 'Wireless Headphones',
                'description': 'High-quality wireless headphones with noise cancellation',
                'price': 99.99,
                'category': 'Electronics',
                'stock': 50,
                'is_active': True,
            },
            {
                'name': 'Smart Watch',
                'description': 'Advanced smartwatch with health tracking',
                'price': 299.99,
                'category': 'Electronics',
                'stock': 30,
                'is_active': True,
            },
            {
                'name': 'Summer T-Shirt',
                'description': 'Comfortable cotton t-shirt for summer',
                'price': 29.99,
                'category': 'Fashion',
                'stock': 100,
                'is_active': True,
            },
            {
                'name': 'Blue Jeans',
                'description': 'Classic blue denim jeans',
                'price': 59.99,
                'category': 'Fashion',
                'stock': 75,
                'is_active': True,
            },
        ]

        for prod_data in products_data:
            category = Category.objects.get(name=prod_data.pop('category'))
            Product.objects.get_or_create(
                name=prod_data['name'],
                defaults={**prod_data, 'category': category}
            )

        self.stdout.write(self.style.SUCCESS('Successfully populated database'))
