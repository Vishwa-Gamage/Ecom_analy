import mysql.connector
from faker import Faker
import random
from datetime import datetime, timedelta

# Database Configuration
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',  # <--- UPDATE THIS
    'database': 'ecom_analytics'
}

fake = Faker()

def get_db_connection():
    return mysql.connector.connect(**db_config)

def seed_data():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    print("Seeding Data... This may take a moment.")

    # 1. Seed Products
    categories = ['Electronics', 'Clothing', 'Home', 'Books', 'Toys']
    products = []
    for _ in range(20):
        name = fake.word().capitalize() + " " + fake.word().capitalize()
        cat = random.choice(categories)
        price = round(random.uniform(10, 500), 2)
        cursor.execute("INSERT INTO Products (ProductName, Category, Price) VALUES (%s, %s, %s)", (name, cat, price))
        products.append(cursor.lastrowid)
    
    # 2. Seed Customers
    customer_ids = []
    segments = ['Regular', 'Premium', 'New']
    for _ in range(50):
        name = fake.name()
        region = fake.city()
        segment = random.choice(segments)
        cursor.execute("INSERT INTO Customers (FullName, Region, Segment) VALUES (%s, %s, %s)", (name, region, segment))
        customer_ids.append(cursor.lastrowid)

    # 3. Seed Time Dimension & Orders
    start_date = datetime(2023, 1, 1)
    for i in range(365): # One year of data
        current_date = start_date + timedelta(days=i)
        date_str = current_date.strftime('%Y-%m-%d')
        month = current_date.strftime('%B')
        quarter = f"Q{(current_date.month-1)//3 + 1}"
        year = current_date.year
        
        # Insert into Time_Dim
        cursor.execute("INSERT IGNORE INTO Time_Dim (Date, Month, Quarter, Year) VALUES (%s, %s, %s, %s)", 
                       (date_str, month, quarter, year))
        
        # Create random orders for this date
        if random.random() > 0.3: # 70% chance of orders on a day
            for _ in range(random.randint(1, 5)):
                cust_id = random.choice(customer_ids)
                total_amount = 0
                
                # Create Order first
                cursor.execute("INSERT INTO Orders (CustomerID, OrderDate, TotalAmount) VALUES (%s, %s, %s)", 
                               (cust_id, date_str, 0))
                order_id = cursor.lastrowid
                
                # Create Order Items
                for _ in range(random.randint(1, 3)):
                    prod_id = random.choice(products)
                    qty = random.randint(1, 5)
                    # Fetch price
                    cursor.execute("SELECT Price FROM Products WHERE ProductID = %s", (prod_id,))
                    price = cursor.fetchone()[0]
                    subtotal = price * qty
                    total_amount += float(subtotal)
                    
                    cursor.execute("INSERT INTO Order_Items (OrderID, ProductID, Quantity, Subtotal) VALUES (%s, %s, %s, %s)",
                                   (order_id, prod_id, qty, subtotal))
                
                # Update Order Total
                cursor.execute("UPDATE Orders SET TotalAmount = %s WHERE OrderID = %s", (total_amount, order_id))

    conn.commit()
    cursor.close()
    conn.close()
    print("Database Seeded Successfully!")

if __name__ == "__main__":
    seed_data()