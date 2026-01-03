const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

/* ================= SIGNUP ================= */
app.post("/signup", (req, res) => {
  const { name, email, password, role } = req.body;

  db.run(
    "INSERT INTO employees (name,email,password,role) VALUES (?,?,?,?)",
    [name, email, password, role || "Employee"],
    function (err) {
      if (err) return res.status(409).send("Username already exists");
      res.send("Signup successful");
    }
  );
});

/* ================= LOGIN ================= */
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get("SELECT * FROM employees WHERE email=?", [email], (err, user) => {
    if (!user) return res.status(401).send("Invalid credentials");
    if (user.is_locked) return res.status(403).send("Account locked");

    if (user.password !== password) {
      const attempts = user.failed_attempts + 1;
      const lock = attempts >= 3 ? 1 : 0;

      db.run(
        "UPDATE employees SET failed_attempts=?, is_locked=? WHERE id=?",
        [attempts, lock, user.id]
      );

      return res
        .status(401)
        .send(lock ? "Account locked after 3 attempts" : "Wrong password");
    }

    db.run("UPDATE employees SET failed_attempts=0 WHERE id=?", [user.id]);

    res.json({ id: user.id, name: user.name, role: user.role });
  });
});

/* ================= ATTENDANCE ================= */

/* CHECK IN */
app.post("/attendance/checkin", (req, res) => {
  const { userId } = req.body;
  const date = new Date().toISOString().split("T")[0];
  const time = new Date().toLocaleTimeString();

  db.get(
    "SELECT * FROM attendance WHERE employee_id=? AND date=?",
    [userId, date],
    (err, row) => {
      if (row) return res.send("Already checked in");

      db.run(
        "INSERT INTO attendance (employee_id,date,check_in) VALUES (?,?,?)",
        [userId, date, time],
        () => res.send("Checked in successfully")
      );
    }
  );
});

/* CHECK OUT */
app.post("/attendance/checkout", (req, res) => {
  const { userId } = req.body;
  const date = new Date().toISOString().split("T")[0];
  const time = new Date().toLocaleTimeString();

  db.run(
    "UPDATE attendance SET check_out=? WHERE employee_id=? AND date=?",
    [time, userId, date],
    () => res.send("Checked out successfully")
  );
});

/* TODAY STATUS */
app.get("/attendance/today/:id", (req, res) => {
  const date = new Date().toISOString().split("T")[0];

  db.get(
    "SELECT * FROM attendance WHERE employee_id=? AND date=?",
    [req.params.id, date],
    (err, row) => res.json(row || {})
  );
});

/* ================= HR ================= */

app.get("/employees", (req, res) => {
  db.all(
    "SELECT id,name,email,role,is_locked FROM employees",
    [],
    (err, rows) => res.json(rows)
  );
});

app.post("/unlock", (req, res) => {
  db.run(
    "UPDATE employees SET failed_attempts=0,is_locked=0 WHERE id=?",
    [req.body.userId],
    () => res.send("User unlocked")
  );
});

app.listen(3000, () =>
  console.log("Server running on http://localhost:3000")
);
