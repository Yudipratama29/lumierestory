// ============================================
// LUMIERESTORY BACKEND API - Node.js/Express
// ============================================

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Database setup
const dbPath = path.join(__dirname, 'lumierestory.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

function initializeDatabase() {
    // Create tables if they don't exist
    db.serialize(() => {
        // Portfolio table
        db.run(`
            CREATE TABLE IF NOT EXISTS portfolio (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                instagramUrl TEXT NOT NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Invitations table
        db.run(`
            CREATE TABLE IF NOT EXISTS invitations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                sampleUrl TEXT,
                thumbnail TEXT,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // About table
        db.run(`
            CREATE TABLE IF NOT EXISTS about (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                title TEXT,
                bio TEXT,
                profileImage TEXT,
                instagram TEXT,
                facebook TEXT,
                twitter TEXT,
                linkedin TEXT,
                email TEXT,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('Database initialized successfully');
    });
}

// ============================================
// PORTFOLIO ENDPOINTS
// ============================================

// Get all portfolio items
app.get('/api/portfolio', (req, res) => {
    db.all('SELECT * FROM portfolio ORDER BY createdAt DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows || []);
    });
});

// Add portfolio item
app.post('/api/portfolio', (req, res) => {
    const { title, description, instagramUrl } = req.body;

    if (!title || !instagramUrl) {
        return res.status(400).json({ error: 'Title and Instagram URL are required' });
    }

    db.run(
        'INSERT INTO portfolio (title, description, instagramUrl) VALUES (?, ?, ?)',
        [title, description, instagramUrl],
        function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ id: this.lastID, title, description, instagramUrl });
        }
    );
});

// Delete portfolio item
app.delete('/api/portfolio/:id', (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM portfolio WHERE id = ?', [id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, deletedId: id });
    });
});

// ============================================
// INVITATIONS ENDPOINTS
// ============================================

// Get all invitations
app.get('/api/invitations', (req, res) => {
    db.all('SELECT * FROM invitations ORDER BY createdAt DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows || []);
    });
});

// Add invitation
app.post('/api/invitations', (req, res) => {
    const { title, description, sampleUrl, thumbnail } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    db.run(
        'INSERT INTO invitations (title, description, sampleUrl, thumbnail) VALUES (?, ?, ?, ?)',
        [title, description, sampleUrl, thumbnail],
        function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ id: this.lastID, title, description, sampleUrl, thumbnail });
        }
    );
});

// Delete invitation
app.delete('/api/invitations/:id', (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM invitations WHERE id = ?', [id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, deletedId: id });
    });
});

// ============================================
// ABOUT ENDPOINTS
// ============================================

// Get about data
app.get('/api/about', (req, res) => {
    db.get('SELECT * FROM about ORDER BY id DESC LIMIT 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(row || null);
    });
});

// Update or create about data
app.post('/api/about', (req, res) => {
    const { name, title, bio, profileImage, instagram, facebook, twitter, linkedin, email } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Name is required' });
    }

    // First check if about exists
    db.get('SELECT id FROM about LIMIT 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (row) {
            // Update existing
            const updateQuery = `
                UPDATE about SET 
                    name = ?, title = ?, bio = ?, profileImage = ?,
                    instagram = ?, facebook = ?, twitter = ?, linkedin = ?, email = ?,
                    updatedAt = CURRENT_TIMESTAMP
                WHERE id = ?
            `;
            db.run(
                updateQuery,
                [name, title, bio, profileImage, instagram, facebook, twitter, linkedin, email, row.id],
                function(err) {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }
                    res.json({ id: row.id, name, title, bio, profileImage, instagram, facebook, twitter, linkedin, email });
                }
            );
        } else {
            // Create new
            db.run(
                `INSERT INTO about (name, title, bio, profileImage, instagram, facebook, twitter, linkedin, email)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [name, title, bio, profileImage, instagram, facebook, twitter, linkedin, email],
                function(err) {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }
                    res.json({ id: this.lastID, name, title, bio, profileImage, instagram, facebook, twitter, linkedin, email });
                }
            );
        }
    });
});

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================

app.get('/api/health', (req, res) => {
    res.json({ status: 'Backend is running' });
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`Lumierestory Backend API is running on http://localhost:${PORT}`);
    console.log(`Database file: ${dbPath}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close();
    console.log('Database closed');
    process.exit(0);
});
