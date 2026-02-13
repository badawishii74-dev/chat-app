const db = require('../database');

const getMessages = (req, res) => {
    db.all('SELECT * FROM messages ORDER BY timestamp ASC', [], (err, rows) => {
        if (err) return res.status(500).send("Server error");
        res.status(200).json(rows);
    });
};

module.exports = { getMessages };
