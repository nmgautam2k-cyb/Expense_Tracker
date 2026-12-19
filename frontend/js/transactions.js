// Check whether the user is logged in
requireLogin();

// Store transaction and category details
let transactionsCache = [];
let transactionCategories = [];

// Get Bootstrap transaction modal
let transactionModal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById("transactionModal"),
);

// Get transaction records from API response
function normalizeList(data, key) {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && Array.isArray(data[key])) {
    return data[key];
  }

  if (data && data.transaction) {
    return [data.transaction];
  }

  return [];
}

// Make text safe before displaying it in HTML
function safeText(value) {
  let text = String(value ?? "");

  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#039;");

  return text;
}

// Load categories from backend
async function loadTransactionCategories() {
  let data = await apiRequest("/categories");

  transactionCategories = normalizeList(data, "categories");

  let select = document.getElementById("transactionCategory");

  // Add default option
  select.innerHTML = '<option value="">Select category</option>';

  // Display categories in dropdown
  transactionCategories.forEach(function (category) {
    select.innerHTML += `
            <option value="${category.id}" data-type="${category.type}">
                ${safeText(category.name)} (${safeText(category.type)})
            </option>
        `;
  });
}

// Load transactions from backend
async function loadTransactions() {
  try {
    let data = await apiRequest("/transactions");

    transactionsCache = normalizeList(data, "transactions");

    renderTransactions();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

// Display transactions in the table
function renderTransactions() {
  let tbody = document.getElementById("transactionTable");

  // Get search and filter values
  let search = document.getElementById("transactionSearch").value.toLowerCase();

  let type = document.getElementById("transactionTypeFilter").value;

  let month = document.getElementById("transactionMonthFilter").value;

  // Set default filter values
  if (!type) {
    type = "all";
  }

  // Filter transactions
  let rows = transactionsCache.filter(function (transaction) {
    let description = (transaction.description || "").toLowerCase();

  
    let matchesSearch = description.includes(search);
    let matchesType = true;

    if (type !== "all") {
      matchesType = transaction.type === type;
    }


    let matchesMonth = true;

    if (month) {
      matchesMonth = String(transaction.date || "").startsWith(month);
    }

    return matchesSearch && matchesType && matchesMonth;
  });

  // Display message if no transactions are available
  if (rows.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center text-secondary py-4">No transactions found.</td></tr>';

    return;
  }

  // Clear existing table
  tbody.innerHTML = "";

  // Display each transaction
  rows.forEach(function (transaction) {
    // Get category name
    let categoryName = "—";

    if (transaction.Category && transaction.Category.name) {
      categoryName = transaction.Category.name;
    } else if (transaction.category && transaction.category.name) {
      categoryName = transaction.category.name;
    } else if (transaction.category_name) {
      categoryName = transaction.category_name;
    }

    // Get description
    let description = transaction.description || "—";

    // Choose badge color
    let badgeClass = "text-bg-warning";

    if (transaction.type === "income") {
      badgeClass = "text-bg-success";
    }

    // Create table row
    let row = `
            <tr>
                <td>${safeText(description)}</td>

                <td>${safeText(categoryName)}</td>

                <td>${safeText(transaction.date || "")}</td>

                <td>
                    <span class="badge ${badgeClass}">
                        ${safeText(transaction.type)}
                    </span>
                </td>

                <td class="text-end fw-semibold">
                    ${money(transaction.amount)}
                </td>

                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1"
                        onclick="editTransaction(${Number(transaction.id)})">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-outline-danger"
                        onclick="deleteTransaction(${Number(transaction.id)})">
                        Delete
                    </button>
                </td>
            </tr>
        `;

    tbody.innerHTML += row;
  });
}

// Reset transaction form
function resetTransactionForm() {
  document.getElementById("transactionForm").reset();

  document.getElementById("transactionId").value = "";

  document.getElementById("transactionModalTitle").textContent =
    "Add transaction";

  // Set today's date
  let today = new Date().toISOString().slice(0, 10);

  document.getElementById("transactionDate").value = today;

  // Show all categories again
  filterCategories();
}

// Filter categories based on selected transaction type
function filterCategories() {
  let type = document.getElementById("transactionType").value;

  let select = document.getElementById("transactionCategory");

  // Check every category option
  for (let i = 0; i < select.options.length; i++) {
    let option = select.options[i];

    // Keep the default option visible
    if (option.value === "") {
      continue;
    }

    // Show only matching categories
    if (option.dataset.type === type) {
      option.hidden = false;
    } else {
      option.hidden = true;
    }
  }

  // Clear selected category if it is hidden
  let selectedOption = select.options[select.selectedIndex];

  if (selectedOption && selectedOption.hidden) {
    select.value = "";
  }
}

// Edit an existing transaction
function editTransaction(id) {
  let transaction = transactionsCache.find(function (item) {
    return Number(item.id) === Number(id);
  });

  if (!transaction) {
    return;
  }

  // Fill form with existing transaction details
  document.getElementById("transactionId").value = transaction.id;

  document.getElementById("transactionDescription").value =
    transaction.description || "";

  document.getElementById("transactionAmount").value = transaction.amount;

  document.getElementById("transactionType").value = transaction.type;

  document.getElementById("transactionDate").value = String(
    transaction.date,
  ).slice(0, 10);

  document.getElementById("paymentMethod").value =
    transaction.payment_method || "";

  // Filter categories before selecting the saved category
  filterCategories();

  document.getElementById("transactionCategory").value =
    transaction.category_id;

  document.getElementById("transactionModalTitle").textContent =
    "Edit transaction";

  transactionModal.show();
}

// Delete a transaction
async function deleteTransaction(id) {
  let answer = confirm("Delete this transaction?");

  if (!answer) {
    return;
  }

  try {
    await apiRequest("/transactions/" + id, {
      method: "DELETE",
    });

    showMessage("Transaction deleted.");

    await loadTransactions();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

// Run after HTML page loads
document.addEventListener("DOMContentLoaded", async function () {
  let transactionTable = document.getElementById("transactionTable");

  if (!transactionTable) {
    return;
  }

  try {
    // Load categories first
    await loadTransactionCategories();

    // Then load transactions
    await loadTransactions();
  } catch (error) {
    showMessage(error.message, "danger");
  }

  // Search transactions
  document
    .getElementById("transactionSearch")
    .addEventListener("input", function () {
      renderTransactions();
    });

  // Filter by transaction type
  document
    .getElementById("transactionTypeFilter")
    .addEventListener("change", function () {
      renderTransactions();
    });

  // Filter by month
  document
    .getElementById("transactionMonthFilter")
    .addEventListener("change", function () {
      renderTransactions();
    });

  // Add transaction button
  let addButton = document.querySelector(
    '[data-bs-target="#transactionModal"]',
  );

  if (addButton) {
    addButton.addEventListener("click", function () {
      resetTransactionForm();
    });
  }

  // Change categories when transaction type changes
  document
    .getElementById("transactionType")
    .addEventListener("change", function () {
      filterCategories();
    });

  // Submit transaction form
  document
    .getElementById("transactionForm")
    .addEventListener("submit", async function (event) {
      event.preventDefault();

      let id = document.getElementById("transactionId").value;

      // Collect form values
      let body = {
        description: document
          .getElementById("transactionDescription")
          .value.trim(),

        amount: Number(document.getElementById("transactionAmount").value),

        type: document.getElementById("transactionType").value,

        category_id: Number(
          document.getElementById("transactionCategory").value,
        ),

        date: document.getElementById("transactionDate").value,

        payment_method: document.getElementById("paymentMethod").value || null,
      };

      try {
        if (id) {
          // Update existing transaction
          await apiRequest("/transactions/" + id, {
            method: "PUT",
            body: JSON.stringify(body),
          });

          showMessage("Transaction updated.");
        } else {
          // Create new transaction
          await apiRequest("/transactions", {
            method: "POST",
            body: JSON.stringify(body),
          });

          showMessage("Transaction added.");
        }

        transactionModal.hide();

        resetTransactionForm();

        await loadTransactions();
      } catch (error) {
        showMessage(error.message, "danger");
      }
    });
});
