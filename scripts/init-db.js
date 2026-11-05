// scripts/init-db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Create the table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        role TEXT,
        password_hash TEXT,
        salary INTEGER
    )`);

    // Clear existing data so we can safely re-run this script
    db.run(`DELETE FROM users`);

    // Prepare the insertion statement
    const insertStmt = db.prepare(`INSERT INTO users (username, role, password_hash, salary) VALUES (?, ?, ?, ?)`);
    
    // Define the employees
    const employees = [
        // Original targets
        { user: 'admin', role: 'administrator', hash: 'bcrypt_hash_super_secret_xyz', salary: 150000 },
        { user: 'jdoe', role: 'employee', hash: 'bcrypt_hash_password123', salary: 60000 },
        { user: 'asmith', role: 'employee', hash: 'bcrypt_hash_qwerty', salary: 62000 },
        
        // 15 New Dummies
        { user: 'bjohnson', role: 'hr', hash: 'bcrypt_hash_summer2026', salary: 68000 },
        { user: 'ewilliams', role: 'it_support', hash: 'bcrypt_hash_changeme', salary: 55000 },
        { user: 'mbrown', role: 'manager', hash: 'bcrypt_hash_bossman99', salary: 95000 },
        { user: 'djones', role: 'employee', hash: 'bcrypt_hash_djones1', salary: 52000 },
        { user: 'sgavira', role: 'employee', hash: 'bcrypt_hash_sunshine', salary: 48000 },
        { user: 'csmith', role: 'employee', hash: 'bcrypt_hash_csmith', salary: 61000 },
        { user: 'rwilson', role: 'accountant', hash: 'bcrypt_hash_ledger26', salary: 74000 },
        { user: 'klee', role: 'employee', hash: 'bcrypt_hash_klee2026', salary: 58000 },
        { user: 'twalker', role: 'manager', hash: 'bcrypt_hash_walkitout', salary: 92000 },
        { user: 'hmartin', role: 'employee', hash: 'bcrypt_hash_coffee123', salary: 49000 },
        { user: 'nwhite', role: 'it_support', hash: 'bcrypt_hash_admin123', salary: 57000 },
        { user: 'pgarcia', role: 'employee', hash: 'bcrypt_hash_pgarcia', salary: 51000 },
        { user: 'lclark', role: 'hr', hash: 'bcrypt_hash_hiringnow', salary: 65000 },
        { user: 'mrodriguez', role: 'employee', hash: 'bcrypt_hash_soccerfan', salary: 53000 },
        { user: 'jtaylor', role: 'manager', hash: 'bcrypt_hash_jtaylor', salary: 97000 }
    ];

    // Loop through the array and execute the prepared statement for each
    employees.forEach(emp => {
        insertStmt.run(emp.user, emp.role, emp.hash, emp.salary);
    });

    insertStmt.finalize();

    console.log(`Database initialized and seeded with ${employees.length} users at:`, dbPath);
});

db.close();
