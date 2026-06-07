import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Database Client
let db: any;

function getDb() {
  if (!db) {
    let url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;
    
    console.log('Initializing DB. Env URL present:', !!url);
    
    // Fallback for local dev or if env var is missing/empty
    if (!url || url.trim() === '') {
      console.warn('TURSO_DATABASE_URL is missing. Using local file fallback.');
      url = 'file:local.db';
    }

    // Ensure URL has a valid protocol
    if (!url.includes('://') && !url.startsWith('file:')) {
      console.warn('Invalid URL protocol. Prepending libsql://');
      url = `libsql://${url}`;
    }

    console.log('Final DB URL:', url); // Log sanitized URL

    try {
      db = createClient({
        url,
        authToken,
      });
    } catch (e) {
      console.error('Failed to create DB client:', e);
      throw new Error('Database configuration error: ' + (e as any).message);
    }
  }
  return db;
}

const JWT_SECRET = process.env.JWT_SECRET || 'raag-rhythm-secret-key';

async function initDatabase() {
  try {
    const client = getDb();
    await client.executeMultiple(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        username TEXT UNIQUE,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK(role IN ('admin', 'teacher', 'student')) NOT NULL,
        mobile TEXT,
        address TEXT,
        referral_code TEXT UNIQUE,
        is_approved INTEGER DEFAULT 1,
        qualifications TEXT,
        certificates TEXT,
        profile_photo TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price INTEGER NOT NULL,
        teacher_id INTEGER,
        difficulty_level TEXT DEFAULT 'Beginner',
        course_type TEXT DEFAULT 'Guitar',
        hours_per_month INTEGER DEFAULT 8,
        classes_per_month INTEGER DEFAULT 8,
        is_one_to_one INTEGER DEFAULT 0,
        FOREIGN KEY(teacher_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS enrollments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        course_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        transaction_id TEXT,
        payment_screenshot TEXT,
        mobile TEXT,
        address TEXT,
        referral_code TEXT,
        registration_fee INTEGER DEFAULT 200,
        discount_amount INTEGER DEFAULT 0,
        total_paid INTEGER,
        last_payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        next_payment_date DATETIME,
        last_reminder_sent DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_id) REFERENCES users(id),
        FOREIGN KEY(course_id) REFERENCES courses(id)
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        enrollment_id INTEGER NOT NULL,
        class_date DATE NOT NULL,
        status TEXT CHECK(status IN ('present', 'absent')) NOT NULL,
        FOREIGN KEY(enrollment_id) REFERENCES enrollments(id)
      );

      CREATE TABLE IF NOT EXISTS otps (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        identifier TEXT NOT NULL, -- email or mobile
        otp TEXT NOT NULL,
        expiry DATETIME NOT NULL,
        type TEXT CHECK(type IN ('registration', 'forgot_password')) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );

      CREATE TABLE IF NOT EXISTS group_classes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        teacher_id INTEGER NOT NULL,
        student_ids TEXT NOT NULL, -- JSON array of student IDs
        timing TEXT NOT NULL,
        details TEXT,
        meeting_link TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(teacher_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT NOT NULL,
        amount INTEGER NOT NULL,
        date DATE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS student_progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        enrollment_id INTEGER NOT NULL,
        update_text TEXT NOT NULL,
        updated_by INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(enrollment_id) REFERENCES enrollments(id),
        FOREIGN KEY(updated_by) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS certificates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        enrollment_id INTEGER NOT NULL,
        certificate_url TEXT NOT NULL,
        issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(enrollment_id) REFERENCES enrollments(id)
      );

      CREATE TABLE IF NOT EXISTS one_to_one_classes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        teacher_id INTEGER NOT NULL,
        student_id INTEGER NOT NULL,
        timing TEXT NOT NULL,
        details TEXT,
        meeting_link TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(teacher_id) REFERENCES users(id),
        FOREIGN KEY(student_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS call_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        mobile TEXT NOT NULL,
        reason TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS password_reset_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS payment_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        enrollment_id INTEGER NOT NULL,
        amount INTEGER NOT NULL,
        transaction_id TEXT,
        payment_screenshot TEXT,
        payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(enrollment_id) REFERENCES enrollments(id)
      );

      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        contents TEXT,
        mrp INTEGER NOT NULL,
        discount_percent INTEGER DEFAULT 0,
        images TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS coupons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        discount_amount INTEGER NOT NULL,
        is_active INTEGER DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        transaction_id TEXT,
        payment_screenshot TEXT,
        address_line1 TEXT,
        address_line2 TEXT,
        landmark TEXT,
        city TEXT,
        state TEXT,
        pincode TEXT,
        coupon_code TEXT,
        discount_amount INTEGER DEFAULT 0,
        final_amount INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
      );

      CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        teacher_id INTEGER NOT NULL,
        course_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT,
        file_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(teacher_id) REFERENCES users(id),
        FOREIGN KEY(course_id) REFERENCES courses(id)
      );
    `);

    // Migrations (Best effort)
    const migrations = [
      "ALTER TABLE users ADD COLUMN username TEXT UNIQUE",
      "ALTER TABLE users ADD COLUMN is_approved INTEGER DEFAULT 1",
      "ALTER TABLE courses ADD COLUMN difficulty_level TEXT DEFAULT 'Beginner'",
      "ALTER TABLE courses ADD COLUMN course_type TEXT DEFAULT 'Guitar'",
      "ALTER TABLE courses ADD COLUMN hours_per_month INTEGER DEFAULT 8",
      "ALTER TABLE courses ADD COLUMN classes_per_month INTEGER DEFAULT 8",
      "ALTER TABLE courses ADD COLUMN is_one_to_one INTEGER DEFAULT 0",
      "UPDATE enrollments SET status = 'pending' WHERE status IS NULL",
      "ALTER TABLE enrollments ADD COLUMN registration_fee INTEGER DEFAULT 200",
      "ALTER TABLE enrollments ADD COLUMN discount_amount INTEGER DEFAULT 0",
      "ALTER TABLE enrollments ADD COLUMN total_paid INTEGER",
      "ALTER TABLE enrollments ADD COLUMN last_payment_date DATETIME DEFAULT CURRENT_TIMESTAMP",
      "ALTER TABLE enrollments ADD COLUMN next_payment_date DATETIME",
      "ALTER TABLE enrollments ADD COLUMN last_reminder_sent DATETIME",
      "ALTER TABLE one_to_one_classes ADD COLUMN meeting_link TEXT",
      "ALTER TABLE users ADD COLUMN profile_photo TEXT",
      "ALTER TABLE users ADD COLUMN qualifications TEXT",
      "ALTER TABLE users ADD COLUMN certificates TEXT"
    ];

    for (const migration of migrations) {
      try {
        await db.execute(migration);
      } catch (e) {
        // Ignore errors if column already exists
      }
    }

    // Seed Admin
    const adminExists = (await db.execute({ sql: 'SELECT * FROM users WHERE role = ?', args: ['admin'] })).rows[0];
    const hashedAdminPassword = bcrypt.hashSync('YAHAMAFSX80C', 10);
    
    if (!adminExists) {
      await db.execute({
        sql: 'INSERT INTO users (name, username, email, password, role, is_approved) VALUES (?, ?, ?, ?, ?, ?)',
        args: ['Admin', 'RaagRhythmAdmin', 'admin@strumx.com', hashedAdminPassword, 'admin', 1]
      });
    } else {
      await db.execute({
        sql: 'UPDATE users SET username = ?, password = ? WHERE role = ?',
        args: ['RaagRhythmAdmin', hashedAdminPassword, 'admin']
      });
    }

    // Seed Settings
    const seedSetting = async (key: string, value: string) => {
      const exists = (await db.execute({ sql: 'SELECT * FROM settings WHERE key = ?', args: [key] })).rows[0];
      if (!exists) {
        await db.execute({ sql: 'INSERT INTO settings (key, value) VALUES (?, ?)', args: [key, value] });
      }
    };

    await seedSetting('admin_upi_id', 'raagrhythm@upi');
    await seedSetting('referral_discount', '500');
    await seedSetting('whatsapp_number', '918873500600');
    await seedSetting('certificate_template', '');
    await seedSetting('logo', '/logo.png');
    await seedSetting('theme', 'earthy');
    await seedSetting('pending_payment_message', 'Hello, a payment of ₹* is pending for your course. Please complete it soon.');
    await seedSetting('about_mission', 'Our mission is to empower every aspiring Guitar, Vocal, and Tabla learner with the skills and passion to create beautiful music.');
    await seedSetting('about_team', 'Led by industry veterans and passionate educators, our team is dedicated to your musical growth.');
    await seedSetting('about_studio', 'राग & Rhythm Academy is a premier destination for music learners of all levels.');

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
}

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Database Initialization Middleware
const dbInitPromise = initDatabase();
app.use(async (req, res, next) => {
  try {
    await dbInitPromise;
    next();
  } catch (err) {
    console.error('DB Init Error:', err);
    res.status(500).json({ error: 'Database initialization failed' });
  }
});

// Request Logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- Auth Routes ---
app.post('/api/auth/forgot-password', async (req, res) => {
  const { username } = req.body;
  try {
    const result = await db.execute({
      sql: 'SELECT * FROM users WHERE username = ? OR email = ?',
      args: [username, username]
    });
    const user = result.rows[0];
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await db.execute({
      sql: 'INSERT INTO password_reset_requests (username, status) VALUES (?, ?)',
      args: [username, 'pending']
    });
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: 'Failed to request password reset' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, username, email, password, role, mobile, qualifications, certificates } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const isApproved = 0; // All new users need approval now
  
  try {
    await db.execute({
      sql: 'INSERT INTO users (name, username, email, password, role, mobile, referral_code, is_approved, qualifications, certificates) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      args: [name, username, email, hashedPassword, role, mobile, referralCode, isApproved, qualifications || null, certificates || null]
    });
    res.json({ success: true });
  } catch (e: any) {
    console.error('Registration Error:', e);
    res.status(400).json({ error: 'Username or Email already exists' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    console.log('Login attempt for:', email);
    const client = getDb();
    
    const result = await client.execute({
      sql: 'SELECT * FROM users WHERE email = ? OR username = ?',
      args: [email, email]
    });
    const user: any = result.rows[0];

    if (!user) {
      console.log(`Login failed: User not found for email/username: ${email}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      console.log(`Login failed: Password mismatch for user: ${user.email}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.is_approved) {
      return res.status(403).json({ error: 'Your account is pending admin approval.' });
    }

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, username: user.username, referral_code: user.referral_code, profile_photo: user.profile_photo } });
  } catch (error: any) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'Login failed: ' + error.message });
  }
});

  app.post('/api/auth/change-password', authenticateToken, async (req: any, res) => {
  const { newPassword } = req.body;
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await db.execute({
    sql: 'UPDATE users SET password = ? WHERE id = ?',
    args: [hashedPassword, req.user.id]
  });
  res.json({ success: true });
});

app.post('/api/user/profile', authenticateToken, async (req: any, res) => {
  const { name, mobile, profile_photo, qualifications, certificates } = req.body;
  await db.execute({
    sql: `
      UPDATE users 
      SET name = ?, 
          mobile = ?, 
          profile_photo = COALESCE(?, profile_photo),
          qualifications = COALESCE(?, qualifications),
          certificates = COALESCE(?, certificates)
      WHERE id = ?
    `,
    args: [name, mobile, profile_photo || null, qualifications || null, certificates || null, req.user.id]
  });
  
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE id = ?',
    args: [req.user.id]
  });
  const user: any = result.rows[0];
  res.json({ success: true, user: { id: user.id, name: user.name, role: user.role, username: user.username, referral_code: user.referral_code, profile_photo: user.profile_photo, qualifications: user.qualifications, certificates: user.certificates } });
});

app.get('/api/admin/password-requests', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT * FROM password_reset_requests WHERE status = \'pending\' ORDER BY created_at DESC');
  res.json(result.rows);
});

app.post('/api/admin/approve-password-reset', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.body;
  
  const requestRes = await db.execute({
    sql: 'SELECT * FROM password_reset_requests WHERE id = ?',
    args: [id]
  });
  const request: any = requestRes.rows[0];
  
  if (!request) return res.status(404).json({ error: 'Request not found' });

  const userRes = await db.execute({
    sql: 'SELECT * FROM users WHERE username = ? OR email = ?',
    args: [request.username, request.username]
  });
  const user: any = userRes.rows[0];

  if (!user) return res.status(404).json({ error: 'User not found' });

  const newPassword = Math.random().toString(36).substring(2, 10); // Generate random password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await db.execute({
    sql: 'UPDATE users SET password = ? WHERE id = ?',
    args: [hashedPassword, user.id]
  });

  await db.execute({
    sql: 'UPDATE password_reset_requests SET status = \'approved\' WHERE id = ?',
    args: [id]
  });

  const message = `Hello ${user.name}, your password reset request has been approved. Your new password is: ${newPassword}. Please login and change it immediately.`;
  const whatsappUrl = `https://wa.me/${user.mobile}?text=${encodeURIComponent(message)}`;

  res.json({ success: true, whatsapp_url: whatsappUrl });
});

// --- Admin Routes ---
app.get('/api/admin/stats', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  
  const now = new Date();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString();

  const weeklyRevenue = (await db.execute({
    sql: 'SELECT SUM(total_paid) as total FROM enrollments WHERE status = \'enrolled\' AND created_at >= ?',
    args: [startOfWeek]
  })).rows[0] as any;

  const weeklyClasses = (await db.execute({
    sql: 'SELECT COUNT(*) as total FROM attendance WHERE class_date >= ?',
    args: [startOfWeek]
  })).rows[0] as any;

  const totalStudents = (await db.execute({
    sql: 'SELECT COUNT(*) as total FROM users WHERE TRIM(LOWER(role)) = \'student\'',
    args: []
  })).rows[0] as any;

  const totalTeachers = (await db.execute({
    sql: 'SELECT COUNT(*) as total FROM users WHERE TRIM(LOWER(role)) = \'teacher\' AND is_approved >= 1',
    args: []
  })).rows[0] as any;

  const totalSignups = (await db.execute({
    sql: 'SELECT COUNT(*) as total FROM users',
    args: []
  })).rows[0] as any;

  res.json({
    weeklyRevenue: weeklyRevenue?.total || 0,
    weeklyClasses: weeklyClasses?.total || 0,
    totalStudents: totalStudents?.total || 0,
    totalTeachers: totalTeachers?.total || 0,
    totalSignups: totalSignups?.total || 0
  });
});

app.get('/api/admin/students', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT id, name, username, email, mobile, address, is_approved, created_at FROM users WHERE TRIM(LOWER(role)) = \'student\' ORDER BY created_at DESC');
  res.json(result.rows);
});

app.get('/api/admin/courses', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT c.*, u.name as teacher_name FROM courses c LEFT JOIN users u ON c.teacher_id = u.id');
  res.json(result.rows);
});

app.post('/api/admin/courses', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, description, price, teacher_id, difficulty_level, course_type, hours_per_month, classes_per_month, is_one_to_one } = req.body;
  await db.execute({
    sql: 'INSERT INTO courses (name, description, price, teacher_id, difficulty_level, course_type, hours_per_month, classes_per_month, is_one_to_one) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    args: [name, description, price, teacher_id, difficulty_level, course_type || 'Guitar', hours_per_month || 8, classes_per_month || 8, is_one_to_one ? 1 : 0]
  });
  res.json({ success: true });
});

app.delete('/api/admin/courses/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.params;
  await db.execute({
    sql: 'DELETE FROM courses WHERE id = ?',
    args: [id]
  });
  res.json({ success: true });
});

app.get('/api/admin/all-users', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT id, name, username, email, role, mobile, is_approved, created_at FROM users ORDER BY created_at DESC');
  res.json(result.rows);
});

app.get('/api/admin/pending-enrollments', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute("SELECT e.*, u.name as student_name, c.name as course_name FROM enrollments e JOIN users u ON e.student_id = u.id JOIN courses c ON e.course_id = c.id WHERE e.status = 'pending'");
  res.json(result.rows);
});

app.post('/api/admin/approve-enrollment', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.body;
  
  const result = await db.execute({
    sql: 'SELECT * FROM enrollments WHERE id = ?',
    args: [id]
  });
  const enrollment: any = result.rows[0];
  if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });

  const now = new Date();
  const nextMonth = new Date(now.setMonth(now.getMonth() + 1)).toISOString();
  
  const tx = await db.transaction('write');
  try {
    await tx.execute({
      sql: "UPDATE enrollments SET status = 'enrolled', last_payment_date = CURRENT_TIMESTAMP, next_payment_date = ? WHERE id = ?",
      args: [nextMonth, id]
    });
    
    // Record initial payment
    await tx.execute({
      sql: 'INSERT INTO payment_history (enrollment_id, amount, transaction_id, payment_screenshot) VALUES (?, ?, ?, ?)',
      args: [id, enrollment.total_paid, enrollment.transaction_id, enrollment.payment_screenshot]
    });
    await tx.commit();
    res.json({ success: true });
  } catch (e) {
    await tx.rollback(); // LibSQL doesn't strictly require rollback on error if you don't use the client again, but good practice
    res.status(500).json({ error: 'Transaction failed' });
  }
});

app.post('/api/admin/close-call-request', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.body;
  await db.execute({
    sql: 'UPDATE call_requests SET status = \'closed\' WHERE id = ?',
    args: [id]
  });
  res.json({ success: true });
});

app.post('/api/admin/send-payment-reminder', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { enrollment_id, amount } = req.body;
  const result = await db.execute({
    sql: 'SELECT e.*, u.name as student_name, c.name as course_name FROM enrollments e JOIN users u ON e.student_id = u.id JOIN courses c ON e.course_id = c.id WHERE e.id = ?',
    args: [enrollment_id]
  });
  const enrollment: any = result.rows[0];
  
  if (enrollment) {
    await db.execute({
      sql: 'UPDATE enrollments SET last_reminder_sent = CURRENT_TIMESTAMP WHERE id = ?',
      args: [enrollment_id]
    });
    const message = `Hello ${enrollment.student_name}, this is a reminder for your pending payment of ₹${amount} for the course ${enrollment.course_name}. Please complete it to continue your classes.`;
    res.json({ success: true, whatsapp_url: `https://wa.me/${enrollment.mobile}?text=${encodeURIComponent(message)}` });
  } else {
    res.status(404).json({ error: 'Enrollment not found' });
  }
});

app.get('/api/admin/payment-reminders', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const now = new Date().toISOString();
  const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
  const result = await db.execute({
    sql: `
      SELECT e.*, u.name as student_name, c.name as course_name 
      FROM enrollments e 
      JOIN users u ON e.student_id = u.id 
      JOIN courses c ON e.course_id = c.id 
      WHERE e.status = 'enrolled' 
      AND (e.next_payment_date <= ? OR e.next_payment_date IS NULL)
    `,
    args: [threeDaysFromNow]
  });
  res.json(result.rows);
});

app.post('/api/admin/clear-database', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { securityCode } = req.body;
  if (securityCode !== 'TarzanFitness@Harlur') {
    return res.status(403).json({ error: 'Invalid security code' });
  }

  try {
    const tx = await db.transaction('write');
    await tx.execute('DELETE FROM attendance');
    await tx.execute('DELETE FROM student_progress');
    await tx.execute('DELETE FROM payment_history');
    await tx.execute('DELETE FROM one_to_one_classes');
    await tx.execute('DELETE FROM call_requests');
    await tx.execute('DELETE FROM otps');
    await tx.execute('DELETE FROM certificates');
    await tx.execute('DELETE FROM enrollments');
    await tx.execute("DELETE FROM users WHERE role != 'admin'");
    await tx.commit();
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/unapproved-users', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT id, name, username, email, role, mobile, created_at FROM users WHERE is_approved < 1');
  res.json(result.rows);
});

app.post('/api/admin/approve-user', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.body;
  const result = await db.execute({
    sql: 'SELECT email, name, role FROM users WHERE id = ?',
    args: [id]
  });
  const user: any = result.rows[0];
  if (user) {
    await db.execute({
      sql: 'UPDATE users SET is_approved = 1 WHERE id = ?',
      args: [id]
    });
    console.log(`[APPROVAL] User ${user.name} (${user.role}) approved.`);
  }
  res.json({ success: true });
});

app.post('/api/admin/reject-user', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.body;
  const result = await db.execute({
    sql: 'SELECT email, name FROM users WHERE id = ?',
    args: [id]
  });
  const user: any = result.rows[0];
  if (user) {
    await db.execute({
      sql: 'DELETE FROM users WHERE id = ?',
      args: [id]
    });
    console.log(`[EMAIL] To: ${user.email}, Subject: Account Rejected, Body: Hello ${user.name}, your राग & Rhythm Academy account request has been rejected.`);
  }
  res.json({ success: true });
});

app.get('/api/admin/unapproved-teachers', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute("SELECT * FROM users WHERE role = 'teacher' AND is_approved = 0");
  res.json(result.rows);
});

app.post('/api/admin/approve-teacher', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.body;
  await db.execute({
    sql: 'UPDATE users SET is_approved = 1 WHERE id = ?',
    args: [id]
  });
  res.json({ success: true });
});

app.get('/api/admin/teachers', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute(`
    SELECT 
      u.id, u.name, u.email, u.mobile, u.qualifications, u.created_at,
      COUNT(e.id) as active_students,
      SUM(CASE WHEN e.id IS NOT NULL THEN c.price * 0.75 ELSE 0 END) as payable_amount
    FROM users u
    LEFT JOIN courses c ON c.teacher_id = u.id
    LEFT JOIN enrollments e ON e.course_id = c.id AND e.status = 'enrolled'
    WHERE TRIM(LOWER(u.role)) = 'teacher' AND u.is_approved >= 1
    GROUP BY u.id
  `);
  res.json(result.rows);
});

app.post('/api/admin/pay-teacher', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { teacher_id, amount } = req.body;
  
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  const result = await db.execute({
    sql: 'SELECT name FROM users WHERE id = ?',
    args: [teacher_id]
  });
  const teacher: any = result.rows[0];
  
  await db.execute({
    sql: 'INSERT INTO expenses (description, amount, date) VALUES (?, ?, CURRENT_DATE)',
    args: [`Tutor Payment: ${teacher?.name || 'Unknown'}`, amount]
  });
  
  res.json({ success: true });
});

app.get('/api/admin/expenses', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT * FROM expenses ORDER BY date DESC');
  res.json(result.rows);
});

app.post('/api/admin/expenses', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { description, amount, date } = req.body;
  await db.execute({
    sql: 'INSERT INTO expenses (description, amount, date) VALUES (?, ?, ?)',
    args: [description, amount, date]
  });
  res.json({ success: true });
});

app.get('/api/admin/payment-records', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute("SELECT e.*, u.name as student_name, c.name as course_name, c.price FROM enrollments e JOIN users u ON e.student_id = u.id JOIN courses c ON e.course_id = c.id WHERE e.status = 'enrolled'");
  res.json(result.rows);
});

// --- Call Request Routes ---
app.post('/api/contact/request-call', async (req, res) => {
  const { username, mobile, reason } = req.body;
  await db.execute({
    sql: 'INSERT INTO call_requests (username, mobile, reason) VALUES (?, ?, ?)',
    args: [username, mobile, reason]
  });
  res.json({ success: true });
});

app.get('/api/admin/call-requests', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT * FROM call_requests ORDER BY created_at DESC');
  res.json(result.rows);
});

app.delete('/api/admin/call-requests/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { id } = req.params;
  await db.execute({
    sql: 'DELETE FROM call_requests WHERE id = ?',
    args: [id]
  });
  res.json({ success: true });
});

app.get('/api/admin/student-details/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const studentRes = await db.execute({ sql: 'SELECT id, name, username, email, mobile, address, referral_code FROM users WHERE id = ?', args: [req.params.id] });
  const enrollmentsRes = await db.execute({ sql: 'SELECT e.*, c.name as course_name FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.student_id = ?', args: [req.params.id] });
  const attendanceRes = await db.execute({ sql: 'SELECT a.*, c.name as course_name FROM attendance a JOIN enrollments e ON a.enrollment_id = e.id JOIN courses c ON e.course_id = c.id WHERE e.student_id = ?', args: [req.params.id] });
  const progressRes = await db.execute({ sql: 'SELECT p.*, u.name as updated_by_name FROM student_progress p JOIN users u ON p.updated_by = u.id JOIN enrollments e ON p.enrollment_id = e.id WHERE e.student_id = ?', args: [req.params.id] });
  const paymentsRes = await db.execute({ sql: 'SELECT ph.*, c.name as course_name FROM payment_history ph JOIN enrollments e ON ph.enrollment_id = e.id JOIN courses c ON e.course_id = c.id WHERE e.student_id = ? ORDER BY ph.payment_date DESC', args: [req.params.id] });
  const totalPaidRes = await db.execute({ sql: 'SELECT SUM(amount) as total FROM payment_history ph JOIN enrollments e ON ph.enrollment_id = e.id WHERE e.student_id = ?', args: [req.params.id] });
  
  res.json({ 
    student: studentRes.rows[0], 
    enrollments: enrollmentsRes.rows, 
    attendance: attendanceRes.rows, 
    progress: progressRes.rows, 
    payments: paymentsRes.rows, 
    totalPaid: (totalPaidRes.rows[0] as any)?.total || 0 
  });
});

app.post('/api/admin/add-admin', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, username, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    await db.execute({
      sql: 'INSERT INTO users (name, username, email, password, role, is_approved) VALUES (?, ?, ?, ?, ?, ?)',
      args: [name, username, email, hashedPassword, 'admin', 1]
    });
    res.json({ success: true });
  } catch (e: any) {
    res.status(400).json({ error: 'Username or Email already exists' });
  }
});

app.get('/api/admin/settings', async (req: any, res) => {
  const result = await db.execute('SELECT * FROM settings');
  const settingsObj = result.rows.reduce((acc: any, curr: any) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {});
  res.json(settingsObj);
});

app.post('/api/admin/settings', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { admin_upi_id, referral_discount, whatsapp_number, certificate_template, logo, theme, pending_payment_message, about_mission, about_team, about_studio } = req.body;
  
  // Helper to upsert
  const upsert = async (key: string, value: string) => {
    await db.execute({
      sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      args: [key, value]
    });
  };

  await upsert('admin_upi_id', admin_upi_id);
  await upsert('referral_discount', referral_discount);
  await upsert('whatsapp_number', whatsapp_number);
  await upsert('certificate_template', certificate_template);
  await upsert('logo', logo);
  await upsert('theme', theme);
  await upsert('pending_payment_message', pending_payment_message);
  await upsert('about_mission', about_mission);
  await upsert('about_team', about_team);
  await upsert('about_studio', about_studio);
  res.json({ success: true });
});

// --- Teacher Routes ---
app.get('/api/teacher/my-courses', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const result = await db.execute({
    sql: 'SELECT * FROM courses WHERE teacher_id = ?',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.get('/api/teacher/enrollments', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const result = await db.execute({
    sql: "SELECT e.*, u.name as student_name, u.mobile as student_mobile, u.address as student_address, c.name as course_name FROM enrollments e JOIN users u ON e.student_id = u.id JOIN courses c ON e.course_id = c.id WHERE c.teacher_id = ? AND e.status = 'enrolled'",
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.post('/api/teacher/mark-attendance', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const { records } = req.body;
  
  const tx = await db.transaction('write');
  try {
    for (const r of records) {
      await tx.execute({
        sql: 'INSERT INTO attendance (enrollment_id, class_date, status) VALUES (?, ?, ?)',
        args: [r.enrollment_id, r.class_date, r.status]
      });
    }
    await tx.commit();
    res.json({ success: true });
  } catch (e) {
    await tx.rollback();
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
});

app.get('/api/teacher/group-classes', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const result = await db.execute({
    sql: 'SELECT * FROM group_classes WHERE teacher_id = ? ORDER BY created_at DESC',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.post('/api/teacher/group-classes', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const { student_ids, timing, details, meeting_link } = req.body;
  await db.execute({
    sql: 'INSERT INTO group_classes (teacher_id, student_ids, timing, details, meeting_link) VALUES (?, ?, ?, ?, ?)',
    args: [req.user.id, JSON.stringify(student_ids), timing, details, meeting_link]
  });
  res.json({ success: true });
});

app.get('/api/student/group-classes', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'student') return res.sendStatus(403);
  // Find all group classes where the student's ID is in the JSON array
  const result = await db.execute('SELECT g.*, u.name as teacher_name FROM group_classes g JOIN users u ON g.teacher_id = u.id ORDER BY g.created_at DESC');
  const classes = result.rows;
  const studentClasses = classes.filter((c: any) => {
    try {
      const ids = JSON.parse(c.student_ids);
      return ids.includes(req.user.id.toString()) || ids.includes(req.user.id);
    } catch (e) {
      return false;
    }
  });
  res.json(studentClasses);
});

app.get('/api/teacher/attendance-history', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const result = await db.execute({
    sql: 'SELECT a.*, u.name as student_name, c.name as course_name FROM attendance a JOIN enrollments e ON a.enrollment_id = e.id JOIN users u ON e.student_id = u.id JOIN courses c ON e.course_id = c.id WHERE c.teacher_id = ? ORDER BY a.class_date DESC',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.post('/api/teacher/update-progress', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const { enrollment_id, update_text } = req.body;
  await db.execute({
    sql: 'INSERT INTO student_progress (enrollment_id, update_text, updated_by) VALUES (?, ?, ?)',
    args: [enrollment_id, update_text, req.user.id]
  });
  res.json({ success: true });
});

app.get('/api/teacher/notes', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const result = await db.execute({
    sql: 'SELECT n.*, c.name as course_name FROM notes n JOIN courses c ON n.course_id = c.id WHERE n.teacher_id = ? ORDER BY n.created_at DESC',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.post('/api/teacher/notes', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const { course_id, title, content, file_url } = req.body;
  await db.execute({
    sql: 'INSERT INTO notes (teacher_id, course_id, title, content, file_url) VALUES (?, ?, ?, ?, ?)',
    args: [req.user.id, course_id, title, content, file_url || null]
  });
  res.json({ success: true });
});

app.delete('/api/teacher/notes/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  await db.execute({
    sql: 'DELETE FROM notes WHERE id = ? AND teacher_id = ?',
    args: [req.params.id, req.user.id]
  });
  res.json({ success: true });
});

// --- Student Routes ---
app.get('/api/courses', authenticateToken, async (req: any, res) => {
  const result = await db.execute({
    sql: 'SELECT c.*, u.name as teacher_name, u.qualifications as teacher_qualifications, (SELECT status FROM enrollments e WHERE e.course_id = c.id AND e.student_id = ?) as enrollment_status FROM courses c LEFT JOIN users u ON c.teacher_id = u.id',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.post('/api/enroll', authenticateToken, async (req: any, res) => {
  const { course_id, transaction_id, payment_screenshot, mobile, address, referral_code, discount_amount, total_paid } = req.body;
  
  // Check if student has any prior enrollments
  const existing = await db.execute({
    sql: 'SELECT id FROM enrollments WHERE student_id = ? LIMIT 1',
    args: [req.user.id]
  });
  
  // Apply registration fee only for the first enrollment
  const registration_fee = existing.rows.length > 0 ? 0 : 200;

  await db.execute({
    sql: 'INSERT INTO enrollments (student_id, course_id, transaction_id, payment_screenshot, mobile, address, referral_code, registration_fee, discount_amount, total_paid, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'pending\')',
    args: [req.user.id, course_id, transaction_id, payment_screenshot, mobile, address, referral_code, registration_fee, discount_amount || 0, total_paid]
  });
  res.json({ success: true });
});

app.get('/api/student/enrollments', authenticateToken, async (req: any, res) => {
  const result = await db.execute({
    sql: 'SELECT e.*, c.name as course_name, c.description as course_description FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.student_id = ?',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.get('/api/student/attendance', authenticateToken, async (req: any, res) => {
  const result = await db.execute({
    sql: 'SELECT a.*, c.name as course_name FROM attendance a JOIN enrollments e ON a.enrollment_id = e.id JOIN courses c ON e.course_id = c.id WHERE e.student_id = ? ORDER BY a.class_date DESC',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.post('/api/teacher/issue-certificate', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'teacher') return res.sendStatus(403);
  const { enrollment_id, certificate_url } = req.body;
  await db.execute({
    sql: 'INSERT INTO certificates (enrollment_id, certificate_url) VALUES (?, ?)',
    args: [enrollment_id, certificate_url]
  });
  res.json({ success: true });
});

app.get('/api/student/my-certificates', authenticateToken, async (req: any, res) => {
  const result = await db.execute({
    sql: 'SELECT cert.*, c.name as course_name FROM certificates cert JOIN enrollments e ON cert.enrollment_id = e.id JOIN courses c ON e.course_id = c.id WHERE e.student_id = ?',
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.get('/api/student/notes', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'student') return res.sendStatus(403);
  const result = await db.execute({
    sql: `SELECT n.*, c.name as course_name, u.name as teacher_name 
          FROM notes n 
          JOIN courses c ON n.course_id = c.id 
          JOIN users u ON n.teacher_id = u.id
          JOIN enrollments e ON e.course_id = c.id
          WHERE e.student_id = ? AND e.status = 'enrolled'
          ORDER BY n.created_at DESC`,
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.post('/api/classes/one-to-one', authenticateToken, async (req: any, res) => {
  if (req.user.role === 'student') return res.sendStatus(403);
  const { student_id, timing, details, meeting_link } = req.body;
  await db.execute({
    sql: 'INSERT INTO one_to_one_classes (teacher_id, student_id, timing, details, meeting_link) VALUES (?, ?, ?, ?, ?)',
    args: [req.user.id, student_id, timing, details, meeting_link]
  });
  res.json({ success: true });
});

app.get('/api/classes/one-to-one', authenticateToken, async (req: any, res) => {
  let result;
  if (req.user.role === 'student') {
    result = await db.execute({
      sql: 'SELECT o.*, u.name as teacher_name FROM one_to_one_classes o JOIN users u ON o.teacher_id = u.id WHERE o.student_id = ?',
      args: [req.user.id]
    });
  } else if (req.user.role === 'teacher') {
    result = await db.execute({
      sql: 'SELECT o.*, u.name as student_name FROM one_to_one_classes o JOIN users u ON o.student_id = u.id WHERE o.teacher_id = ?',
      args: [req.user.id]
    });
  } else {
    result = await db.execute('SELECT o.*, t.name as teacher_name, s.name as student_name FROM one_to_one_classes o JOIN users t ON o.teacher_id = t.id JOIN users s ON o.student_id = s.id');
  }
  res.json(result.rows);
});

// --- Store Routes ---

// Products
app.get('/api/products', authenticateToken, async (req: any, res) => {
  const result = await db.execute('SELECT * FROM products ORDER BY created_at DESC');
  const products = result.rows.map((p: any) => ({
    ...p,
    images: JSON.parse(p.images || '[]')
  }));
  res.json(products);
});

app.post('/api/admin/products', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, description, contents, mrp, discount_percent, images } = req.body;
  await db.execute({
    sql: 'INSERT INTO products (name, description, contents, mrp, discount_percent, images) VALUES (?, ?, ?, ?, ?, ?)',
    args: [name, description, contents, mrp, discount_percent, JSON.stringify(images)]
  });
  res.json({ success: true });
});

app.put('/api/admin/products/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, description, contents, mrp, discount_percent, images } = req.body;
  await db.execute({
    sql: 'UPDATE products SET name = ?, description = ?, contents = ?, mrp = ?, discount_percent = ?, images = ? WHERE id = ?',
    args: [name, description, contents, mrp, discount_percent, JSON.stringify(images), req.params.id]
  });
  res.json({ success: true });
});

app.delete('/api/admin/products/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  await db.execute({
    sql: 'DELETE FROM products WHERE id = ?',
    args: [req.params.id]
  });
  res.json({ success: true });
});

// --- Store Routes ---

// Products
app.get('/api/products', authenticateToken, async (req: any, res) => {
  const result = await db.execute('SELECT * FROM products ORDER BY created_at DESC');
  const products = result.rows.map((p: any) => ({
    ...p,
    images: JSON.parse(p.images || '[]')
  }));
  res.json(products);
});

app.post('/api/admin/products', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, description, contents, mrp, discount_percent, images } = req.body;
  await db.execute({
    sql: 'INSERT INTO products (name, description, contents, mrp, discount_percent, images) VALUES (?, ?, ?, ?, ?, ?)',
    args: [name, description, contents, mrp, discount_percent, JSON.stringify(images)]
  });
  res.json({ success: true });
});

app.put('/api/admin/products/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, description, contents, mrp, discount_percent, images } = req.body;
  await db.execute({
    sql: 'UPDATE products SET name = ?, description = ?, contents = ?, mrp = ?, discount_percent = ?, images = ? WHERE id = ?',
    args: [name, description, contents, mrp, discount_percent, JSON.stringify(images), req.params.id]
  });
  res.json({ success: true });
});

app.delete('/api/admin/products/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  await db.execute({
    sql: 'DELETE FROM products WHERE id = ?',
    args: [req.params.id]
  });
  res.json({ success: true });
});

// Coupons
app.get('/api/admin/coupons', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute('SELECT * FROM coupons ORDER BY id DESC');
  res.json(result.rows);
});

app.post('/api/admin/coupons', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { code, discount_amount } = req.body;
  try {
    await db.execute({
      sql: 'INSERT INTO coupons (code, discount_amount) VALUES (?, ?)',
      args: [code, discount_amount]
    });
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: 'Coupon code already exists' });
  }
});

app.delete('/api/admin/coupons/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  await db.execute({
    sql: 'DELETE FROM coupons WHERE id = ?',
    args: [req.params.id]
  });
  res.json({ success: true });
});

app.post('/api/store/validate-coupon', authenticateToken, async (req: any, res) => {
  const { code } = req.body;
  const result = await db.execute({
    sql: 'SELECT * FROM coupons WHERE code = ? AND is_active = 1',
    args: [code]
  });
  if (result.rows.length > 0) {
    res.json({ valid: true, discount_amount: result.rows[0].discount_amount });
  } else {
    res.json({ valid: false });
  }
});

// Orders
app.post('/api/store/order', authenticateToken, async (req: any, res) => {
  const { product_id, transaction_id, payment_screenshot, address_line1, address_line2, landmark, city, state, pincode, coupon_code, discount_amount, final_amount } = req.body;
  await db.execute({
    sql: `INSERT INTO orders (user_id, product_id, transaction_id, payment_screenshot, address_line1, address_line2, landmark, city, state, pincode, coupon_code, discount_amount, final_amount) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [req.user.id, product_id, transaction_id, payment_screenshot, address_line1, address_line2, landmark, city, state, pincode, coupon_code, discount_amount, final_amount]
  });
  res.json({ success: true });
});

app.get('/api/store/orders', authenticateToken, async (req: any, res) => {
  const result = await db.execute({
    sql: `SELECT o.*, p.name as product_name FROM orders o JOIN products p ON o.product_id = p.id WHERE o.user_id = ? ORDER BY o.created_at DESC`,
    args: [req.user.id]
  });
  res.json(result.rows);
});

app.get('/api/admin/store/orders', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const result = await db.execute(`
    SELECT o.*, p.name as product_name, u.name as user_name, u.mobile as user_mobile 
    FROM orders o 
    JOIN products p ON o.product_id = p.id 
    JOIN users u ON o.user_id = u.id 
    ORDER BY o.created_at DESC
  `);
  res.json(result.rows);
});

app.post('/api/admin/store/orders/:id/status', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { status } = req.body;
  await db.execute({
    sql: 'UPDATE orders SET status = ? WHERE id = ?',
    args: [status, req.params.id]
  });
  res.json({ success: true });
});

// Error Handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

export default app;
