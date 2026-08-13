import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import nodemailer from 'nodemailer';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { initializeDatabase, pool } from './db.js';
import { 
  dbGetCategories, 
  dbGetProducts, 
  dbGetProductById, 
  dbCreateOrder, 
  dbGetOrderById, 
  dbGetCustomerOrders,
  Product, 
  Order 
} from './database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'vinoth_super_secret_jwt_key_2026!';

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// ---- Multer storage config ----
const multerStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.floor(Math.random() * 100000)}${ext}`);
  }
});

const multerFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG, and WebP image files are allowed.'));
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB cap
});

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// User Agent and Location helper
function parseUserAgent(userAgent: string) {
  let browser = 'Unknown Browser';
  let device = 'Desktop / PC';
  const ua = userAgent ? userAgent.toLowerCase() : '';
  
  if (ua.includes('firefox')) {
    browser = 'Mozilla Firefox';
  } else if (ua.includes('chrome') && !ua.includes('chromium')) {
    browser = 'Google Chrome';
  } else if (ua.includes('safari') && !ua.includes('chrome')) {
    browser = 'Apple Safari';
  } else if (ua.includes('edge')) {
    browser = 'Microsoft Edge';
  } else if (ua.includes('opera') || ua.includes('opr')) {
    browser = 'Opera';
  }

  if (ua.includes('mobi') || ua.includes('iphone') || ua.includes('android')) {
    device = 'Mobile Device';
  } else if (ua.includes('ipad') || ua.includes('tablet')) {
    device = 'Tablet';
  }
  
  return { browser, device };
}

// Nodemailer Email Sending Helper
async function sendLoginEmail(userEmail: string, userName: string, req: Request) {
  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';
  
  const userAgent = req.headers['user-agent'] || '';
  const { browser, device } = parseUserAgent(userAgent);
  const ip = req.ip || req.headers['x-forwarded-for'] as string || '127.0.0.1';
  const ipAddress = ip === '::1' || ip === '127.0.0.1' ? '127.0.0.1 (Localhost)' : ip;
  const location = ip === '::1' || ip === '127.0.0.1' ? 'Madurai, Tamil Nadu (Localhost)' : 'Tamil Nadu, India';
  const loginTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';

  console.log(`[Email] Preparing login notification for ${userEmail}...`);

  if (!smtpUser || !smtpPass || smtpUser === 'your_email@gmail.com') {
    console.log('[Email Warning] SMTP Credentials not fully configured in .env. Skipping email dispatch.');
    console.log(`[Email Fallback Log]
      To: ${userEmail}
      Subject: Vinoth Store account login alert
      Body: Hello ${userName}, you logged in at ${loginTime} using ${browser} on a ${device} from IP ${ipAddress}. Location: ${location}.
    `);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #FCFBF7; color: #1A1A1A; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #EAEAE2; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
          .header { background-color: #0D5C3A; padding: 30px; text-align: center; color: white; }
          .header h1 { margin: 0; font-size: 24px; font-weight: normal; }
          .content { padding: 30px; line-height: 1.6; }
          .details { background-color: #F4F3EE; padding: 20px; border-radius: 12px; margin: 20px 0; font-size: 14px; }
          .details-row { display: flex; justify-content: space-between; border-bottom: 1px solid #EAEAE2; padding: 8px 0; }
          .details-row:last-child { border-bottom: none; }
          .details-label { font-weight: bold; color: #555555; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #888888; border-top: 1px solid #F4F3EE; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Vinoth Store</h1>
            <p style="margin: 5px 0 0 0; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #D49B37;">Gourmet India</p>
          </div>
          <div class="content">
            <p>Vanakkam <strong>${userName}</strong>,</p>
            <p>We detected a successful login to your Vinoth Store account. Here are the login session details for your verification:</p>
            <div class="details">
              <div class="details-row"><span class="details-label">Time</span><span>${loginTime}</span></div>
              <div class="details-row"><span class="details-label">Browser</span><span>${browser}</span></div>
              <div class="details-row"><span class="details-label">Device</span><span>${device}</span></div>
              <div class="details-row"><span class="details-label">IP Address</span><span>${ipAddress}</span></div>
              <div class="details-row"><span class="details-label">Location</span><span>${location}</span></div>
            </div>
            <p style="font-size: 13px; color: #666666;">If this login was not performed by you, please secure your account immediately or reach out to our concierge support team.</p>
          </div>
          <div class="footer">
            &copy; 2026 Vinoth Appalam Store. Traditional Gourmet Treats.
          </div>
        </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"Vinoth Store Admin" <${smtpUser}>`,
      to: userEmail,
      subject: `🛡️ Security Alert: Successful Login to Vinoth Store`,
      html: htmlContent
    });

    console.log(`[Email] Login notification email successfully sent to ${userEmail}`);
  } catch (error) {
    console.error('[Email Error] Failed to send login email:', error);
  }
}

// Authentication Middlewares
const authenticateToken = (req: any, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    res.status(401).json({ message: 'No token provided' });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      res.status(403).json({ message: 'Invalid or expired token' });
      return;
    }
    req.user = decoded;
    next();
  });
};

const authenticateAdmin = (req: any, res: Response, next: NextFunction) => {
  authenticateToken(req, res, async () => {
    if (req.user.role !== 'ADMIN') {
      res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
      return;
    }
    try {
      const [rows]: any = await pool.query('SELECT requires_password_change FROM users WHERE id = ?', [req.user.id]);
      if (rows.length === 0) {
        res.status(403).json({ message: 'Admin account not found.' });
        return;
      }
      const pathOnly = req.originalUrl.split('?')[0];
      if (rows[0].requires_password_change === 1 && pathOnly !== '/api/admin/change-password') {
        res.status(403).json({ message: 'Password change required before dashboard access.', requiresPasswordChange: true });
        return;
      }
      next();
    } catch (err) {
      console.error('Error in authenticateAdmin:', err);
      res.status(500).json({ message: 'Internal server error during authentication' });
    }
  });
};

// ==========================================
// PUBLIC & CLIENT ROUTES
// ==========================================

// GET all categories
app.get('/api/categories', async (req: Request, res: Response) => {
  try {
    const categories = await dbGetCategories();
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET all products
app.get('/api/products', async (req: Request, res: Response) => {
  const category = req.query.category as string;
  const search = req.query.search as string;
  try {
    const products = await dbGetProducts(category, search);
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET product by ID
app.get('/api/products/:id', async (req: Request, res: Response) => {
  try {
    const product = await dbGetProductById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json(product);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST submit order
app.post('/api/orders', async (req: any, res: Response) => {
  const { customerName, email, phone, address, city, state, zip, items, couponCode, paymentMethod } = req.body;

  if (!customerName || !email || !phone || !address || !city || !state || !zip || !items || !items.length) {
    res.status(400).json({ message: 'Missing required checkout information or cart is empty' });
    return;
  }

  try {
    // Authenticate token optionally to bind order to userId
    let userId: number | null = null;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token) {
      try {
        const decoded: any = jwt.verify(token, JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // Continue as guest if token is invalid
      }
    }

    const allProducts = await dbGetProducts();
    
    // Calculate prices
    let subtotal = 0;
    const orderItems: any[] = [];

    for (const item of items) {
      const product = allProducts.find(p => p.id === item.productId);
      if (!product) {
        res.status(400).json({ message: `Product with ID ${item.productId} not found` });
        return;
      }
      const weight = item.selectedWeight || 0.5;
      const scaledPrice = Math.round(product.price * (weight / 0.5));
      const itemTotal = scaledPrice * item.quantity;
      subtotal += itemTotal;
      orderItems.push({
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        price: scaledPrice,
        selectedWeight: weight
      });
    }

    // Apply discount
    let discountApplied = 0;
    if (couponCode === '8OFFER' || couponCode === 'VINOTH8' || couponCode === '8%OFFER') {
      discountApplied = Math.round(subtotal * 0.08 * 100) / 100;
    }

    // Free shipping above 899
    const shippingCharge = (subtotal - discountApplied) >= 899 ? 0 : 50;
    const total = subtotal - discountApplied + shippingCharge;

    const newOrder = {
      id: `VIN-ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      userId,
      customerName,
      email,
      phone,
      address,
      city,
      state,
      zip,
      subtotal,
      discountApplied,
      shippingCharge,
      total,
      paymentMethod: paymentMethod || 'UPI / Online Card Payment',
      status: 'Order Placed',
      createdAt: new Date()
    };

    const isOnlinePayment = newOrder.paymentMethod === 'UPI / Online Card Payment';
    const razorpayKeyId = process.env.RAZORPAY_KEY_ID || '';
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || '';

    const isRazorpayConfigured = razorpayKeyId &&
                                 razorpayKeySecret &&
                                 !razorpayKeyId.startsWith('YOUR_') &&
                                 !razorpayKeySecret.startsWith('YOUR_') &&
                                 razorpayKeyId.trim() !== '' &&
                                 razorpayKeySecret.trim() !== '';

    if (isOnlinePayment && isRazorpayConfigured) {
      console.log(`[Razorpay] Initiating Razorpay order creation for ${newOrder.id}...`);
      try {
        const authHeader = 'Basic ' + Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');
        const rpResponse = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': authHeader
          },
          body: JSON.stringify({
            amount: Math.round(total * 100), // amount in paise
            currency: 'INR',
            receipt: newOrder.id
          })
        });

        const rpData = await rpResponse.json() as any;
        if (!rpResponse.ok) {
          throw new Error(rpData.error?.description || 'Razorpay order creation failed');
        }

        // Razorpay order created successfully. Save database order as 'Pending Payment'
        newOrder.status = 'Pending Payment';
        await dbCreateOrder(newOrder, orderItems);

        console.log(`[Razorpay] Order created in Razorpay: ${rpData.id} for local order ${newOrder.id}`);
        res.status(201).json({
          message: 'Order created, payment pending.',
          simulated: false,
          razorpayOrderId: rpData.id,
          keyId: razorpayKeyId,
          amount: Math.round(total * 100),
          currency: 'INR',
          orderId: newOrder.id,
          order: {
            ...newOrder,
            items: orderItems
          }
        });
        return;
      } catch (err: any) {
        console.warn(`[Razorpay Warning] Failed to create Razorpay order: ${err.message}. Falling back to simulated flow.`);
      }
    }

    // Fallback mode (simulated)
    if (isOnlinePayment) {
      console.log(`[Razorpay] Credentials missing/failed. Falling back to simulated checkout for ${newOrder.id}`);
    }

    newOrder.status = 'Order Placed';
    await dbCreateOrder(newOrder, orderItems);

    console.log(`[Order Placed] Order ID: ${newOrder.id}, Total: ₹${newOrder.total} (Simulated/Fallback)`);
    res.status(201).json({
      message: 'Order placed successfully! Vanakkam & Nandri!',
      simulated: true,
      order: {
        ...newOrder,
        items: orderItems
      }
    });
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET single order by ID (with tracking details)
app.get('/api/orders/:id', async (req: Request, res: Response) => {
  try {
    const order = await dbGetOrderById(req.params.id);
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    res.json(order);
  } catch (error) {
    console.error('Error fetching order tracking details:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST verify payment signature
app.post('/api/payments/verify', async (req: Request, res: Response) => {
  const { razorpayPaymentId, razorpayOrderId, razorpaySignature, orderId } = req.body;

  if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature || !orderId) {
    res.status(400).json({ message: 'Missing required payment verification fields.' });
    return;
  }

  try {
    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!secret || secret.startsWith('YOUR_') || secret.trim() === '') {
      res.status(400).json({ message: 'Razorpay is not configured on this server.' });
      return;
    }

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(razorpayOrderId + '|' + razorpayPaymentId)
      .digest('hex');

    if (generatedSignature !== razorpaySignature) {
      res.status(400).json({ message: 'Invalid payment signature. Verification failed.' });
      return;
    }

    // Update order status in DB
    const [result]: any = await pool.query(
      "UPDATE orders SET status = 'Order Placed' WHERE id = ? AND status = 'Pending Payment'",
      [orderId]
    );

    if (result.affectedRows === 0) {
      // Just check if the order exists and is already paid to prevent error if double-sent
      const [order]: any = await pool.query("SELECT status FROM orders WHERE id = ?", [orderId]);
      if (order.length === 0) {
        res.status(404).json({ message: 'Order not found.' });
        return;
      }
    }

    // Insert order tracking history step
    await pool.query(
      'INSERT INTO order_tracking_history (order_id, status, description) VALUES (?, ?, ?)',
      [orderId, 'Order Placed', `Payment Confirmed: Paid successfully via Razorpay (Payment ID: ${razorpayPaymentId}).`]
    );

    console.log(`[Payment Verified] Verified Razorpay Payment: ${razorpayPaymentId} for Order: ${orderId}`);
    res.json({ message: 'Payment verified and order placed successfully.' });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ message: 'Internal server error during payment verification.' });
  }
});

// ==========================================
// CUSTOMER REGISTER & LOGIN ROUTES
// ==========================================

// CUSTOMER REGISTER
app.post('/api/auth/register', async (req: Request, res: Response) => {
  const { name, email, password, phone, address, city, state, zip } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: 'Name, email, and password are required' });
    return;
  }

  try {
    const [existing]: any = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      res.status(400).json({ message: 'Email is already registered' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result]: any = await pool.query(
      `INSERT INTO users (name, email, password, role, phone, address, city, state, zip) 
       VALUES (?, ?, ?, 'CUSTOMER', ?, ?, ?, ?, ?)`,
      [name, email, hashedPassword, phone || '', address || '', city || '', state || 'Tamil Nadu', zip || '']
    );

    const userId = result.insertId;
    const token = jwt.sign({ id: userId, email, role: 'CUSTOMER' }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: { id: userId, name, email, role: 'CUSTOMER', phone, address, city, state, zip }
    });
  } catch (error) {
    console.error('Error registering customer:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// CUSTOMER LOGIN
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required' });
    return;
  }

  try {
    const [rows]: any = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      res.status(400).json({ message: 'Invalid email or password' });
      return;
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(400).json({ message: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    // Trigger Nodemailer Login Alert Email
    await sendLoginEmail(user.email, user.name, req);

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        city: user.city,
        state: user.state,
        zip: user.zip
      }
    });
  } catch (error) {
    console.error('Error logging in customer:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// CUSTOMER GET OWN ORDERS
app.get('/api/customer/orders', authenticateToken, async (req: any, res: Response) => {
  try {
    const orders = await dbGetCustomerOrders(req.user.email);
    res.json(orders);
  } catch (error) {
    console.error('Error fetching customer orders:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ==========================================
// ADMIN AUTHENTICATION & MANAGEMENT ROUTES
// ==========================================

// ADMIN LOGIN
app.post('/api/auth/admin-login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required' });
    return;
  }

  try {
    const [rows]: any = await pool.query('SELECT * FROM users WHERE email = ? AND role = "ADMIN"', [email]);
    if (rows.length === 0) {
      res.status(400).json({ message: 'Invalid credentials or access denied.' });
      return;
    }

    const admin = rows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      res.status(400).json({ message: 'Invalid credentials or access denied.' });
      return;
    }

    const token = jwt.sign({ id: admin.id, email: admin.email, role: 'ADMIN' }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Admin login successful!',
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        requiresPasswordChange: admin.requires_password_change === 1
      }
    });
  } catch (error) {
    console.error('Error logging in admin:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN CHANGE PASSWORD
app.put('/api/admin/change-password', authenticateAdmin, async (req: any, res: Response) => {
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 4) {
    res.status(400).json({ message: 'Password must be at least 4 characters long' });
    return;
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE users SET password = ?, requires_password_change = 0 WHERE id = ?',
      [hashedPassword, req.user.id]
    );

    // Fetch the updated user to return clean details
    const [rows]: any = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const updatedUser = rows[0];

    // Generate a fresh token
    const token = jwt.sign(
      { id: updatedUser.id, email: updatedUser.email, role: 'ADMIN' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Password changed successfully! Welcome to Vinoth Admin.',
      token,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (error) {
    console.error('Error changing admin password:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN GET ORDERS (With search and filtering)
app.get('/api/admin/orders', authenticateAdmin, async (req: Request, res: Response) => {
  const search = req.query.search as string || '';
  const status = req.query.status as string || '';

  try {
    let query = 'SELECT * FROM orders WHERE 1=1';
    const params: any[] = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      const s = `%${search.trim().toLowerCase()}%`;
      query += ' AND (id LIKE ? OR customer_name LIKE ? OR email LIKE ? OR phone LIKE ? OR city LIKE ?)';
      params.push(s, s, s, s, s);
    }

    query += ' ORDER BY created_at DESC';

    const [orderRows]: any = await pool.query(query, params);
    
    const detailedOrders = [];
    for (const order of orderRows) {
      const [itemRows]: any = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      const [trackingRows]: any = await pool.query(
        'SELECT * FROM order_tracking_history WHERE order_id = ? ORDER BY created_at ASC', 
        [order.id]
      );
      detailedOrders.push({
        id: order.id,
        userId: order.user_id,
        customerName: order.customer_name,
        email: order.email,
        phone: order.phone,
        address: order.address,
        city: order.city,
        state: order.state,
        zip: order.zip,
        subtotal: Number(order.subtotal),
        discountApplied: Number(order.discount_applied),
        shippingCharge: Number(order.shipping_charge),
        total: Number(order.total),
        paymentMethod: order.payment_method,
        status: order.status,
        deliveryPerson: order.delivery_person,
        createdAt: order.created_at,
        items: itemRows.map((it: any) => ({
          productId: it.product_id,
          name: it.name,
          quantity: it.quantity,
          price: Number(it.price),
          selectedWeight: Number(it.selected_weight)
        })),
        trackingHistory: trackingRows.map((tr: any) => ({
          id: tr.id,
          status: tr.status,
          description: tr.description,
          createdAt: tr.created_at
        }))
      });
    }

    res.json(detailedOrders);
  } catch (error) {
    console.error('Error fetching admin orders:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN UPDATE ORDER STATUS
app.put('/api/admin/orders/:id/status', authenticateAdmin, async (req: Request, res: Response) => {
  const { status, description } = req.body;
  const orderId = req.params.id;

  if (!status) {
    res.status(400).json({ message: 'Status is required' });
    return;
  }

  try {
    // 1. Check if order exists
    const [orders]: any = await pool.query('SELECT id, status FROM orders WHERE id = ?', [orderId]);
    if (orders.length === 0) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    // 2. Update order status
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);

    // 3. Insert tracking history step
    const defaultDescMap: any = {
      'Order Placed': 'Your order has been placed successfully.',
      'Payment Confirmed': 'Payment received successfully. Thank you!',
      'Preparing': 'Chef is preparing your delicious traditional items.',
      'Preparing Your Order': 'Chef is preparing your delicious traditional items.',
      'Packed': 'Items packed with care, sealed for premium freshness.',
      'Out for Delivery': 'Parcel handed over to our delivery executive.',
      'Delivered': 'Order delivered. Nandri, visit again!',
      'Cancelled': 'Order has been cancelled.',
      'Returned': 'Order returned to our fulfillment center.'
    };

    const finalDesc = description || defaultDescMap[status] || `Order status updated to ${status}.`;

    await pool.query(
      'INSERT INTO order_tracking_history (order_id, status, description) VALUES (?, ?, ?)',
      [orderId, status, finalDesc]
    );

    console.log(`[Order Status Updated] Order ID: ${orderId} -> ${status}`);
    
    // Fetch updated order to return
    const updatedOrder = await dbGetOrderById(orderId);
    res.json({ message: 'Order status updated successfully', order: updatedOrder });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN ASSIGN DELIVERY PERSON
app.put('/api/admin/orders/:id/assign-delivery', authenticateAdmin, async (req: Request, res: Response) => {
  const { deliveryPerson } = req.body;
  const orderId = req.params.id;

  if (!deliveryPerson) {
    res.status(400).json({ message: 'Delivery person name is required' });
    return;
  }

  try {
    // Update order
    const [result]: any = await pool.query('UPDATE orders SET delivery_person = ? WHERE id = ?', [deliveryPerson, orderId]);
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    // Insert tracking history
    await pool.query(
      'INSERT INTO order_tracking_history (order_id, status, description) VALUES (?, ?, ?)',
      [orderId, 'Out for Delivery', `Assigned to delivery agent: ${deliveryPerson}`]
    );

    // Also update order status automatically to Out for Delivery if not already
    await pool.query('UPDATE orders SET status = "Out for Delivery" WHERE id = ?', [orderId]);

    const updatedOrder = await dbGetOrderById(orderId);
    res.json({ message: 'Delivery agent assigned successfully', order: updatedOrder });
  } catch (error) {
    console.error('Error assigning delivery agent:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN CANCEL ORDER
app.delete('/api/admin/orders/:id', authenticateAdmin, async (req: Request, res: Response) => {
  const orderId = req.params.id;

  try {
    const [result]: any = await pool.query('UPDATE orders SET status = "Cancelled" WHERE id = ?', [orderId]);
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    // Insert tracking step
    await pool.query(
      'INSERT INTO order_tracking_history (order_id, status, description) VALUES (?, ?, ?)',
      [orderId, 'Cancelled', 'Your order was cancelled by the administrator. Refunds (if applicable) will be processed.']
    );

    const updatedOrder = await dbGetOrderById(orderId);
    res.json({ message: 'Order cancelled successfully', order: updatedOrder });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN GET CUSTOMERS
app.get('/api/admin/customers', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const [rows]: any = await pool.query(
      'SELECT id, name, email, phone, address, city, state, zip, created_at FROM users WHERE role = "CUSTOMER" ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error listing customers:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN ANALYTICS & DASHBOARD STATS
app.get('/api/admin/analytics', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    // 1. Total revenue
    const [revResult]: any = await pool.query('SELECT SUM(total) as revenue FROM orders WHERE status != "Cancelled"');
    const totalRevenue = Number(revResult[0].revenue || 0);

    // 2. Status counts
    const [statusCounts]: any = await pool.query(
      'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
    );

    // 3. Today's orders count
    const [todayResult]: any = await pool.query(
      'SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = CURDATE()'
    );

    const counts: any = {
      'Today\'s Orders': todayResult[0].count,
      'Order Placed': 0,
      'Payment Confirmed': 0,
      'Preparing': 0,
      'Preparing Your Order': 0,
      'Packed': 0,
      'Out for Delivery': 0,
      'Delivered': 0,
      'Cancelled': 0,
      'Returned': 0
    };

    statusCounts.forEach((row: any) => {
      counts[row.status] = row.count;
    });

    // Merge 'Preparing' and 'Preparing Your Order' to count as 'Preparing Orders'
    const preparingCount = (counts['Preparing'] || 0) + (counts['Preparing Your Order'] || 0);

    res.json({
      revenue: totalRevenue,
      todayOrders: counts['Today\'s Orders'],
      placedOrders: counts['Order Placed'] + counts['Payment Confirmed'], // Active new orders
      preparingOrders: preparingCount,
      packedOrders: counts['Packed'],
      outForDeliveryOrders: counts['Out for Delivery'],
      deliveredOrders: counts['Delivered'],
      cancelledOrders: counts['Cancelled'],
      returnedOrders: counts['Returned']
    });
  } catch (error) {
    console.error('Error compiling analytics:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ADMIN PRODUCT CRUD ENDPOINTS

// 1. Upload / Replace Product Image  (multipart/form-data  field: "image")
app.post('/api/admin/upload-image', authenticateAdmin, (req: Request, res: Response) => {
  // Call Multer manually so we can catch its errors and always return JSON
  upload.single('image')(req, res, (err: any) => {
    if (err) {
      // Multer-specific errors (file type, size, etc.)
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ message: 'Image file is too large. Maximum size is 5 MB.' });
        return;
      }
      res.status(400).json({ message: err.message || 'Image upload failed.' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ message: 'No image file received. Please select a JPG, JPEG, PNG, or WebP file.' });
      return;
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    console.log(`[Upload] Saved image: ${req.file.originalname} → ${imageUrl}`);
    res.json({ imageUrl });
  });
});

// 2. Add New Product
app.post('/api/admin/products', authenticateAdmin, async (req: Request, res: Response) => {
  const { id, name, category, price, originalPrice, discount, weight, image, description, ingredients, bestSeller, featured } = req.body;

  if (!id || !name || !category || price === undefined || originalPrice === undefined || !image) {
    res.status(400).json({ message: 'Required fields are missing' });
    return;
  }

  try {
    await pool.query(
      `INSERT INTO products (id, name, category, price, original_price, discount, weight, image, description, ingredients, rating, reviews_count, best_seller, featured) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        name,
        category,
        price,
        originalPrice,
        discount || 0,
        weight || '0.5 kg',
        image,
        description || '',
        ingredients || '',
        4.5,
        0,
        bestSeller ? 1 : 0,
        featured ? 1 : 0
      ]
    );

    res.status(201).json({ message: 'Product created successfully', product: req.body });
  } catch (error: any) {
    console.error('Error creating product:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ message: 'Product with this ID/SKU already exists' });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
});

// 3. Edit Existing Product
app.put('/api/admin/products/:id', authenticateAdmin, async (req: Request, res: Response) => {
  const productId = req.params.id;
  const { name, category, price, originalPrice, discount, weight, image, description, ingredients, bestSeller, featured } = req.body;

  if (!name || !category || price === undefined || originalPrice === undefined || !image) {
    res.status(400).json({ message: 'Required fields are missing' });
    return;
  }

  try {
    // Fetch existing image path so we can delete it from disk if replaced
    const [existing]: any = await pool.query('SELECT image FROM products WHERE id = ?', [productId]);
    const oldImage: string = existing[0]?.image || '';

    const [result]: any = await pool.query(
      `UPDATE products 
       SET name = ?, category = ?, price = ?, original_price = ?, discount = ?, weight = ?, image = ?, description = ?, ingredients = ?, best_seller = ?, featured = ?
       WHERE id = ?`,
      [
        name,
        category,
        price,
        originalPrice,
        discount || 0,
        weight || '0.5 kg',
        image,
        description || '',
        ingredients || '',
        bestSeller ? 1 : 0,
        featured ? 1 : 0,
        productId
      ]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    // If image changed, delete old file from disk (only local /uploads/ paths)
    if (oldImage && oldImage !== image && oldImage.startsWith('/uploads/')) {
      const oldFilePath = path.join(uploadsDir, path.basename(oldImage));
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
        console.log(`[Image Cleanup] Deleted old image: ${oldFilePath}`);
      }
    }

    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// 4. Delete Product
app.delete('/api/admin/products/:id', authenticateAdmin, async (req: Request, res: Response) => {
  const productId = req.params.id;

  try {
    // Fetch existing image path before deleting the row
    const [existing]: any = await pool.query('SELECT image FROM products WHERE id = ?', [productId]);
    const imagePath: string = existing[0]?.image || '';

    const [result]: any = await pool.query('DELETE FROM products WHERE id = ?', [productId]);
    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    // Delete the image file from disk if it is a local upload
    if (imagePath && imagePath.startsWith('/uploads/')) {
      const filePath = path.join(uploadsDir, path.basename(imagePath));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`[Image Cleanup] Deleted image on product delete: ${filePath}`);
      }
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Database initialization & Start Server
initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend server is running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to initialize database on server start:', err);
    process.exit(1);
  });
