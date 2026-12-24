// Personal Budget Tracker
// Entries are kept in an array and saved to localStorage.

const STORAGE_KEY = "budgetTrackerEntries";

const form = document.getElementById("entry-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const formError = document.getElementById("form-error");

const totalIncomeEl = document.getElementById("total-income");
const totalExpensesEl = document.getElementById("total-expenses");
const currentBalanceEl = document.getElementById("current-balance");
const balanceCard = document.querySelector(".card-balance");

const entryList = document.getElementById("entry-list");
const emptyMessage = document.getElementById("empty-message");
const filterButtons = document.querySelectorAll(".filter-btn");
const categoryFilter = document.getElementById("category-filter");
const clearAllButton = document.getElementById("clear-all");

let entries = loadEntries();
let typeFilter = "all";
let selectedCategory = "all";

// Show today's date in the date field when the page first loads.
dateInput.value = getTodayDate();

form.addEventListener("submit", handleFormSubmit);
clearAllButton.addEventListener("click", handleClearAll);
categoryFilter.addEventListener("change", handleCategoryFilterChange);

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    typeFilter = button.dataset.filter;
    updateFilterButtons();
    renderEntries();
  });
});

renderPage();

function loadEntries() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return [];
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    // If the saved data is damaged, start with an empty list.
    return [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function formatMoney(amount) {
  return amount.toLocaleString("en-GB", {
    style: "currency",
    currency: "GBP",
  });
}

function formatDisplayDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

function hideFormError() {
  formError.textContent = "";
  formError.hidden = true;
}

function handleFormSubmit(event) {
  event.preventDefault();
  hideFormError();

  const type = form.querySelector('input[name="type"]:checked').value;
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description) {
    showFormError("Please enter a description.");
    return;
  }

  if (!amountInput.value || Number.isNaN(amount) || amount <= 0) {
    showFormError("Please enter an amount greater than £0.");
    return;
  }

  if (!date) {
    showFormError("Please choose a date.");
    return;
  }

  const newEntry = {
    id: Date.now(),
    type: type,
    description: description,
    amount: Math.round(amount * 100) / 100,
    category: category,
    date: date,
  };

  entries.push(newEntry);
  saveEntries();
  form.reset();
  // Keep the same type selected so several expenses can be added in a row.
  form.querySelector('input[name="type"][value="' + type + '"]').checked = true;
  dateInput.value = getTodayDate();
  renderPage();
}

function handleClearAll() {
  if (entries.length === 0) {
    alert("There are no entries to clear.");
    return;
  }

  const confirmed = confirm(
    "Are you sure you want to delete all entries? This cannot be undone."
  );

  if (!confirmed) {
    return;
  }

  entries = [];
  saveEntries();
  renderPage();
}

function handleCategoryFilterChange() {
  selectedCategory = categoryFilter.value;
  renderEntries();
}

function updateFilterButtons() {
  filterButtons.forEach(function (button) {
    if (button.dataset.filter === typeFilter) {
      button.classList.add("is-active");
    } else {
      button.classList.remove("is-active");
    }
  });
}

function getTotals() {
  let income = 0;
  let expenses = 0;

  for (let i = 0; i < entries.length; i++) {
    if (entries[i].type === "income") {
      income += entries[i].amount;
    } else {
      expenses += entries[i].amount;
    }
  }

  return {
    income: income,
    expenses: expenses,
    balance: income - expenses,
  };
}

function updateSummary() {
  const totals = getTotals();

  totalIncomeEl.textContent = formatMoney(totals.income);
  totalExpensesEl.textContent = formatMoney(totals.expenses);
  currentBalanceEl.textContent = formatMoney(totals.balance);

  if (totals.balance < 0) {
    balanceCard.classList.add("is-negative");
  } else {
    balanceCard.classList.remove("is-negative");
  }
}

function getVisibleEntries() {
  const visible = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const matchesType = typeFilter === "all" || entry.type === typeFilter;
    const matchesCategory =
      selectedCategory === "all" || entry.category === selectedCategory;

    if (matchesType && matchesCategory) {
      visible.push(entry);
    }
  }

  // Newest first: later dates come first. If dates match, the newer id wins.
  visible.sort(function (a, b) {
    if (a.date === b.date) {
      return b.id - a.id;
    }
    return a.date < b.date ? 1 : -1;
  });

  return visible;
}

function renderEntries() {
  const visibleEntries = getVisibleEntries();
  entryList.innerHTML = "";

  if (entries.length === 0) {
    emptyMessage.hidden = false;
    emptyMessage.textContent =
      "No entries yet. Add your first one using the form.";
    return;
  }

  if (visibleEntries.length === 0) {
    emptyMessage.hidden = false;
    emptyMessage.textContent = "No entries match this filter.";
    return;
  }

  emptyMessage.hidden = true;

  for (let i = 0; i < visibleEntries.length; i++) {
    entryList.appendChild(createEntryElement(visibleEntries[i]));
  }
}

function createEntryElement(entry) {
  const item = document.createElement("li");
  item.className = "entry";

  const details = document.createElement("div");

  const title = document.createElement("p");
  title.className = "entry-title";
  title.textContent = entry.description;

  const meta = document.createElement("p");
  meta.className = "entry-meta";
  meta.textContent =
    formatDisplayDate(entry.date) +
    " · " +
    entry.category +
    " · " +
    (entry.type === "income" ? "Income" : "Expense");

  details.appendChild(title);
  details.appendChild(meta);

  const actions = document.createElement("div");

  const amount = document.createElement("p");
  amount.className = "entry-amount " + entry.type;
  const sign = entry.type === "income" ? "+" : "−";
  amount.textContent = sign + formatMoney(entry.amount);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", function () {
    deleteEntry(entry.id);
  });

  actions.appendChild(amount);
  actions.appendChild(deleteButton);

  item.appendChild(details);
  item.appendChild(actions);

  return item;
}

function deleteEntry(id) {
  const remaining = [];

  for (let i = 0; i < entries.length; i++) {
    if (entries[i].id !== id) {
      remaining.push(entries[i]);
    }
  }

  entries = remaining;
  saveEntries();
  renderPage();
}

function renderPage() {
  updateSummary();
  renderEntries();
}
