const express = require('express');
const router = express.Router();
const db = require('../database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { verifyToken, isAdmin } = require('../middleware/auth');

const TOKEN_KEY = process.env.TOKEN_KEY || "secret_key_change_me";

// Login
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).send("All input is required");
    }

    db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
        if (err) return res.status(500).send("Server error");
        if (!user) return res.status(404).send("User not found");

        const isValid = await bcrypt.compare(password, user.password_hash);

        if (isValid) {
            const token = jwt.sign(
                { user_id: user.id, username: user.username, role: user.role },
                TOKEN_KEY,
                { expiresIn: "2h" }
            );
            user.token = token;
            return res.status(200).json(user);
        }
        return res.status(400).send("Invalid Credentials");
    });
});

// Admin: Create User
router.post('/register', verifyToken, isAdmin, async (req, res) => {
    const { username, password, role } = req.body;

    if (!username || !password) {
        return res.status(400).send("Username and password are required");
    }

    const encryptedPassword = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'user';

    db.run('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
        [username, encryptedPassword, userRole],
        function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).send("User already exists");
                }
                return res.status(500).send("Server error: " + err.message);
            }
            res.status(201).json({ id: this.lastID, username, role: userRole });
        }
    );
});

// Admin: Get All Users
router.get('/users', verifyToken, isAdmin, (req, res) => {
    db.all('SELECT id, username, role, created_at FROM users', [], (err, rows) => {
        if (err) return res.status(500).send("Server error");
        res.status(200).json(rows);
    });
});

// Admin: Delete User
router.delete('/users/:id', verifyToken, isAdmin, (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM users WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).send("Server error");
        res.status(200).send(`User deleted with ID: ${id}`);
    });
});

module.exports = router;
