const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./dayflow.db", (err) => {
  if (err) console.error(err.message);
  else console.log("SQLite Database Connected");
});

/* EMPLOYEES TABLE */
db.run(`
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'Employee',
  failed_attempts INTEGER DEFAULT 0,
  is_locked INTEGER DEFAULT 0
)
`);

/* ATTENDANCE TABLE */
db.run(`
CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER,
  date TEXT,
  check_in TEXT,
  check_out TEXT,
  FOREIGN KEY(employee_id) REFERENCES employees(id)
)
`);

module.exports = db;
