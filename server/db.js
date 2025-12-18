const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

// Use a file-based database. 
// In a read-only container this might fail, but for local use/vm it's fine.
const dbPath = path.resolve(__dirname, 'youth_database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeTables();
    }
});

function initializeTables() {
    // Users table for SK officials
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'admin'
    )`, (err) => {
        if (err) {
            console.error("Error creating users table:", err);
        } else {
            // Seed default admin if empty
            seedAdmin();
        }
    });

    // Youth table
    db.run(`CREATE TABLE IF NOT EXISTS youth (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        dob TEXT NOT NULL,
        education_status TEXT NOT NULL,
        contact_number TEXT,
        voter_status TEXT NOT NULL
    )`, (err) => {
        if (err) {
            console.error("Error creating youth table:", err);
        }
    });
}

function seedAdmin() {
    const checkSql = "SELECT count(*) as count FROM users";
    db.get(checkSql, [], (err, row) => {
        if (err) {
            console.error(err.message);
            return;
        }
        if (row && row.count === 0) {
            const insertSql = "INSERT INTO users (username, password_hash) VALUES (?, ?)";
            const defaultPassword = "admin";
            const saltRounds = 10;
            
            bcrypt.hash(defaultPassword, saltRounds, (err, hash) => {
                if (err) {
                    console.error("Error hashing password:", err);
                    return;
                }
                db.run(insertSql, ["admin", hash], (err) => {
                    if (err) {
                        console.error("Error creating admin user:", err);
                    } else {
                        console.log("Default admin user created (username: admin, password: admin)");
                    }
                });
            });
        }
    });
}

module.exports = db;
