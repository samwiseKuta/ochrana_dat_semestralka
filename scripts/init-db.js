// scripts/init-db.js
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const {XMLParser} = require('fast-xml-parser');

const dbPath = path.join(__dirname, '../database.sqlite');
const xmlPath = path.join(__dirname, '../src/db/festival.xml');
const db = new sqlite3.Database(dbPath);

console.log("Looking for xml data at:",xmlPath);
const xmlData = fs.readFileSync(xmlPath, 'utf8');
console.log("Found file, reading data");
const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    isArray: (name) => ['user','venue', 'performer', 'event'].includes(name)
});

const parsed = parser.parse(xmlData);
const festival = parsed.festival;
const venues = festival.venues?.venue || [];
const performers = festival.performers?.performer || [];
const events = festival.program?.event || [];
const users = festival.users?.user || [];

db.serialize(() => {
// Enable foreign key support
    db.run(`PRAGMA foreign_keys = ON`);

    // 2. Create tables
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        role TEXT,
        password_hash TEXT,
        salary INTEGER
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
        genre TEXT NOT NULL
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

    // 3. Clear existing data so we can safely re-run this script
    db.run(`DELETE FROM events`);
    db.run(`DELETE FROM performers`);
    db.run(`DELETE FROM venues`);
    db.run(`DELETE FROM users`);

// 4. Insert Users
    const userStmt = db.prepare(`
        INSERT INTO users (username, role, password_hash, salary)
        VALUES (?,?,?,?)
`);

users.forEach((u)=>{
userStmt.run(u.username,u.role,u.passwordHash,Number(u.salary));
});

userStmt.finalize();

// 5. Insert Venues
    const venueStmt = db.prepare(`
        INSERT INTO venues (id, name, type, capacity)
        VALUES (?, ?, ?, ?)
    `);
    venues.forEach((v) => {
        venueStmt.run(v['@_id'], v.name, v.type, Number(v.capacity));
    });
    venueStmt.finalize();

    // 6. Insert Performers
    const perfStmt = db.prepare(`
        INSERT INTO performers (id, name, genre)
        VALUES (?, ?, ?)
    `);
    performers.forEach((p) => {
        perfStmt.run(p['@_id'], p.name, p.genre);
    });
    perfStmt.finalize();

    // 7. Insert Events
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

console.log(
`Database initialized with ${users.length} users, ${venues.length} venues, ${performers.length} performers, and ${events.length} events`,
);
});

db.close();
