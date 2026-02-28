from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required
import mysql.connector
from mysql.connector import Error

app = Flask(__name__)
CORS(app)

# --- SECURITY CONFIGURATION ---
app.config["JWT_SECRET_KEY"] = "super-secret-key-change-this"  # Change this in production!
jwt = JWTManager(app)

# Database Configuration
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',  # Kept empty as per your setup
    'database': 'ecom_analytics'
}

def get_db_connection():
    try:
        connection = mysql.connector.connect(**db_config)
        return connection
    except Error as e:
        print(f"Error: {e}")
        return None

@app.route('/')
def home():
    return "E-Commerce Analytics API is Running!"

# --- LOGIN ROUTE ---
@app.route('/api/login', methods=['POST'])
def login():
    username = request.json.get("username", None)
    password = request.json.get("password", None)
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # Check if user exists
    query = "SELECT * FROM AppUsers WHERE Username = %s AND PasswordHash = %s"
    cursor.execute(query, (username, password))
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    if user:
        access_token = create_access_token(identity=username)
        return jsonify(access_token=access_token), 200
    else:
        return jsonify({"msg": "Bad username or password"}), 401


# --- PROTECTED ROUTES WITH DATE FILTERING ---

@app.route('/api/revenue-by-segment', methods=['GET'])
@jwt_required()
def revenue_by_segment():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    
    # 1. Get dates from the React frontend URL
    start_date = request.args.get('start')
    end_date = request.args.get('end')
    
    # 2. Base Query
    query = """
        SELECT c.Segment, SUM(o.TotalAmount) as TotalRevenue
        FROM Customers c
        JOIN Orders o ON c.CustomerID = o.CustomerID
        WHERE 1=1
    """
    params = []
    
    # 3. Add Date Filter if provided
    if start_date and end_date:
        query += " AND o.OrderDate BETWEEN %s AND %s"
        params.extend([start_date, end_date])
        
    query += " GROUP BY c.Segment ORDER BY TotalRevenue DESC;"
    
    cursor.execute(query, tuple(params))
    results = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(results)

@app.route('/api/monthly-sales', methods=['GET'])
@jwt_required()
def monthly_sales():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    
    start_date = request.args.get('start')
    end_date = request.args.get('end')
    
    query = """
        SELECT t.Year, t.Month, SUM(o.TotalAmount) as MonthlyRevenue
        FROM Orders o
        JOIN Time_Dim t ON o.OrderDate = t.Date
        WHERE 1=1
    """
    params = []
    if start_date and end_date:
        query += " AND o.OrderDate BETWEEN %s AND %s"
        params.extend([start_date, end_date])
        
    query += " GROUP BY t.Year, t.Month ORDER BY t.Year, STR_TO_DATE(CONCAT(t.Month, ' 1, 2000'), '%M %d, %Y');"
    
    cursor.execute(query, tuple(params))
    results = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(results)

@app.route('/api/category-analysis', methods=['GET'])
@jwt_required()
def category_analysis():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    
    start_date = request.args.get('start')
    end_date = request.args.get('end')
    
    # Notice we added JOIN Orders so we can filter by OrderDate
    query = """
        SELECT p.Category, COUNT(oi.OrderItemID) as ItemsSold, SUM(oi.Subtotal) as Revenue
        FROM Order_Items oi
        JOIN Products p ON oi.ProductID = p.ProductID
        JOIN Orders o ON oi.OrderID = o.OrderID
        WHERE 1=1
    """
    params = []
    if start_date and end_date:
        query += " AND o.OrderDate BETWEEN %s AND %s"
        params.extend([start_date, end_date])
        
    query += " GROUP BY p.Category ORDER BY Revenue DESC;"
    
    cursor.execute(query, tuple(params))
    results = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(results)

@app.route('/api/olap/rollup', methods=['GET'])
@jwt_required()
def olap_rollup():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    
    start_date = request.args.get('start')
    end_date = request.args.get('end')
    
    query = """
        SELECT 
            IFNULL(t.Year, 'Grand Total') as Year, 
            IFNULL(t.Quarter, 'Yearly Total') as Quarter, 
            SUM(o.TotalAmount) as Revenue
        FROM Orders o
        JOIN Time_Dim t ON o.OrderDate = t.Date
        WHERE 1=1
    """
    params = []
    if start_date and end_date:
        query += " AND o.OrderDate BETWEEN %s AND %s"
        params.extend([start_date, end_date])
        
    query += " GROUP BY t.Year, t.Quarter WITH ROLLUP;"
    
    cursor.execute(query, tuple(params))
    results = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(results)


# --- NEW BI ROUTES ---

@app.route('/api/kpi/aov', methods=['GET'])
@jwt_required()
def get_aov():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    
    start_date = request.args.get('start')
    end_date = request.args.get('end')
    
    query = "SELECT COUNT(OrderID) as TotalOrders, SUM(TotalAmount) as TotalRevenue FROM Orders WHERE 1=1"
    params = []
    if start_date and end_date:
        query += " AND OrderDate BETWEEN %s AND %s"
        params.extend([start_date, end_date])
        
    cursor.execute(query, tuple(params))
    result = cursor.fetchone()
    cursor.close()
    conn.close()
    
    aov = 0
    if result and result['TotalOrders'] > 0:
        aov = float(result['TotalRevenue']) / result['TotalOrders']
        
    return jsonify({
        "AOV": round(aov, 2), 
        "TotalOrders": result['TotalOrders'] if result else 0
    })

@app.route('/api/top-products', methods=['GET'])
@jwt_required()
def top_products():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database connection failed"}), 500
    cursor = conn.cursor(dictionary=True)
    
    start_date = request.args.get('start')
    end_date = request.args.get('end')
    
    query = """
        SELECT p.ProductName, SUM(oi.Subtotal) as TotalRevenue
        FROM Order_Items oi
        JOIN Products p ON oi.ProductID = p.ProductID
        JOIN Orders o ON oi.OrderID = o.OrderID
        WHERE 1=1
    """
    params = []
    if start_date and end_date:
        query += " AND o.OrderDate BETWEEN %s AND %s"
        params.extend([start_date, end_date])
        
    query += " GROUP BY p.ProductID, p.ProductName ORDER BY TotalRevenue DESC LIMIT 5;"
    
    cursor.execute(query, tuple(params))
    results = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True, port=5000)