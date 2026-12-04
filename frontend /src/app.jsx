
import { useState, useEffect } from "react";
import {
  Wallet,
  ReceiptText,
  TrendingUp,
  Plus,
  Trash2,
  Utensils,
  ShoppingBag,
  Car,
  HeartPulse,
  GraduationCap,
  House,
  CircleDollarSign,
  CalendarDays,
} from "lucide-react";
import "./App.css";

const API_URL = "http://localhost:5000/api/expenses";

const categories = [
  "Food",
  "Shopping",
  "Travel",
  "Health",
  "Education",
  "Bills",
  "Other",
];

const categoryIcons = {
  Food: Utensils,
  Shopping: ShoppingBag,
  Travel: Car,
  Health: HeartPulse,
  Education: GraduationCap,
  Bills: House,
  Other: CircleDollarSign,
};

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

function App() {
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: today(),
  });

  // Fetch expenses from backend
  const fetchExpenses = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch expenses");
      }

      const data = await response.json();
      setExpenses(data);
      setError("");
    } catch (err) {
      setError("Backend connection failed. Please start your server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Calculate totals
  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  const currentMonth = today().slice(0, 7);

  const monthlyExpenses = expenses
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce((total, expense) => total + expense.amount, 0);

  const filteredExpenses =
    filter === "All"
      ? expenses
      : expenses.filter((expense) => expense.category === filter);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add expense through API
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const newExpense = {
        ...formData,
        amount: Number(formData.amount),
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newExpense),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add expense");
      }

      setExpenses((prev) => [data, ...prev]);

      setFormData({
        title: "",
        amount: "",
        category: "Food",
        date: today(),
      });
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete expense through API
  const deleteExpense = async (id) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete expense");
      }

      setExpenses((prev) =>
        prev.filter((expense) => expense.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>
          <div>
            <h2>SpendWise</h2>
            <p>Personal Expense Tracker</p>
          </div>
        </div>

        <div className="header-label">
          <span className="status-dot"></span>
          My Dashboard
        </div>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">PERSONAL FINANCE</p>
            <h1>Expense Overview</h1>
            <p className="welcome-text">
              Track your spending and manage your money wisely.
            </p>
          </div>
        </section>

        <section className="summary-grid">
          <div className="summary-card primary-card">
            <div className="card-top">
              <span>Total Expenses</span>
              <Wallet size={21} />
            </div>
            <h2>{formatCurrency(totalExpenses)}</h2>
            <p>All recorded expenses</p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>This Month</span>
              <TrendingUp size={21} />
            </div>
            <h2>{formatCurrency(monthlyExpenses)}</h2>
            <p>Spending this month</p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>Transactions</span>
              <ReceiptText size={21} />
            </div>
            <h2>{expenses.length}</h2>
            <p>Total transactions</p>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel expense-form-panel">
            <div className="panel-heading">
              <div>
                <h3>Add New Expense</h3>
                <p>Enter your expense details below.</p>
              </div>
              <div className="heading-icon">
                <Plus size={21} />
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="title">Expense Name</label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  placeholder="e.g. Grocery shopping"
                  value={formData.title}
                  onChange={handleChange}
                  maxLength={60}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="amount">Amount (₹)</label>
                <input
                  id="amount"
                  type="number"
                  name="amount"
                  placeholder="Enter amount"
                  value={formData.amount}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="date">Date</label>
                <input
                  id="date"
                  type="date"
                  name="date"
                  value={formData.date}
                  max={today()}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="add-button">
                <Plus size={19} />
                Add Expense
              </button>
            </form>
          </div>

          <div className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Manage your spending history.</p>
              </div>
              <div className="heading-icon">
                <CalendarDays size={21} />
              </div>
            </div>

            <div className="filter-container">
              <label htmlFor="filter">Filter by category</label>
              <select
                id="filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="transaction-list">
              {loading ? (
                <div className="empty-state">
                  <p>Loading expenses...</p>
                </div>
              ) : filteredExpenses.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <ReceiptText size={30} />
                  </div>
                  <h4>No expenses found</h4>
                  <p>Add your first expense to see it here.</p>
                </div>
              ) : (
                filteredExpenses.map((expense) => {
                  const Icon =
                    categoryIcons[expense.category] ||
                    CircleDollarSign;

                  return (
                    <div
                      className="transaction-item"
                      key={expense.id}
                    >
                      <div className="transaction-icon">
                        <Icon size={20} />
                      </div>

                      <div className="transaction-details">
                        <h4>{expense.title}</h4>
                        <p>
                          {expense.category} · {expense.date}
                        </p>
                      </div>

                      <div className="transaction-right">
                        <strong>
                          {formatCurrency(expense.amount)}
                        </strong>
                        <button
                          className="delete-button"
                          onClick={() => deleteExpense(expense.id)}
                          aria-label={`Delete ${expense.title}`}
                          title="Delete expense"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="transaction-footer">
              Showing {filteredExpenses.length} transaction(s)
            </div>
          </div>
        </section>

        {error && (
          <p role="alert" style={{ color: "#dc4545", marginTop: "15px" }}>
            {error}
          </p>
        )}

        <footer className="footer">
          <p>SpendWise © 2026 · Manage your money wisely.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
