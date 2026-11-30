
import { useState, useRef, useEffect } from "react";
import "./App.css";
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const initialCustomers = [
  { id: 1, name: "Ramesh Kumar", phone: "9876543210", amount: 1250 },
  { id: 2, name: "Sunita Devi", phone: "9876543211", amount: 800 },
  { id: 3, name: "Amit Sharma", phone: "9876543212", amount: 450 },
  { id: 4, name: "Priya Kumari", phone: "9876543213", amount: 0 },
];

const aliases = {
  "ramesh": ["ramesh", "रमेश"],
  "sunita": ["sunita", "सुनीता"],
  "amit": ["amit", "अमित"],
  "priya": ["priya", "प्रिया"],
};

function App() {
  const [page, setPage] = useState("dashboard");
  const [customers, setCustomers] = useState(initialCustomers);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
const [newCustomerName, setNewCustomerName] = useState("");
const [newCustomerPhone, setNewCustomerPhone] = useState("");
const [customerError, setCustomerError] = useState("");
  const [command, setCommand] = useState("");
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("hi-IN");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const [transactions, setTransactions] = useState([]);
  async function fetchTransactions() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/transactions`
    );

    if (!response.ok) {
      throw new Error("Unable to load transactions");
    }

    const data = await response.json();
    setTransactions(data);
  } catch (error) {
    console.error(error);
  }
}
async function fetchExpenses() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/expenses`);

    if (!response.ok) {
      throw new Error("Unable to load expenses");
    }

    const data = await response.json();
    setExpenses(data);
  } catch (error) {
    console.error("Expense history error:", error);
  }
}

async function fetchDailySummary() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/daily-summary`
    );

    if (!response.ok) {
      throw new Error("Unable to load daily summary");
    }

    const data = await response.json();
    setDailySummary(data);

  } catch (error) {
    console.error("Daily summary error:", error);
  }
}
async function addCustomer() {
  const name = newCustomerName.trim();
  const phone = newCustomerPhone.trim();

  if (!name) {
    setCustomerError("Please enter the customer's name.");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/customers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, phone }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to add customer.");
    }

    await fetch(`${API_BASE_URL}/api/customers`)
      .then(res => res.json())
      .then(data => setCustomers(data));

    setNewCustomerName("");
    setNewCustomerPhone("");
    setCustomerError("");
    setShowAddCustomer(false);

    speak("Customer added successfully.");
  } catch (error) {
    console.error("Add customer error:", error);
    setCustomerError(error.message);
  }
}


  const totalCredit = customers.reduce(
  (sum, customer) => sum + Number(customer.balance || 0), 0
);
  useEffect(() => {
  fetch(`${API_BASE_URL}/api/customers`)
    .then((response) => {
      if (!response.ok) throw new Error("Failed to load customers");
      return response.json();
    })
    .then((data) => {
      setCustomers(data);
    })
    .catch((error) => {
      console.error("Backend connection error:", error);
    });
    fetchTransactions();
    fetchExpenses();
    fetchDailySummary();

}, []);;
const [pendingTransaction, setPendingTransaction] = useState(null);

const [expenses, setExpenses] = useState([]);
const [pendingExpense, setPendingExpense] = useState(null);
const [dailySummary, setDailySummary] = useState(null);


  function speak(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.9;

    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech recognition is not supported. Please use Google Chrome."
      );
      return;
    }

    setError("");
    setMessage("");
    setCommand("");

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setCommand(transcript);
    };

    recognition.onerror = (event) => {
      setError(
        event.error === "not-allowed"
          ? "Microphone permission denied. Allow microphone access in Chrome."
          : `Voice recognition error: ${event.error}`
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setListening(false);
      setError("Could not start microphone. Please try again.");
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  

async function speakDailySummary() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/daily-summary`
    );

    if (!response.ok) {
      throw new Error("Unable to generate summary");
    }

    const data = await response.json();

    setDailySummary(data);

    const money = (value) =>
      Number(value).toLocaleString("en-IN");

    const summary = language === "hi-IN"
      ? `आज का हिसाब। उधार ${money(data.credits)} रुपये। प्राप्त भुगतान ${money(data.payments)} रुपये। खर्च ${money(data.expenses)} रुपये। कुल बाकी उधार ${money(data.outstanding)} रुपये। शुद्ध नकद राशि ${money(data.netCashMovement)} रुपये।`
      : `Here is your business summary for today. Credit recorded: ${money(data.credits)} rupees. Payments received: ${money(data.payments)} rupees. Expenses: ${money(data.expenses)} rupees. Outstanding credit: ${money(data.outstanding)} rupees. Net cash movement: ${money(data.netCashMovement)} rupees.`;

    setMessage(summary);
    speak(summary);

  } catch (error) {
    console.error("Voice summary error:", error);
    setMessage("Unable to generate your daily summary.");
  }
}

function processTransaction() {
  const text = command.trim().toLowerCase();

  if (!text) {
    setMessage("Please speak or type a transaction first.");
    return;
  }

// Recognise daily business summary commands
const summaryWords = [
  "aaj ka hisaab",
  "aaj ka hisab",
  "daily summary",
  "business summary",
  "today's summary",
  "today summary",
  "hisab batao",
  "हिसाब बताओ",
  "आज का हिसाब"
];

const isSummaryCommand = summaryWords.some(word =>
  text.includes(word)
);

if (isSummaryCommand) {
  speakDailySummary();
  return;
}


  // Extract amount
  const amountMatch = text.match(/₹?\s*([\d,]+)/);

  if (!amountMatch) {
    setMessage("Please mention the amount in numbers.");
    return;
  }

  const amount = Number(amountMatch[1].replace(/,/g, ""));

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    setMessage("Please enter a valid positive amount.");
    return;
  }

  // Identify expense commands
  const expenseWords = [
    "expense", "expenses", "spent", "spend",
    "bought", "purchase", "purchased",
    "kharida", "kharche", "kharch", "kharcha",
    "खर्च", "खरीदा", "खरीदारी", "खरीदे"
  ];

  const isExpense = expenseWords.some(word =>
    text.includes(word)
  );

  // Process expense before customer transactions
  if (isExpense) {
    const fillerWords = [
      "today", "aaj", "spent", "spend", "on",
      "bought", "purchase", "purchased",
      "expense", "expenses", "rupees", "rupee",
      "rs", "ka", "ki", "ke", "pe", "par",
      "rupaye", "rupya", "rupaye", "kharida",
      "kharch", "kharcha", "kharche", "hue",
      "hua", "kiya", "kiye", "aaj",
      "आज", "रुपये", "रुपया", "का", "की",
      "के", "पर", "पे", "खर्च", "खरीदा",
      "खरीदारी", "हुए", "हुआ", "किया"
    ];

    const description = text
      .replace(/₹?\s*[\d,]+/g, " ")
      .replace(/[.,!?]/g, " ")
      .split(/\s+/)
      .filter(word => word && !fillerWords.includes(word))
      .join(" ")
      .trim();

    if (!description) {
      setMessage("Please mention what the expense was for.");
      return;
    }

    setPendingTransaction(null);

    setPendingExpense({
      description,
      amount
    });

    const confirmation =
      `Please confirm an expense of ${amount} rupees for ${description}.`;

    setMessage(confirmation);
    speak(confirmation);
    return;
  }

  // Identify customer transaction type
  const paymentWords = [
    "paid", "payment", "jama", "जमा",
    "भुगतान", "returned", "repaid"
  ];

  const creditWords = [
    "credit", "udhaar", "उधार", "उधारी"
  ];

  const isPayment = paymentWords.some(word => text.includes(word));
  const isCredit = creditWords.some(word => text.includes(word));

  if (isPayment === isCredit) {
    setMessage("Please specify whether this is credit or payment.");
    return;
  }

  const type = isPayment ? "payment" : "credit";

  // Identify customer
  const customer = customers.find((c) => {
    const firstName = c.name.split(" ")[0].toLowerCase();
    const customerAliases = aliases[firstName] || [firstName];

    return customerAliases.some(alias =>
      text.includes(alias.toLowerCase())
    );
  });

  if (!customer) {
    setMessage("Customer not found. Please check the name.");
    return;
  }

  // Prepare transaction preview
  setPendingExpense(null);

  setPendingTransaction({
    customerId: customer.id,
    customerName: customer.name,
    amount,
    type
  });

  const confirmation = language === "hi-IN"
    ? `${customer.name} के लिए ${amount} रुपये का ${type === "credit" ? "उधार" : "भुगतान"} दर्ज करना है। कृपया पुष्टि करें।`
    : `Please confirm ${type === "credit" ? "a credit of" : "a payment of"} ${amount} rupees for ${customer.name}.`;

  setMessage(confirmation);
  speak(confirmation);
}

// Save only after user confirmation
async function confirmTransaction() {
  if (!pendingTransaction) return;

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/transactions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customerId: pendingTransaction.customerId,
          type: pendingTransaction.type,
          amount: pendingTransaction.amount,
          note: "Recorded through KAAMSAATHI voice assistant"
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Transaction could not be saved.");
    }

    // Update frontend with the database balance
    setCustomers(previous =>
      previous.map(customer =>
        customer.id === pendingTransaction.customerId
          ? { ...customer, balance: data.balance }
          : customer
      )
    );

    const successMessage = language === "hi-IN"
      ? "लेन-देन सफलतापूर्वक दर्ज हो गया है।"
      : "Transaction saved successfully.";

    setMessage(successMessage);
    speak(successMessage);

    setPendingTransaction(null);
    setCommand("");
    await fetchTransactions();

  } catch (error) {
    setMessage(error.message);
  }
}
async function confirmExpense() {
  if (!pendingExpense) return;

  try {
    const response = await fetch(`${API_BASE_URL}/api/expenses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        description: pendingExpense.description,
        amount: Number(pendingExpense.amount),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to save expense");
    }

    setExpenses((previous) => [data, ...previous]);
    setPendingExpense(null);

    setCommand("Expense saved successfully!");
    speak(
      language === "hi"
        ? "खर्च सफलतापूर्वक दर्ज हो गया।"
        : "Expense saved successfully."
    );
  } catch (error) {
    console.error("Expense saving error:", error);
    setCommand("Could not save expense. Please try again.");
  }
}

// Cancel the pending transaction
function cancelTransaction() {
  setPendingTransaction(null);
  setMessage("Transaction cancelled.");
  setCommand("");
}
function cancelExpense() {
  setPendingExpense(null);
  setCommand("");
  speak(
    language === "hi"
      ? "खर्च रद्द कर दिया गया।"
      : "Expense cancelled."
  );
}


  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">क</span>
          <div>
            <h1>KAAMSAATHI</h1>
            <p>Your business companion</p>
          </div>
        </div>
        <span className="status">● Business active</span>
      </header>

      <main className="main">
        <section className="welcome">
          <div>
            <p className="eyebrow">YOUR DIGITAL BUSINESS PARTNER</p>
            <h2>Namaste, Shopkeeper! 👋</h2>
            <p>Let's make managing your business easier.</p>
          </div>
          <span className="date">28 November 2026</span>
        </section>

        <nav className="navigation">
          <button
            className={page === "dashboard" ? "active" : ""}
            onClick={() => setPage("dashboard")}
          >
            ◫ Dashboard
          </button>
          <button
            className={page === "voice" ? "active" : ""}
            onClick={() => setPage("voice")}
          >
            ◉ Voice Assistant
          </button>
          <button
            className={page === "ledger" ? "active" : ""}
            onClick={() => setPage("ledger")}
          >
            ▤ Customer Ledger
          </button>
        </nav>

        {page === "dashboard" && (
          <>
            <section className="stats">
              <article className="stat-card">
                <span>💰</span>
                <p>Total Outstanding Credit</p>
                <h3>₹{totalCredit.toLocaleString("en-IN")}</h3>
                <small>Money customers owe you</small>
              </article>
              <article className="stat-card">
                <span>👥</span>
                <p>Total Customers</p>
                <h3>{customers.length}</h3>
                <small>Registered customers</small>
              </article>
              <article className="stat-card">
                <span>📒</span>
                <p>Business Ledger</p>
                <h3>Active</h3>
                <small>Your records are ready</small>
              </article>
            </section>

            <section className="voice-banner">
              <div>
                <span className="eyebrow">MEET YOUR VOICE ASSISTANT</span>
                <h2>Your shop. Your language. Your assistant.</h2>
                <p>Speak naturally. Manage udhaar without paperwork.</p>
                <button
                  className="primary-btn"
                  onClick={() => setPage("voice")}
                >
                  Talk to KaamSaathi →
                </button>
              </div>
              <div className="mic-decoration">🎙️</div>
            </section>

            <CustomerList customers={customers.slice(0, 3)} />

<div className="transaction-history">
  <h2>Recent Transactions</h2>

  {transactions.length === 0 ? (
    <p>No transactions recorded yet.</p>
  ) : (
    transactions.map((transaction) => (
      <div className="transaction-row" key={transaction.id}>
        <div>
          <strong>{transaction.customer_name}</strong>
          <p>
            {transaction.type === "credit"
              ? "Udhaar / Credit"
              : "Payment / Jama"}
          </p>
          <small>{transaction.created_at}</small>
        </div>

        <strong>
          {transaction.type === "credit" ? "+" : "-"}
          ₹{Number(transaction.amount).toLocaleString("en-IN")}
        </strong>
      </div>
    ))
  )}
</div>

          </>
        )}

        {page === "voice" && (
          <section className="voice-page">
            <p className="eyebrow">YOUR VOICE ASSISTANT</p>
            <h2>How can I help you today?</h2>
            <p>Speak in Hindi or English.</p>

            <div className="language-switch">
              <button
                className={language === "hi-IN" ? "selected" : ""}
                onClick={() => setLanguage("hi-IN")}
              >
                हिंदी
              </button>
              <button
                className={language === "en-IN" ? "selected" : ""}
                onClick={() => setLanguage("en-IN")}
              >
                English
              </button>
            </div>

            <button
              className={`microphone ${listening ? "listening" : ""}`}
              onClick={listening ? stopListening : startListening}
            >
              {listening ? "⏹️" : "🎙️"}
            </button>

            <p className="voice-hint">
              {listening
                ? "Listening... Speak now!"
                : "Tap the microphone to start speaking"}
            </p>

            <div className="command-box">
              <input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder={
                  language === "hi-IN"
                    ? "रमेश को 250 रुपये उधार लिख दो"
                    : "Add 250 rupees credit for Ramesh"
                }
              />
              <button className="primary-btn" onClick={processTransaction}>
                Submit command
              </button>

{pendingTransaction && (
  <div className="transaction-preview">
    <h3>Confirm Transaction</h3>

    <p>
      <strong>Customer:</strong>{" "}
      {pendingTransaction.customerName}
    </p>

    <p>
      <strong>Type:</strong>{" "}
      {pendingTransaction.type === "credit"
        ? "Credit (Udhaar)"
        : "Payment (Jama)"}
    </p>

    <p>
      <strong>Amount:</strong> ₹
      {pendingTransaction.amount.toLocaleString("en-IN")}
    </p>

    <div className="confirmation-buttons">
      <button
        type="button"
        onClick={confirmTransaction}
      >
        ✓ Confirm
      </button>

      <button
        type="button"
        onClick={cancelTransaction}
      >
        ✕ Cancel
      </button>
    </div>
  </div>
)}
{pendingExpense && (
  <div className="transaction-preview">
    <h3>Confirm Expense</h3>

    <p>
      <strong>Description:</strong> {pendingExpense.description}
    </p>

    <p>
      <strong>Amount:</strong> ₹
      {Number(pendingExpense.amount).toLocaleString("en-IN")}
    </p>

    <div className="confirmation-buttons">
      <button type="button" onClick={confirmExpense}>
        ✓ Confirm
      </button>

      <button type="button" onClick={cancelExpense}>
        ✕ Cancel
      </button>
    </div>
  </div>
)}

            </div>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="message">{message}</p>}

            <div className="example">
              <strong>Try saying:</strong>
              <p>रमेश को 250 रुपये का उधार लिख दो।</p>
              <p>Add 250 rupees credit for Ramesh.</p>
            </div>
          </section>
        )}

        {page === "ledger" && (
          <section className="ledger-page">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR BUSINESS RECORDS</p>
                <h2>Customer Ledger</h2>
              </div>
              <span className="total-badge">
                ₹{totalCredit.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="add-customer-section">
  <button
    type="button"
    onClick={() => {
      setShowAddCustomer(!showAddCustomer);
      setCustomerError("");
    }}
  >
    {showAddCustomer ? "✕ Close Form" : "+ Add New Customer"}
  </button>

  {showAddCustomer && (
    <div className="add-customer-form">
      <h2>Add New Customer</h2>

      <input
        type="text"
        placeholder="Customer Name"
        value={newCustomerName}
        onChange={(e) => setNewCustomerName(e.target.value)}
      />

      <input
        type="tel"
        placeholder="Phone Number"
        value={newCustomerPhone}
        onChange={(e) => setNewCustomerPhone(e.target.value)}
      />

      {customerError && <p className="customer-error">{customerError}</p>}

      <button type="button" onClick={addCustomer}>
        Save Customer
      </button>
    </div>
  )}
</div>
            <CustomerList customers={customers} />

<div className="expense-ledger">
  <h2>Business Expense Ledger</h2>

  {expenses.length === 0 ? (
    <p>No expenses recorded yet.</p>
  ) : (
    expenses.map((expense) => (
      <div className="transaction-row" key={expense.id}>
        <div>
          <strong>{expense.description}</strong>
          <p>Business Expense</p>
          <small>{expense.created_at}</small>
        </div>

        <strong>
          -₹{Number(expense.amount).toLocaleString("en-IN")}
        </strong>
      </div>
    ))
  )}
</div>

<div className="daily-summary">
  <div className="summary-header">
    <div>
      <h2>Today's Business Summary</h2>
      <p>Your daily business performance at a glance.</p>
    </div>

    <button
      type="button"
      onClick={fetchDailySummary}
    >
      ↻ Refresh
    </button>
  </div>

  {dailySummary ? (
    <>
      <div className="summary-grid">

        <div className="summary-card">
          <h3>Credit Recorded</h3>
          <p>₹{Number(dailySummary.credits).toLocaleString("en-IN")}</p>
        </div>

        <div className="summary-card">
          <h3>Payments Received</h3>
          <p>₹{Number(dailySummary.payments).toLocaleString("en-IN")}</p>
        </div>

        <div className="summary-card">
          <h3>Today's Expenses</h3>
          <p>₹{Number(dailySummary.expenses).toLocaleString("en-IN")}</p>
        </div>

        <div className="summary-card">
          <h3>Outstanding Udhaar</h3>
          <p>₹{Number(dailySummary.outstanding).toLocaleString("en-IN")}</p>
        </div>

      </div>

      <div className="net-cash">
        <h3>Net Cash Movement</h3>
        <p>
          {dailySummary.netCashMovement >= 0 ? "+" : "-"}
          ₹{Math.abs(Number(dailySummary.netCashMovement)).toLocaleString("en-IN")}
        </p>
      </div>
    </>
  ) : (
    <p>Loading your business summary...</p>
  )}
</div>


          </section>
        )}
      </main>

      <footer>
        <strong>KAAMSAATHI</strong>
        <p>Empowering India's small businesses, one conversation at a time.</p>
      </footer>
    </div>
  );
}

function CustomerList({ customers }) {
  return (
    <section className="customers">
      <div className="section-heading">
        <h2>Customer Records</h2>
        <span>{customers.length} records</span>
      </div>

      {customers.map((customer) => (
        <article className="customer" key={customer.id}>
          <div className="avatar">{customer.name.charAt(0)}</div>
          <div className="customer-info">
            <strong>{customer.name}</strong>
            <small>{customer.phone}</small>
          </div>
          <div className="customer-amount">
            <strong>₹{(customer.balance ?? 0).toLocaleString("en-IN")}</strong>
            <small>Outstanding</small>
          </div>
        </article>
      ))}
    </section>
  );
}

export default App;
