const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(express.json());
app.use(cors());

// Connect in server SQLite db
const db = new sqlite3.Database('./server_database.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных сервера:', err.message);
    } else {
        console.log('Успешное подключение к SQLite базе данных сервера.');
    }
});

// Create table
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                firstName TEXT NOT NULL,
                lastName TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL
            )`);

    db.run(`CREATE TABLE IF NOT EXISTS violations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                description TEXT NOT NULL,
                url TEXT,
                date TEXT NOT NULL,
                userId INTEGER,
                geolocation TEXT NOT NULL
            )`);
});

// Endpoint

// 1. Sing up
app.post('/api/register', (req, res) => {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ error: 'Все поля обязательны для заполнения' });
    }

    const query = `INSERT INTO users (firstName, lastName, email, password) VALUES (?, ?, ?, ?)`;
    db.run(query, [firstName.trim(), lastName.trim(), email.trim().toLowerCase(), password], function(err) {
        if (err) {
            return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
        }
        res.json({
            id: this.lastID,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim().toLowerCase()
        });
    });
});

// 2. Sing in
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Введите email и пароль' });
    }

    const query = `SELECT id, firstName, lastName, email FROM users WHERE email = ? AND password = ?`;
    db.get(query, [email.trim().toLowerCase(), password], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка сервера' });
        }
        if (!row) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        res.json(row);
    });
});

// 3. Get all violations
app.get('/api/violations', (req, res) => {
    const query = `SELECT * FROM violations`;
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка при получении правонарушений' });
        }
        res.json(rows);
    });
});

// 4. Add violations
app.post('/api/violations', (req, res) => {
    const { description, url, date, userId, geolocation } = req.body;

    if (!description || !date || !geolocation) {
        return res.status(400).json({ error: 'Недостаточно данных для сохранения правонарушения' });
    }

    const query = `INSERT INTO violations (description, url, date, userId, geolocation) VALUES (?, ?, ?, ?, ?)`;
    db.run(query, [description, url || null, date, userId || null, geolocation], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Ошибка при сохранении правонарушения на сервере' });
        }
        res.json({ id: this.lastID, message: 'Правонарушение успешно сохранено на сервере' });
    });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server start on port ${PORT}`);
});