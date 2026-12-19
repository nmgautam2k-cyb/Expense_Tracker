requireLogin();

document.addEventListener("DOMContentLoaded", async function () {
  let tbody = document.getElementById("recentTransactions");

  if (!tbody) {
    return;
  }

  try {
    let data = await apiRequest("/dashboard");

    let summary = data.summary || {};

    document.getElementById("totalIncome").textContent = money(
      summary.totalIncome,
    );

    document.getElementById("totalExpenses").textContent = money(
      summary.totalExpenses,
    );

    document.getElementById("balance").textContent = money(summary.balance);

    let rows = data.recentTransactions || [];

    if (rows.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="4" class="text-center text-secondary py-4">No transactions yet.</td></tr>';

      return;
    }

    tbody.innerHTML = "";

    rows.forEach(function (transaction) {
      // Get transaction description
      let description = transaction.description || "—";

      let categoryName = "—";

      if (transaction.Category && transaction.Category.name) {
        categoryName = transaction.Category.name;
      } else if (transaction.category && transaction.category.name) {
        categoryName = transaction.category.name;
      }

      // Choose text color based on transaction type
      let amountClass = "text-danger";
      let symbol = "-";

      if (transaction.type === "income") {
        amountClass = "text-success";
        symbol = "+";
      }

      let row = `
                <tr>
                    <td class="fw-semibold">${escapeHTML(description)}</td>

                    <td>${escapeHTML(categoryName)}</td>

                    <td>${transaction.date || ""}</td>

                    <td class="text-end ${amountClass}">
                        ${symbol}${money(transaction.amount)}
                    </td>
                </tr>
            `;

      tbody.innerHTML += row;
    });
  } catch (error) {
    // Display error message
    showMessage(error.message, "danger");
  }
});

// Make text safe before displaying it in HTML
function escapeHTML(value) {
  let text = String(value ?? "");

  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#039;");

  return text;
}
