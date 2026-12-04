
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// JSON file location
const dataFile = path.join(__dirname, "data", "expenses.json");

// Read expenses
const readExpenses = () => {
  const data = fs.readFileSync(dataFile, "utf8");
  return JSON.parse(data);
};

// Save expenses
const saveExpenses = (expenses) => {
  fs.writeFileSync(
    dataFile,
    JSON.stringify(expenses, null, 2)
  );
};

// Test route
app.get("/", (req, res) => {
  res.send("Expense Tracker API is running!");
});

// Get all expenses
app.get("/api/expenses", (req, res) => {
  try {
    const expenses = readExpenses();
    res.json(expenses);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching expenses",
    });
  }
});

// Add expense
app.post("/api/expenses", (req, res) => {
  try {
    const { title, amount, category, date } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !categories.includes(category) ||
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date))
    ) {
      return res.status(400).json({
        message: "Please provide valid expense details",
      });
    }

    const expenses = readExpenses();

    const newExpense = {
      id: Date.now().toString(),
      title: title.trim(),
      amount,
      category,
      date,
    };

    expenses.unshift(newExpense);
    saveExpenses(expenses);

    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({
      message: "Error adding expense",
    });
  }
});

// Allowed categories
const categories = [
  "Food",
  "Shopping",
  "Travel",
  "Health",
  "Education",
  "Bills",
  "Other",
];

// Delete expense
app.delete("/api/expenses/:id", (req, res) => {
  try {
    const expenses = readExpenses();

    const updatedExpenses = expenses.filter(
      (expense) => expense.id !== req.params.id
    );

    if (updatedExpenses.length === expenses.length) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    saveExpenses(updatedExpenses);

    res.json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting expense",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
