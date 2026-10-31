const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

const dbPath = path.resolve(__dirname, 'server_database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Server database connection error:', err.message);
    } else {
        console.log('Connected to server SQLite database at', dbPath);
    }
});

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

    db.run(`ALTER TABLE violations ADD COLUMN time TEXT`, () => {});
});

app.post('/api/register', (req, res) => {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = `INSERT INTO users (firstName, lastName, email, password) VALUES (?, ?, ?, ?)`;
    db.run(query, [firstName.trim(), lastName.trim(), email.trim().toLowerCase(), password], function(err) {
        if (err) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }
        res.json({
            id: this.lastID,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim().toLowerCase()
        });
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const query = `SELECT id, firstName, lastName, email FROM users WHERE email = ? AND password = ?`;
    db.get(query, [email.trim().toLowerCase(), password], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Internal server error' });
        }
        if (!row) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        res.json(row);
    });
});

app.get('/api/violations/dates', (req, res) => {
    const query = `SELECT DISTINCT date FROM violations ORDER BY date DESC`;
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch violation dates' });
        }
        res.json(rows.map(row => row.date));
    });
});

app.get('/api/violations/locations', (req, res) => {
    const query = `SELECT id, description, geolocation, date FROM violations`;
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch violation locations' });
        }
        res.json(rows);
    });
});

app.get('/api/violations/by-date/:date', (req, res) => {
    const { date } = req.params;
    const query = `SELECT * FROM violations WHERE date = ? ORDER BY id DESC`;
    db.all(query, [date], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch violations for date' });
        }
        res.json(rows);
    });
});

app.get('/api/violations/by-location', (req, res) => {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
        return res.status(400).json({ error: 'Latitude and longitude query parameters are required' });
    }

    const targetLat = parseFloat(lat);
    const targetLng = parseFloat(lng);

    const query = `SELECT * FROM violations`;
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch violations by location' });
        }

        const filtered = rows.filter(item => {
            try {
                const parsed = JSON.parse(item.geolocation);
                if (!parsed || typeof parsed.lat !== 'number' || typeof parsed.lng !== 'number') return false;
                const dLat = Math.abs(parsed.lat - targetLat);
                const dLng = Math.abs(parsed.lng - targetLng);
                return dLat < 0.05 && dLng < 0.05;
            } catch (e) {
                return false;
            }
        });

        res.json(filtered);
    });
});

app.get('/api/violations', (req, res) => {
    const { date } = req.query;
    if (date) {
        const query = `SELECT * FROM violations WHERE date = ? ORDER BY id DESC`;
        return db.all(query, [date], (err, rows) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch violations' });
            }
            res.json(rows);
        });
    }

    const query = `SELECT * FROM violations ORDER BY id DESC`;
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch violations' });
        }
        res.json(rows);
    });
});

app.post('/api/violations', (req, res) => {
    const { description, url, date, time, userId, geolocation } = req.body;

    if (!description || !date || !geolocation) {
        return res.status(400).json({ error: 'Missing required violation data' });
    }

    if (userId === undefined || userId === null || userId === '') {
        return res.status(401).json({ error: 'Authentication required: userId is missing' });
    }

    const query = `INSERT INTO violations (description, url, date, time, userId, geolocation) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(query, [description, url || null, date, time || null, userId, geolocation], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Failed to save violation on server' });
        }
        res.json({ id: this.lastID, message: 'Violation saved successfully' });
    });
});

app.delete('/api/violations/:id', (req, res) => {
    const { id } = req.params;
    const userId = req.query.userId || req.body?.userId;

    if (userId === undefined || userId === null || userId === '') {
        return res.status(401).json({ error: 'Authentication required: userId is missing' });
    }

    const findQuery = `SELECT * FROM violations WHERE id = ?`;
    db.get(findQuery, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!row) {
            return res.status(404).json({ error: 'Violation not found' });
        }

        if (Number(row.userId) !== Number(userId)) {
            return res.status(403).json({ error: 'Permission denied: You can only delete your own violations' });
        }

        const deleteQuery = `DELETE FROM violations WHERE id = ?`;
        db.run(deleteQuery, [id], function(deleteErr) {
            if (deleteErr) {
                return res.status(500).json({ error: 'Failed to delete violation on server' });
            }
            res.json({ message: 'Violation deleted successfully' });
        });
    });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});