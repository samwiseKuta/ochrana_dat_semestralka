const express = require('express');
const path = require('path');
const { exec } = require('child_process');
const db = require('./db/database.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve project root so index.html, src/pages/*, and src/assets/* resolve cleanly
app.use(express.static(path.join(__dirname,'../public')));

// ====================================================================
// 1. FESTIVAL DATA API (Feeds lib.js -> index, lineup, program, stage, schedule)
// ====================================================================
app.get('/api/festival', (req, res) => {
    db.all('SELECT * FROM venues ORDER BY id ASC', [], (err, venues) => {
        if (err) return res.status(500).json({ error: err.message });

        db.all('SELECT * FROM performers ORDER BY id ASC', [], (err, performers) => {
            if (err) return res.status(500).json({ error: err.message });

            db.all('SELECT * FROM events ORDER BY event_date ASC, event_time ASC', [], (err, events) => {
                if (err) return res.status(500).json({ error: err.message });

                res.json({ venues, performers, events });
            });
        });
    });
});

// ====================================================================
// 2. PERFORMER SEARCH API (VULNERABILITY: SQL Injection via UNION SELECT)
// ====================================================================
app.get('/api/performers', (req, res) => {
    const search = req.query.search || '';

    // VULNERABLE: Direct string interpolation allows UNION-based SQLi from lineup.html search bar
    // Example payload: %' UNION SELECT id, username || ' (' || password || ')', email, '' FROM users --
    const sql = `
        SELECT id, name, genre, image
        FROM performers
        WHERE name LIKE '%${search}%' OR genre LIKE '%${search}%'
        ORDER BY name ASC
    `;

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message, query: sql });
        res.json(rows);
    });
});

// ====================================================================
// 3. AUTHENTICATION API (VULNERABILITIES: SQLi Login Bypass & Stored XSS)
// ====================================================================
app.post('/api/register', (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Vyplň všechna povinná pole.' });
    }

    // VULNERABLE: Raw username stored without sanitization -> triggers Stored XSS in schedule.js
    // Example payload for username: <img src=x onerror="alert(document.cookie)">
    const sql = `INSERT INTO users (username, email, password, role, salary) VALUES (?, ?, ?, 'visitor', 0)`;

    db.run(sql, [username, email, password], function (err) {
        if (err) {
            if (err.message.includes('UNIQUE')) {
                return res.status(409).json({ error: 'Účet s tímto e-mailem už existuje. Přihlas se.' });
            }
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: 'Účet byl vytvořen! Nyní se můžeš přihlásit.',
            user: { id: this.lastID, username, email }
        });
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Zadej e-mail a heslo.' });
    }

    // VULNERABLE: SQL Injection on login form
    // Example payload for email: admin@rockstorm.cz' --
    const sql = `SELECT id, username, email, role FROM users WHERE email = '${email}' AND password = '${password}'`;

    db.get(sql, [], (err, user) => {
        if (err) return res.status(500).json({ error: err.message, query: sql });
        if (!user) return res.status(401).json({ error: 'Nesprávný e-mail nebo heslo.' });

        res.json({
            message: 'Přihlášení proběhlo úspěšně!',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    });
});

// ====================================================================
// 4. PERSONAL SCHEDULE API (VULNERABILITY: IDOR / Broken Access Control)
// ====================================================================
// VULNERABLE: No session/token check; anyone can pass another user's ID (e.g. /api/schedule/1)
app.get('/api/schedule/:userId', (req, res) => {
    const { userId } = req.params;

    db.all('SELECT event_id FROM user_schedules WHERE user_id = ?', [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map((r) => r.event_id));
    });
});

app.post('/api/schedule/:userId/toggle', (req, res) => {
    const { userId } = req.params;
    const { eventId } = req.body;

    if (!eventId) return res.status(400).json({ error: 'eventId required' });

    db.get(
        'SELECT 1 FROM user_schedules WHERE user_id = ? AND event_id = ?',
        [userId, eventId],
        (err, row) => {
            if (err) return res.status(500).json({ error: err.message });

            if (row) {
                db.run(
                    'DELETE FROM user_schedules WHERE user_id = ? AND event_id = ?',
                    [userId, eventId],
                    (delErr) => {
                        if (delErr) return res.status(500).json({ error: delErr.message });
                        res.json({ saved: false });
                    }
                );
            } else {
                db.run(
                    'INSERT INTO user_schedules (user_id, event_id) VALUES (?, ?)',
                    [userId, eventId],
                    (insErr) => {
                        if (insErr) return res.status(500).json({ error: insErr.message });
                        res.json({ saved: true });
                    }
                );
            }
        }
    );
});

// ====================================================================
// 5. LEGACY / DEMO VULNERABILITY ENDPOINTS
// ====================================================================

// Reflected XSS
app.get('/search', (req, res) => {
    const query = req.query.q || '';
    res.send(`
        <!DOCTYPE html>
        <html lang="cs">
        <head><meta charset="UTF-8"><title>Vyhledávání - RockStorm</title></head>
        <body style="background:#111;color:#fff;font-family:sans-serif;padding:2rem;">
            <h2>Výsledky vyhledávání</h2>
            <p>Hledaný výraz: <strong>${query}</strong></p>
            <a href="/" style="color:#ff3b30;">← Zpět na web</a>
        </body>
        </html>
    `);
});

// Numeric SQL Injection + Sensitive Data Exposure (role, salary, password)
app.get('/api/user', (req, res) => {
    const id = req.query.id || '0';
    const query = `SELECT id, username, email, role, salary, password FROM users WHERE id = ${id}`;

    db.all(query, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message, query_executed: query });
        res.json({ results: rows, query_executed: query });
    });
});

// OS Command Injection
app.post('/api/ping', (req, res) => {
    const ip = req.body.ip || '127.0.0.1';
    const command = `ping -c 3 ${ip}`;

    exec(command, (error, stdout, stderr) => {
        res.json({
            command_executed: command,
            output: stdout || stderr || (error ? error.message : 'No output returned.')
        });
    });
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`RockStorm server running at http://127.0.0.1:${PORT}`);
});
