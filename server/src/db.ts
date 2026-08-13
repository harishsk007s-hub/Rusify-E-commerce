import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { CATEGORIES, PRODUCTS } from './database.js';

dotenv.config();

const dbHost = process.env.DB_HOST || '127.0.0.1';
const dbPort = parseInt(process.env.DB_PORT || '3306');
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'vinoth_db';

export let pool: mysql.Pool;

export async function initializeDatabase() {
  console.log('[Database] Initializing MySQL connection...');
  
  // 1. Create connection without database specified, to create the database if missing
  const connection = await mysql.createConnection({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword
  });
  
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await connection.end();
  
  // 2. Initialize pool with database name specified
  pool = mysql.createPool({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  console.log(`[Database] Connected to MySQL database "${dbName}"`);
  
  // 3. Create tables
  await createTables();
  
  // 4. Seed categories and products if empty
  await seedDatabase();
}

async function createTables() {
  // Users Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'CUSTOMER',
      phone VARCHAR(50),
      address TEXT,
      city VARCHAR(100),
      state VARCHAR(100),
      zip VARCHAR(50),
      requires_password_change TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);

  // Verify and add requires_password_change column if table already existed without it
  const [columns]: any = await pool.query("SHOW COLUMNS FROM users LIKE 'requires_password_change'");
  if (columns.length === 0) {
    console.log('[Database] Migrating users table: adding requires_password_change column');
    await pool.query("ALTER TABLE users ADD COLUMN requires_password_change TINYINT(1) DEFAULT 0");
  }

  // Categories Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id VARCHAR(100) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      image VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB;
  `);

  // Products Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id VARCHAR(100) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      original_price DECIMAL(10, 2) NOT NULL,
      discount INT DEFAULT 0,
      weight VARCHAR(50) NOT NULL,
      image VARCHAR(255) NOT NULL,
      description TEXT,
      ingredients TEXT,
      rating DECIMAL(3, 2) DEFAULT 4.0,
      reviews_count INT DEFAULT 0,
      best_seller BOOLEAN DEFAULT FALSE,
      featured BOOLEAN DEFAULT FALSE,
      FOREIGN KEY (category) REFERENCES categories(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;
  `);

  // Orders Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(100) PRIMARY KEY,
      user_id INT NULL,
      customer_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(100) NOT NULL,
      address TEXT NOT NULL,
      city VARCHAR(150) NOT NULL,
      state VARCHAR(150) NOT NULL,
      zip VARCHAR(50) NOT NULL,
      subtotal DECIMAL(10, 2) NOT NULL,
      discount_applied DECIMAL(10, 2) DEFAULT 0.00,
      shipping_charge DECIMAL(10, 2) DEFAULT 0.00,
      total DECIMAL(10, 2) NOT NULL,
      payment_method VARCHAR(255) NOT NULL,
      status VARCHAR(100) DEFAULT 'Order Placed',
      delivery_person VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB;
  `);

  // Order Items Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id VARCHAR(100) NOT NULL,
      product_id VARCHAR(100) NOT NULL,
      name VARCHAR(255) NOT NULL,
      quantity INT NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      selected_weight DECIMAL(5, 2) NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;
  `);

  // Order Tracking History Table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_tracking_history (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id VARCHAR(100) NOT NULL,
      status VARCHAR(100) NOT NULL,
      description TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;
  `);
  
  console.log('[Database] MySQL tables verified/created successfully.');
}

async function seedDatabase() {
  // Clean up removed categories from database
  await pool.query("DELETE FROM categories WHERE id IN ('sweets', 'snacks', 'powders')");
  await pool.query("DELETE FROM products WHERE category IN ('sweets', 'snacks', 'powders')");

  // 1. Seed Categories
  const [catRows]: any = await pool.query('SELECT COUNT(*) as count FROM categories');
  if (catRows[0].count === 0) {
    console.log('[Database] Seeding categories...');
    for (const cat of CATEGORIES) {
      await pool.query(
        'INSERT INTO categories (id, name, image) VALUES (?, ?, ?)',
        [cat.id, cat.name, cat.image]
      );
    }
  } else {
    // Seed new ones if missing
    for (const catId of ['cosmetics', 'dryfish']) {
      const match = CATEGORIES.find(c => c.id === catId);
      if (match) {
        const [existing]: any = await pool.query('SELECT COUNT(*) as count FROM categories WHERE id = ?', [catId]);
        if (existing[0].count === 0) {
          await pool.query(
            'INSERT INTO categories (id, name, image) VALUES (?, ?, ?)',
            [match.id, match.name, match.image]
          );
        }
      }
    }
  }

  // 2. Seed Products
  const [prodRows]: any = await pool.query('SELECT COUNT(*) as count FROM products');
  if (prodRows[0].count === 0) {
    console.log('[Database] Seeding products...');
    const filteredSeedProducts = PRODUCTS.filter(p => !['sweets', 'snacks', 'powders'].includes(p.category));
    for (const prod of filteredSeedProducts) {
      await pool.query(
        `INSERT INTO products (id, name, category, price, original_price, discount, weight, image, description, ingredients, rating, reviews_count, best_seller, featured) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          prod.id,
          prod.name,
          prod.category,
          prod.price,
          prod.originalPrice,
          prod.discount,
          prod.weight,
          prod.image,
          prod.description,
          prod.ingredients,
          prod.rating,
          prod.reviewsCount,
          prod.bestSeller ? 1 : 0,
          prod.featured ? 1 : 0
        ]
      );
    }
  }

  // 3. Seed Default Admin User if missing
  const [adminRows]: any = await pool.query('SELECT COUNT(*) as count FROM users WHERE email = "vinoth@gmail.com"');
  if (adminRows[0].count === 0) {
    console.log('[Database] Creating default admin account (vinoth@gmail.com)...');
    const hashedPassword = await bcrypt.hash('admin6382', 10);
    await pool.query(
      `INSERT INTO users (name, email, password, role, phone, address, city, state, zip, requires_password_change) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'Vinoth Admin',
        'vinoth@gmail.com',
        hashedPassword,
        'ADMIN',
        '9876543210',
        '12, Madurai Main Road',
        'Madurai',
        'Tamil Nadu',
        '625001',
        1
      ]
    );
  }
}
