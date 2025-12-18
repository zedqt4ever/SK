const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = 'your_secret_key_here'; // In production, use environment variable

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(401).json({ error: "Invalid credentials" });

        bcrypt.compare(password, user.password_hash, (err, result) => {
            if (result) {
                const token = jwt.sign({ username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
                res.json({ token, user: { username: user.username, role: user.role } });
            } else {
                res.status(401).json({ error: "Invalid credentials" });
            }
        });
    });
});

// Youth CRUD Endpoints

// GET all youth (with search and filter)
app.get('/api/youth', authenticateToken, (req, res) => {
    const { search, education_status, voter_status } = req.query;
    let sql = "SELECT * FROM youth WHERE 1=1";
    let params = [];

    if (search) {
        sql += " AND name LIKE ?";
        params.push(`%${search}%`);
    }
    if (education_status) {
        sql += " AND education_status = ?";
        params.push(education_status);
    }
    if (voter_status) {
        sql += " AND voter_status = ?";
        params.push(voter_status);
    }

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// POST create youth
app.post('/api/youth', authenticateToken, (req, res) => {
    const { name, dob, education_status, contact_number, voter_status } = req.body;
    const sql = "INSERT INTO youth (name, dob, education_status, contact_number, voter_status) VALUES (?, ?, ?, ?, ?)";
    const params = [name, dob, education_status, contact_number, voter_status];

    db.run(sql, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, ...req.body });
    });
});

// PUT update youth
app.put('/api/youth/:id', authenticateToken, (req, res) => {
    const { name, dob, education_status, contact_number, voter_status } = req.body;
    const sql = "UPDATE youth SET name = ?, dob = ?, education_status = ?, contact_number = ?, voter_status = ? WHERE id = ?";
    const params = [name, dob, education_status, contact_number, voter_status, req.params.id];

    db.run(sql, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ updated: this.changes });
    });
});

// DELETE youth
app.delete('/api/youth/:id', authenticateToken, (req, res) => {
    const sql = "DELETE FROM youth WHERE id = ?";
    db.run(sql, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

// Dashboard Stats
app.get('/api/stats', authenticateToken, (req, res) => {
    const sqlTotal = "SELECT count(*) as count FROM youth";
    const sqlVoters = "SELECT count(*) as count FROM youth WHERE voter_status = 'Registered'";
    const sqlNonVoters = "SELECT count(*) as count FROM youth WHERE voter_status = 'Not Registered'";

    db.serialize(() => {
        db.get(sqlTotal, (err, totalRow) => {
            if (err) return res.status(500).json({ error: err.message });
            db.get(sqlVoters, (err, voterRow) => {
                if (err) return res.status(500).json({ error: err.message });
                db.get(sqlNonVoters, (err, nonVoterRow) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({
                        totalYouth: totalRow ? totalRow.count : 0,
                        totalVoters: voterRow ? voterRow.count : 0,
                        totalNonVoters: nonVoterRow ? nonVoterRow.count : 0
                    });
                });
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
