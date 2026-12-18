
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "fogmode.db");

const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error("Database connection failed:", error.message);
  } else {
    console.log("Fog Mode database connected successfully!");
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS journeys (
      journeyId TEXT PRIMARY KEY,
      arrivalTime TEXT NOT NULL,
      departureTime TEXT NOT NULL,
      transferTime REAL NOT NULL,
      delayMinutes REAL NOT NULL,
      createdAt TEXT NOT NULL
    )
  `, (error) => {
    if (error) {
      console.error("Table creation failed:", error.message);
    } else {
      console.log("Journeys table created successfully!");
    }
  });
});

module.exports = db;
