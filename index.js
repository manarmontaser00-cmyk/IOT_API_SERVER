// ملف: index.js (النسخة النهائية الجاهزة للسحابة)

// السطر دا لازم يكون أول سطر عشان يقرأ ملف .env
require('dotenv').config(); 

// 1. استدعاء المكتبات
const express = require('express');
const cors = require('cors');
const db = require('./db'); // بنستدعي ملف الاتصال بتاعنا

// 2. إعداد السيرفر
const app = express();
app.use(cors());
app.use(express.json());

// ===================================
//  API ENDPOINTS (كلها بتكلم MySQL)
// ===================================

// --- 1. Register ---
app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
    await db.execute(sql, [name, email, password]);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('MySQL Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- 2. Login ---
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
    const [results] = await db.query(sql, [email, password]);
    
    if (results.length > 0) {
      res.status(200).json({ message: 'Login successful', user: results[0] });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    console.error('MySQL Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- 3. Get LEDs ---
app.get('/leds', async (req, res) => {
  try {
    const sql = "SELECT * FROM leds";
    const [results] = await db.query(sql);
    res.status(200).json(results); // (بيرجع Array)
  } catch (err) {
    console.error('MySQL GET leds error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- 4. Update LED ---
app.post('/leds/update', async (req, res) => {
  try {
    // (مهم) الكود دا مستني id (رقم) مش led_name (اسم)
    const { id, status } = req.body; 
    const sql = "UPDATE leds SET status = ? WHERE id = ?";
    
    const [result] = await db.execute(sql, [status, id]);
    
    if (result.affectedRows > 0) {
        res.status(200).json({ message: 'LED status updated successfully' });
    } else {
        res.status(404).json({ message: 'LED not found' });
    }
  } catch (err) {
    console.error('MySQL Update led error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ===================================
//  RUN SERVER
// ===================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});