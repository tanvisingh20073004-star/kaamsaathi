
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const db = new Database(
  process.env.DB_PATH || "kaamsaathi.db"
);

app.use(cors());
app.use(express.json());

// Create customers table
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    balance INTEGER DEFAULT 0
  );
`);

// Create transactions table
db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    amount INTEGER NOT NULL,
    note TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(customer_id) REFERENCES customers(id)
  );
`);
db.exec(`
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT NOT NULL,
    amount INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

const customerCount = db.prepare(
  "SELECT COUNT(*) AS count FROM customers"
).get().count;

if (customerCount === 0) {
  const insertCustomer = db.prepare(
    "INSERT INTO customers (name, phone, balance) VALUES (?, ?, ?)"
  );

  const seedCustomers = db.transaction(() => {
    insertCustomer.run("Ramesh Kumar", "9876543210", 1250);
    insertCustomer.run("Sunita Devi", "9876543211", 800);
    insertCustomer.run("Amit Sharma", "9876543212", 450);
    insertCustomer.run("Priya Kumari", "9876543213", 0);
  });

  seedCustomers();
}


// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "KAAMSAATHI backend is running!" });
});

// Get all customers
app.get("/api/customers", (req, res) => {
  const customers = db.prepare(
    "SELECT * FROM customers ORDER BY name"
  ).all();

  res.json(customers);
});

// Add a customer
app.post("/api/customers", (req, res) => {
  const { name, phone } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Customer name is required." });
  }

  const result = db.prepare(
    "INSERT INTO customers (name, phone) VALUES (?, ?)"
  ).run(name.trim(), phone || "");

  res.status(201).json({
    id: result.lastInsertRowid,
    name: name.trim(),
    phone: phone || "",
    balance: 0
  });
});

// Record a credit or payment
app.post("/api/transactions", (req, res) => {
  const { customerId, type, amount, note } = req.body;

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return res.status(400).json({ error: "Enter a valid positive amount." });
  }

  if (!["credit", "payment"].includes(type)) {
    return res.status(400).json({ error: "Invalid transaction type." });
  }

  const customer = db.prepare(
    "SELECT * FROM customers WHERE id = ?"
  ).get(customerId);

  if (!customer) {
    return res.status(404).json({ error: "Customer not found." });
  }

  const update = db.transaction(() => {
    const balance = type === "credit"
      ? customer.balance + amount
      : customer.balance - amount;

    if (balance < 0) {
      throw new Error("Payment cannot exceed the outstanding balance.");
    }

    db.prepare(
      "UPDATE customers SET balance = ? WHERE id = ?"
    ).run(balance, customerId);

    const transaction = db.prepare(`
      INSERT INTO transactions (customer_id, type, amount, note)
      VALUES (?, ?, ?, ?)
    `).run(customerId, type, amount, note || "");

    return { balance, transactionId: transaction.lastInsertRowid };
  });

  try {
    const result = update();
    res.status(201).json({
      message: "Transaction recorded successfully.",
      ...result
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Transaction history
app.get("/api/transactions", (req, res) => {
  const history = db.prepare(`
    SELECT transactions.*, customers.name AS customer_name
    FROM transactions
    JOIN customers ON customers.id = transactions.customer_id
    ORDER BY transactions.id DESC
  `).all();

  res.json(history);
});

const PORT = process.env.PORT || 5000;
// Get all expenses
app.get("/api/expenses", (req, res) => {
  const expenses = db.prepare(`
    SELECT * FROM expenses
    ORDER BY id DESC
  `).all();

  res.json(expenses);
});

// Add a new expense
app.post("/api/expenses", (req, res) => {
  const { description, amount } = req.body;

  if (!description || !Number.isSafeInteger(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({
      error: "Valid description and positive amount are required."
    });
  }

  const result = db.prepare(`
    INSERT INTO expenses (description, amount)
    VALUES (?, ?)
  `).run(description.trim(), Number(amount));

  const expense = db.prepare(`
    SELECT * FROM expenses WHERE id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(expense);
});
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "KAAMSAATHI backend is running!"
  });
});
console.log("Daily Summary route is being registered!");
app.get("/api/daily-summary", (req, res) => {
  try {
    // Today's date in the server's local timezone
    const today = new Date().toLocaleDateString("en-CA");

    // Today's credit transactions
    const credits = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total
      FROM transactions
      WHERE type = 'credit'
      AND date(created_at, 'localtime') = ?
    `).get(today).total;

    // Today's payments received
    const payments = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total
      FROM transactions
      WHERE type = 'payment'
      AND date(created_at, 'localtime') = ?
    `).get(today).total;

    // Today's expenses
    const expenses = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total
      FROM expenses
      WHERE date(created_at, 'localtime') = ?
    `).get(today).total;

    // Total outstanding customer credit
    const outstanding = db.prepare(`
      SELECT COALESCE(SUM(balance), 0) AS total
      FROM customers
    `).get().total;

    res.json({
      date: today,
      credits,
      payments,
      expenses,
      outstanding,
      netCashMovement: payments - expenses
    });

  } catch (error) {
    console.error("Daily summary error:", error);
    res.status(500).json({
      error: "Unable to generate daily summary."
    });
  }
});


app.listen(PORT, "0.0.0.0", () => {
  console.log(`KAAMSAATHI backend running on port ${PORT}`);
});