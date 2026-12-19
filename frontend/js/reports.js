
requireLogin();

let reportTransactions = [];

function reportRows(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && Array.isArray(data.transactions)) {
    return data.transactions;
  }

  return [];
}

// Load transactions from backend
async function loadReportTransactions() {
  let data = await apiRequest("/transactions");

  reportTransactions = reportRows(data);
}


function escapeHTML(value) {
  let text = String(value ?? "");

  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#039;");

  return text;
}

// Generate report based on selected dates
function generateReport() {
  // Get selected dates
  let from = document.getElementById("reportFrom").value;
  let to = document.getElementById("reportTo").value;

  // Validate dates
  if (!from || !to) {
    showMessage("Please select both From and To dates.", "warning");
    return;
  }

  if (from > to) {
    showMessage(
      "From date must be earlier than or equal to To date.",
      "warning",
    );
    return;
  }

  let rows = reportTransactions.filter(function (transaction) {
    let transactionDate = String(transaction.date).substring(0, 10);

    return transactionDate >= from && transactionDate <= to;
  });

  // Calculate total income
  let income = 0;

  rows.forEach(function (transaction) {
    if (transaction.type === "income") {
      income += Number(transaction.amount || 0);
    }
  });

  // Calculate total expenses
  let expenses = 0;

  rows.forEach(function (transaction) {
    if (transaction.type === "expense") {
      expenses += Number(transaction.amount || 0);
    }
  });

  // Calculate net balance
  let net = income - expenses;

  // Display summary
  document.getElementById("reportIncome").textContent = money(income);
  document.getElementById("reportExpenses").textContent = money(expenses);
  document.getElementById("reportNet").textContent = money(net);

  // Store category-wise totals
  let totals = {};

  rows.forEach(function (transaction) {
    // Get category name
    let categoryName = "Uncategorized";

    if (transaction.Category && transaction.Category.name) {
      categoryName = transaction.Category.name;
    } else if (transaction.category && transaction.category.name) {
      categoryName = transaction.category.name;
    } else if (transaction.category_name) {
      categoryName = transaction.category_name;
    }

    // Create a separate key for each category and type
    let key = categoryName + "|" + transaction.type;

    // Add transaction amount to the total
    if (totals[key] === undefined) {
      totals[key] = 0;
    }

    totals[key] += Number(transaction.amount || 0);
  });

  // Get report table
  let tbody = document.getElementById("reportTable");

  // Get category totals as an array
  let entries = Object.entries(totals);

  // Check whether transactions are available
  if (entries.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="3" class="text-center text-secondary py-4">No transactions in this date range.</td></tr>';

    return;
  }

  // Clear existing table
  tbody.innerHTML = "";

  // Display category-wise report
  entries.forEach(function (entry) {
    let key = entry[0];
    let total = entry[1];

    let parts = key.split("|");

    let name = parts[0];
    let type = parts[1];

    // Choose badge color
    let badgeClass = "text-bg-warning";

    if (type === "income") {
      badgeClass = "text-bg-success";
    }

    tbody.innerHTML += `
            <tr>
                <td>${escapeHTML(name)}</td>

                <td>
                    <span class="badge ${badgeClass}">
                        ${escapeHTML(type)}
                    </span>
                </td>

                <td class="text-end">
                    ${money(total)}
                </td>
            </tr>
        `;
  });
}

// Run after the HTML page loads
document.addEventListener("DOMContentLoaded", async function () {
  let generateButton = document.getElementById("generateReportBtn");

  if (!generateButton) {
    return;
  }

  try {
    // Load transactions
    await loadReportTransactions();
  } catch (error) {
    showMessage(error.message, "danger");
  }

  // Generate report when button is clicked
  generateButton.addEventListener("click", function () {
    generateReport();
  });
});
