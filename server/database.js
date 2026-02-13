const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'chat.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');

        db.serialize(() => {
            // Users table
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT DEFAULT 'user', -- 'admin' or 'user'
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`, (err) => {
                if (err) {
                    console.error("Error creating users table:", err.message);
                }
            });

            // Messages table
            db.run(`CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender_id INTEGER NOT NULL,
                sender_username TEXT NOT NULL,
                content TEXT NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (sender_id) REFERENCES users (id)
            )`, (err) => {
                if (err) {
                    console.error("Error creating messages table:", err.message);
                }
            });

            // Seed Admin User
            const bcrypt = require('bcrypt');
            // This runs after table creation due to serialize()
            db.get("SELECT count(*) as count FROM users", [], (err, row) => {
                if (err) {
                    // Start fresh if table might not be ready (unlikely in serialize)
                    return console.error("Error checking users count (table might be missing):", err.message);
                }
                if (row && row.count === 0) {
                    // Check if admin already exists to avoid unique constraint error just in case
                    db.get("SELECT id FROM users WHERE username = 'admin'", [], (err, adminRow) => {
                        if (!adminRow) {
                            const adminPass = 'admin123';
                            const saltRounds = 10;
                            bcrypt.hash(adminPass, saltRounds, (err, hash) => {
                                if (err) return console.error(err);
                                db.run('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
                                    ['admin', hash, 'admin'],
                                    (err) => {
                                        if (err) console.error("Error creating admin:", err.message);
                                        else console.log("Default admin user created: admin / admin123");
                                    }
                                );
                            });
                        }
                    });
                }
            });
        });
    }
});

module.exports = db;
