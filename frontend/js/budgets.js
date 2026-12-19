// Check whether the user is logged in
requireLogin();

// Store budget and category details
let budgetsCache = [];
let budgetCategories = [];

// Get the Bootstrap budget modal
const budgetModal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById("budgetModal"),
);

// Month names
const monthNames = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// Get list of records from the API response
function listFrom(data, key) {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && Array.isArray(data[key])) {
    return data[key];
  }

  if (data && data.budget) {
    return [data.budget];
  }

  return [];
}

// Make text safe before displaying it in HTML
function htmlSafe(value) {
  let text = String(value ?? "");

  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#039;");

  return text;
}

// Load expense categories for the budget form
async function loadBudgetCategories() {
  let data = await apiRequest("/categories");

  budgetCategories = listFrom(data, "categories");

  // Budgets can only use expense categories
  budgetCategories = budgetCategories.filter(function (category) {
    return category.type === "expense";
  });

  let categorySelect = document.getElementById("budgetCategory");

  categorySelect.innerHTML = '<option value="">Select category</option>';

  budgetCategories.forEach(function (category) {
    categorySelect.innerHTML += `<option value="${category.id}">${htmlSafe(category.name)}</option>`;
  });
}

// Get all budgets from the backend
async function loadBudgets() {
  try {
    let data = await apiRequest("/budgets");

    budgetsCache = listFrom(data, "budgets");

    renderBudgets();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

// Display budgets in the table
function renderBudgets() {
  let filter = document.getElementById("budgetMonthFilter").value;

  let rows = budgetsCache;

  if (filter) {
    rows = budgetsCache.filter(function (budget) {
      let month = String(budget.month).padStart(2, "0");
      let budgetMonth = budget.year + "-" + month;
      return budgetMonth === filter;
    });
  }

  let tbody = document.getElementById("budgetTable");


  let planned = 0;
  let spent = 0;
  let remaining = 0;

  rows.forEach(function (budget) {
    planned += Number(budget.amount || 0);
    spent += Number(budget.spent || 0);

    if (budget.remaining !== undefined && budget.remaining !== null) {
      remaining += Number(budget.remaining);
    } else {
      remaining += Number(budget.amount || 0) - Number(budget.spent || 0);
    }
  });

  // Display totals
  document.getElementById("totalPlanned").textContent = money(planned);
  document.getElementById("totalSpent").textContent = money(spent);
  document.getElementById("totalRemaining").textContent = money(remaining);

  // Check whether budgets are available
  if (rows.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center text-secondary py-4">No budgets found.</td></tr>';
    return;
  }

  // Display each budget
  tbody.innerHTML = "";

  rows.forEach(function (budget) {
    let categoryName = "Category";

    if (budget.Category && budget.Category.name) {
      categoryName = budget.Category.name;
    } else if (budget.category && budget.category.name) {
      categoryName = budget.category.name;
    } else if (budget.category_name) {
      categoryName = budget.category_name;
    }

    let monthName = monthNames[Number(budget.month)] || budget.month;

    let remainingAmount;

    if (budget.remaining !== undefined && budget.remaining !== null) {
      remainingAmount = budget.remaining;
    } else {
      remainingAmount = Number(budget.amount) - Number(budget.spent || 0);
    }

    tbody.innerHTML += `
            <tr>
                <td class="fw-semibold">${htmlSafe(categoryName)}</td>
                <td>${monthName} ${htmlSafe(budget.year)}</td>
                <td>${money(budget.amount)}</td>
                <td>${money(budget.spent)}</td>
                <td>${money(remainingAmount)}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1"
                        onclick="editBudget(${Number(budget.id)})">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-outline-danger"
                        onclick="deleteBudget(${Number(budget.id)})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
  });
}

function resetBudgetForm() {
  document.getElementById("budgetForm").reset();

  document.getElementById("budgetId").value = "";

  document.getElementById("budgetModalTitle").textContent = "Add budget";

  let now = new Date();

  document.getElementById("budgetMonth").value = now.getMonth() + 1;
  document.getElementById("budgetYear").value = now.getFullYear();
}

// Fill the form with existing budget details
function editBudget(id) {
  let budget = budgetsCache.find(function (item) {
    return Number(item.id) === Number(id);
  });

  if (!budget) {
    return;
  }

  document.getElementById("budgetId").value = budget.id;
  document.getElementById("budgetCategory").value = budget.category_id;
  document.getElementById("budgetAmount").value = budget.amount;
  document.getElementById("budgetMonth").value = budget.month;
  document.getElementById("budgetYear").value = budget.year;

  document.getElementById("budgetModalTitle").textContent = "Edit budget";

  budgetModal.show();
}

async function deleteBudget(id) {
  let answer = confirm("Delete this budget?");

  if (!answer) {
    return;
  }

  try {
    await apiRequest("/budgets/" + id, {
      method: "DELETE",
    });

    showMessage("Budget deleted.");

    await loadBudgets();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  let budgetTable = document.getElementById("budgetTable");

  if (!budgetTable) {
    return;
  }

  try {
    await loadBudgetCategories();
    await loadBudgets();
  } catch (error) {
    showMessage(error.message, "danger");
  }

  document
    .getElementById("budgetMonthFilter")
    .addEventListener("change", function () {
      renderBudgets();
    });


  let addButton = document.querySelector('[data-bs-target="#budgetModal"]');

  if (addButton) {
    addButton.addEventListener("click", function () {
      resetBudgetForm();
    });
  }

  // Submit the budget form
  document
    .getElementById("budgetForm")
    .addEventListener("submit", async function (event) {
      event.preventDefault();

      let id = document.getElementById("budgetId").value;

      // Collect form values
      let body = {
        category_id: Number(document.getElementById("budgetCategory").value),
        amount: Number(document.getElementById("budgetAmount").value),
        month: Number(document.getElementById("budgetMonth").value),
        year: Number(document.getElementById("budgetYear").value),
      };

      try {
        if (id) {
          // Update existing budget
          await apiRequest("/budgets/" + id, {
            method: "PUT",
            body: JSON.stringify(body),
          });

          showMessage("Budget updated.");
        } else {
          // Create new budget
          await apiRequest("/budgets", {
            method: "POST",
            body: JSON.stringify(body),
          });

          showMessage("Budget created.");
        }

        budgetModal.hide();

        resetBudgetForm();

        await loadBudgets();
      } catch (error) {
        showMessage(error.message, "danger");
      }
    });
});
