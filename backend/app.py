import os
import psycopg2
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from datetime import datetime

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

def get_db_connection():
    """Create and return a database connection"""
    try:
        conn = psycopg2.connect(
            host=os.getenv('DB_HOST'),
            port=os.getenv('DB_PORT'),
            database=os.getenv('DB_NAME'),
            user=os.getenv('DB_USER'),
            password=os.getenv('DB_PASSWORD')
        )
        return conn
    except psycopg2.Error as e:
        print(f"Error connecting to database: {e}")
        return None

def init_database():
    """Initialize database tables if they don't exist"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        cursor = conn.cursor()
        
        # Create orders table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                customer_name VARCHAR(255) NOT NULL,
                cake_type VARCHAR(50) NOT NULL,
                quantity INTEGER NOT NULL,
                total_price DECIMAL(10,2) NOT NULL,
                status VARCHAR(50) NOT NULL DEFAULT 'pendiente',
                order_date DATE NOT NULL,
                delivery_date DATE,
                notes TEXT
            );
        """)
        
        # Create stock table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS stock (
                id SERIAL PRIMARY KEY,
                cake_type VARCHAR(50) UNIQUE NOT NULL,
                quantity INTEGER NOT NULL,
                min_stock INTEGER NOT NULL,
                price DECIMAL(10,2) NOT NULL
            );
        """)
        
        # Insert initial stock data if empty
        cursor.execute("SELECT COUNT(*) FROM stock;")
        if cursor.fetchone()[0] == 0:
            cursor.execute("""
                INSERT INTO stock (cake_type, quantity, min_stock, price) VALUES
                ('con-nueces', 15, 5, 2500.00),
                ('sin-nueces', 20, 5, 2200.00);
            """)
        
        conn.commit()
        cursor.close()
        conn.close()
        return True
        
    except psycopg2.Error as e:
        print(f"Error initializing database: {e}")
        if conn:
            conn.close()
        return False

@app.route('/')
def hello_world():
    return 'Hello World!'

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'service': 'Tortas Luly API'
    })

# Metrics endpoint
@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    """Get metrics from the database using direct SQL queries"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Total orders count
        cursor.execute("SELECT COUNT(*) FROM orders;")
        total_orders = cursor.fetchone()[0]
        
        # Total revenue from completed orders
        cursor.execute("SELECT COALESCE(SUM(total_price), 0) FROM orders WHERE status = 'completado';")
        total_revenue = float(cursor.fetchone()[0])
        
        # Pending orders
        cursor.execute("SELECT COUNT(*) FROM orders WHERE status = 'pendiente';")
        pending_orders = cursor.fetchone()[0]
        
        # Completed orders
        cursor.execute("SELECT COUNT(*) FROM orders WHERE status = 'completado';")
        completed_orders = cursor.fetchone()[0]
        
        # Low stock count
        cursor.execute("SELECT COUNT(*) FROM stock WHERE quantity <= min_stock;")
        low_stock = cursor.fetchone()[0]
        
        # Top selling cake
        cursor.execute("""
            SELECT cake_type, SUM(quantity) as total_quantity
            FROM orders 
            WHERE status = 'completado'
            GROUP BY cake_type
            ORDER BY total_quantity DESC
            LIMIT 1;
        """)
        result = cursor.fetchone()
        top_selling_cake = result[0] if result else 'con-nueces'
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'totalOrders': total_orders,
            'totalRevenue': total_revenue,
            'pendingOrders': pending_orders,
            'completedOrders': completed_orders,
            'lowStock': low_stock,
            'topSellingCake': top_selling_cake
        })
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    except Exception as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Unexpected error: {str(e)}'}), 500

# Orders endpoints
@app.route('/api/orders', methods=['GET'])
def get_orders():
    """Get all orders"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, customer_name, cake_type, quantity, total_price, 
                   status, order_date, delivery_date, notes
            FROM orders 
            ORDER BY delivery_date DESC;
        """)
        
        orders = []
        for row in cursor.fetchall():
            orders.append({
                'id': str(row[0]),
                'customerName': row[1],
                'cakeType': row[2],
                'quantity': row[3],
                'totalPrice': float(row[4]),
                'status': row[5],
                'orderDate': row[6].isoformat() if row[6] else None,
                'deliveryDate': row[7].isoformat() if row[7] else None,
                'notes': row[8]
            })
        
        cursor.close()
        conn.close()
        return jsonify(orders)
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500

@app.route('/api/orders', methods=['POST'])
def create_order():
    """Create a new order"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        data = request.get_json()
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT INTO orders (customer_name, cake_type, quantity, total_price, 
                              status, order_date, delivery_date, notes)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id;
        """, (
            data['customerName'],
            data['cakeType'],
            data['quantity'],
            data['totalPrice'],
            data.get('status', 'pendiente'),
            data.get('orderDate', datetime.now().date()),
            data.get('deliveryDate'),
            data.get('notes')
        ))
        
        order_id = cursor.fetchone()[0]
        conn.commit()
        
        # Return the created order
        cursor.execute("""
            SELECT id, customer_name, cake_type, quantity, total_price, 
                   status, order_date, delivery_date, notes
            FROM orders WHERE id = %s;
        """, (order_id,))
        
        row = cursor.fetchone()
        order = {
            'id': str(row[0]),
            'customerName': row[1],
            'cakeType': row[2],
            'quantity': row[3],
            'totalPrice': float(row[4]),
            'status': row[5],
            'orderDate': row[6].isoformat() if row[6] else None,
            'deliveryDate': row[7].isoformat() if row[7] else None,
            'notes': row[8]
        }
        
        cursor.close()
        conn.close()
        return jsonify(order), 201
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500

@app.route('/api/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    """Get a specific order by ID"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, customer_name, cake_type, quantity, total_price, 
                   status, order_date, delivery_date, notes
            FROM orders WHERE id = %s;
        """, (order_id,))
        
        row = cursor.fetchone()
        if not row:
            return jsonify({'error': 'Order not found'}), 404
        
        order = {
            'id': str(row[0]),
            'customerName': row[1],
            'cakeType': row[2],
            'quantity': row[3],
            'totalPrice': float(row[4]),
            'status': row[5],
            'orderDate': row[6].isoformat() if row[6] else None,
            'deliveryDate': row[7].isoformat() if row[7] else None,
            'notes': row[8]
        }
        
        cursor.close()
        conn.close()
        return jsonify(order)
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500

@app.route('/api/orders/<int:order_id>', methods=['PUT'])
def update_order(order_id):
    """Update an order"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        data = request.get_json()
        cursor = conn.cursor()
        
        # Build dynamic update query
        update_fields = []
        values = []
        
        for field, value in data.items():
            if field == 'customerName':
                update_fields.append('customer_name = %s')
                values.append(value)
            elif field == 'cakeType':
                update_fields.append('cake_type = %s')
                values.append(value)
            elif field == 'totalPrice':
                update_fields.append('total_price = %s')
                values.append(value)
            elif field == 'orderDate':
                update_fields.append('order_date = %s')
                values.append(value)
            elif field == 'deliveryDate':
                update_fields.append('delivery_date = %s')
                values.append(value)
            else:
                update_fields.append(f'{field} = %s')
                values.append(value)
        
        if not update_fields:
            return jsonify({'error': 'No valid fields to update'}), 400
        
        values.append(order_id)
        query = f"UPDATE orders SET {', '.join(update_fields)} WHERE id = %s RETURNING id;"
        
        cursor.execute(query, values)
        if not cursor.fetchone():
            return jsonify({'error': 'Order not found'}), 404
        
        conn.commit()
        
        # Return updated order
        cursor.execute("""
            SELECT id, customer_name, cake_type, quantity, total_price, 
                   status, order_date, delivery_date, notes
            FROM orders WHERE id = %s;
        """, (order_id,))
        
        row = cursor.fetchone()
        order = {
            'id': str(row[0]),
            'customerName': row[1],
            'cakeType': row[2],
            'quantity': row[3],
            'totalPrice': float(row[4]),
            'status': row[5],
            'orderDate': row[6].isoformat() if row[6] else None,
            'deliveryDate': row[7].isoformat() if row[7] else None,
            'notes': row[8]
        }
        
        cursor.close()
        conn.close()
        return jsonify(order)
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500

@app.route('/api/orders/<int:order_id>', methods=['DELETE'])
def delete_order(order_id):
    """Delete an order"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM orders WHERE id = %s RETURNING id;", (order_id,))
        
        if not cursor.fetchone():
            return jsonify({'error': 'Order not found'}), 404
        
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({'message': 'Order deleted successfully'})
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500

# Stock endpoints
@app.route('/api/stock', methods=['GET'])
def get_stock():
    """Get all stock items"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT cake_type, quantity, min_stock, price
            FROM stock 
            ORDER BY cake_type;
        """)
        
        stock = []
        for row in cursor.fetchall():
            stock.append({
                'cakeType': row[0],
                'quantity': row[1],
                'minStock': row[2],
                'price': float(row[3])
            })
        
        cursor.close()
        conn.close()
        return jsonify(stock)
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500


# Client endpoints
@app.route('/api/clients', methods=['GET'])
def get_client():
    """Get all clients"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500

    try:
        cursor = conn.cursor()
        cursor.execute("""
                        SELECT C.id, C.full_name, C.phone_number, C.address, SUM(O.total_price) as total_income
                        FROM clients as C, orders as O
                        WHERE C.id = O.client_id
                        GROUP BY C.id
                        ORDER BY total_income DESC;
                       """)

        stock = []
        for row in cursor.fetchall():
            stock.append({
                'id': row[0],
                'fullName': row[1],
                'phoneNumber': row[2],
                'address': row[3],
                'totalIncome': float(row[4])
            })

        cursor.close()
        conn.close()
        return jsonify(stock)

    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500

# Client endpoints
@app.route('/api/clients_selector', methods=['GET'])
def get_client_selector():
    """Get all clients"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500

    try:
        cursor = conn.cursor()
        cursor.execute("""
                        SELECT id as value, full_name as label
                        FROM clients;
                       """)

        stock = []
        for row in cursor.fetchall():
            stock.append({
                'value': row[0],
                'label': row[1],
            })

        cursor.close()
        conn.close()
        return jsonify(stock)

    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500


@app.route('/api/stock/<cake_type>', methods=['PUT'])
def update_stock(cake_type):
    """Update stock quantity for a specific cake type"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        data = request.get_json()
        cursor = conn.cursor()
        
        cursor.execute("""
            UPDATE stock 
            SET quantity = %s 
            WHERE cake_type = %s 
            RETURNING cake_type, quantity, min_stock, price;
        """, (data['quantity'], cake_type))
        
        row = cursor.fetchone()
        if not row:
            return jsonify({'error': 'Cake type not found'}), 404
        
        conn.commit()
        
        stock_item = {
            'cakeType': row[0],
            'quantity': row[1],
            'minStock': row[2],
            'price': float(row[3])
        }
        
        cursor.close()
        conn.close()
        return jsonify(stock_item)
        
    except psycopg2.Error as e:
        if conn:
            conn.close()
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500

def main():
    """Main function to run the application"""
    # Initialize database on startup
    print("Initializing database...")
    if init_database():
        print("Database initialized successfully!")
    else:
        print("Failed to initialize database. Please check your connection settings.")
        return
    
    # Run the application

if __name__ == '__main__':
    main()
    app.run(debug=False, host='0.0.0.0', port=5000)

