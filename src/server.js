const express = require('express');
const path = require('path');
const { exec } = require('child_process');
const db = require('./db/database.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming form data and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve the static frontend files
app.use(express.static(path.join(__dirname, '../public')));

// ====================================================================
// 1. REFLECTED XSS ROUTE
// ====================================================================
app.get('/search', (req, res) => {
    const query = req.query.q || '';
    
    // VULNERABILITY: Raw user input is concatenated directly into the HTML response
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Search Results - NetCorp Intranet</title>
            <link rel="stylesheet" href="/styles.css">
        </head>
        <body style="padding: 2rem;">
            <div class="container card">
                <h2>Document Search</h2>
                <p>Search results for: <strong>${query}</strong></p>
                <div class="results-area" style="margin-top: 1rem;">
                    <p>No matching corporate documents found.</p>
                </div>
                <br>
                <a href="/" style="color: var(--primary);">← Return to Intranet Dashboard</a>
            </div>
        </body>
        </html>
    `);
});

// ====================================================================
// 2. SQL INJECTION ROUTE
// ====================================================================
app.get('/api/user', (req, res) => {
    const id = req.query.id || '0';
    
    // VULNERABILITY: Direct string concatenation into SQLite query
    const query = `SELECT id, username, role FROM users WHERE id = ${id}`;
    
    db.all(query, (err, rows) => {
        if (err) {
            return res.status(500).json({ 
                error: err.message, 
                query_executed: query 
            });
        }
        res.json({ 
            results: rows, 
            query_executed: query 
        });
    });
});

// ====================================================================
// 3. COMMAND INJECTION ROUTE
// ====================================================================
app.post('/api/ping', (req, res) => {
    const ip = req.body.ip || '127.0.0.1';
    
    // VULNERABILITY: User input passed directly into underlying system shell
    // Sends 3 ICMP ping packets on Linux (-n 3 if testing on Windows)
    const command = `ping -c 3 ${ip}`;
    
    exec(command, (error, stdout, stderr) => {
        res.json({
            command_executed: command,
            output: stdout || stderr || (error ? error.message : 'No output returned.')
        });
    });
});

// Start the server
app.listen(PORT, '127.0.0.1', () => {
    console.log(`Server running - http://127.0.0.1:${PORT}`);
console.log("Express is looking for public files in:", path.join(__dirname, '../public'));
});
