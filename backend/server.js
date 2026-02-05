const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./db.sqlite");

// Create table
db.run(`
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question_text TEXT,
    formula TEXT
  )
`);

// Add question
app.post("/questions", (req, res) => {
  const { question_text, formula } = req.body;
  db.run(
    "INSERT INTO questions (question_text, formula) VALUES (?, ?)",
    [question_text, formula],
    function () {
      res.json({ id: this.lastID });
    }
  );
});

// Get questions
app.get("/questions", (req, res) => {
  db.all("SELECT * FROM questions", (err, rows) => {
    res.json(rows);
  });
});

app.listen(5000, () => console.log("Backend running on port 5000"));
