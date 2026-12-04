// scripts/init-db.js
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');

const dbPath = path.join(__dirname, '../database.sqlite');
const xmlPath = path.join(__dirname, '../src/db/festival.xml');
const db = new sqlite3.Database(dbPath);

console.log("Looking for xml data at:", xmlPath);
const xmlData = fs.readFileSync(xmlPath, 'utf8');
console.log("Found file, reading data");

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    isArray: (name) => ['user', 'venue', 'performer', 'event'].includes(name)
});

const parsed = parser.parse(xmlData);
const festival = parsed.festival;
const venues = festival.venues?.venue || [];
const performers = festival.performers?.performer || [];
const events = festival.program?.event || [];
const users = festival.users?.user || [];

db.serialize(() => {
    db.run(`PRAGMA foreign_keys = ON`);

    // 1. Create core tables
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        salary INTEGER DEFAULT 0
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS venues (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        capacity INTEGER NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS performers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        genre TEXT NOT NULL,
        image TEXT DEFAULT ''
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        venue_id TEXT NOT NULL,
        performer_id TEXT NOT NULL,
        event_date TEXT NOT NULL,
        event_time TEXT NOT NULL,
        duration_minutes INTEGER NOT NULL,
        title TEXT NOT NULL,
        FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE,
        FOREIGN KEY (performer_id) REFERENCES performers(id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS user_schedules (
        user_id INTEGER NOT NULL,
        event_id TEXT NOT NULL,
        PRIMARY KEY (user_id, event_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    )`);

    // 2. Clear existing data
    db.run(`DELETE FROM user_schedules`);
    db.run(`DELETE FROM events`);
    db.run(`DELETE FROM performers`);
    db.run(`DELETE FROM venues`);
    db.run(`DELETE FROM users`);
    db.run(`DELETE FROM sqlite_sequence WHERE name = 'users'`);

    // 3. Insert Users
    const userStmt = db.prepare(`
        INSERT INTO users (id, username, email, password, role, salary)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    users.forEach((u) => {
        const id = Number(u['@_id']);
        const email = u.email || `${u.username}@rockstorm.cz`;
        const password = u.password || String(u.passwordHash || 'password123').replace(/^bcrypt_hash_/, '');
        userStmt.run(id, u.username, email, password, u.role || 'employee', Number(u.salary || 0));
    });
    userStmt.finalize();

    // 4. Insert Venues
    const venueStmt = db.prepare(`
        INSERT INTO venues (id, name, type, capacity)
        VALUES (?, ?, ?, ?)
    `);
    venues.forEach((v) => {
        venueStmt.run(v['@_id'], v.name, v.type, Number(v.capacity));
    });
    venueStmt.finalize();

    // 5. Insert Performers
    const perfStmt = db.prepare(`
        INSERT INTO performers (id, name, genre, image)
        VALUES (?, ?, ?, ?)
    `);
    performers.forEach((p) => {
        perfStmt.run(p['@_id'], p.name, p.genre, p.image ? String(p.image).trim() : '');
    });
    perfStmt.finalize();

    // 6. Insert Events
    const eventStmt = db.prepare(`
        INSERT INTO events (id, venue_id, performer_id, event_date, event_time, duration_minutes, title)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    events.forEach((e) => {
        eventStmt.run(
            e['@_id'],
            e['@_venueRef'],
            e['@_performerRef'],
            e.date,
            e.time,
            Number(e.duration),
            e.title
        );
    });
    eventStmt.finalize();

    // 7. Seed sample schedule bookmarks (useful for testing IDOR on /api/schedule/:userId)
    db.run(`INSERT INTO user_schedules (user_id, event_id) VALUES (1, 'e01'), (1, 'e09'), (2, 'e03'), (2, 'e31')`);

    console.log(
        `Database initialized with ${users.length} users, ${venues.length} venues, ${performers.length} performers, and ${events.length} events.`
    );
});

db.close();
