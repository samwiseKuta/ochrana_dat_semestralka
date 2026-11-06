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
// Rockstorm data api
// ====================================================================

// 1. GET /api/venues - Retrieve all festival stages
app.get('/api/venues', (req, res) => {
    db.all('SELECT * FROM venues ORDER BY capacity DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 2. GET /api/genres - Retrieve list of unique genres
app.get('/api/genres', (req, res) => {
    db.all('SELECT DISTINCT genre FROM performers ORDER BY genre ASC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(r => r.genre));
    });
});

// 3. GET /api/performers - Search and list performers
app.get('/api/performers', (req, res) => {
    const search = req.query.search ? `%${req.query.search}%` : '%';
    const sql = `
        SELECT * FROM performers 
        WHERE name LIKE ? OR genre LIKE ? 
        ORDER BY name ASC
    `;
    db.all(sql, [search, search], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 4. GET /api/schedule - Filter festival events by date, venue, or genre
app.get('/api/schedule', (req, res) => {
    const { date, venueId, genre } = req.query;
    let sql = `
        SELECT 
            e.id, 
            e.event_date, 
            e.event_time, 
            e.duration_minutes, 
            e.title,
            v.name AS venue_name, 
            v.type AS venue_type,
            p.name AS performer_name, 
            p.genre
        FROM events e
        JOIN venues v ON e.venue_id = v.id
        JOIN performers p ON e.performer_id = p.id
        WHERE 1=1
    `;
    const params = [];

    if (date) {
        sql += ' AND e.event_date = ?';
        params.push(date);
    }
    if (venueId) {
        sql += ' AND e.venue_id = ?';
        params.push(venueId);
    }
    if (genre) {
        sql += ' AND p.genre = ?';
        params.push(genre);
    }

    sql += ' ORDER BY e.event_date ASC, e.event_time ASC';

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 5. POST /api/login - Basic authentication check
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }

    db.get('SELECT id, username, role, salary FROM users WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        res.json({
            message: 'Authentication successful',
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    });
});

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
