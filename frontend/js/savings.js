// Check whether the user is logged in
requireLogin();

// Store savings goal details
let savingsCache = [];

// Get Bootstrap modals
let savingsModal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById("savingsModal"),
);

let contributionModal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById("contributionModal"),
);

// Get savings goals from API response
function savingsList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && Array.isArray(data.goals)) {
    return data.goals;
  }

  if (data && Array.isArray(data.savingsGoals)) {
    return data.savingsGoals;
  }

  if (data && data.goal) {
    return [data.goal];
  }

  return [];
}

// Make text safe before displaying it in HTML
function cleanText(value) {
  let text = String(value ?? "");

  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#039;");

  return text;
}

// Load savings goals from backend
async function loadSavings() {
  try {
    let data = await apiRequest("/savings");

    savingsCache = savingsList(data);

    renderSavings();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

// Display savings goals
function renderSavings() {
  let container = document.getElementById("savingsGoalList");

  // Check whether any savings goals exist
  if (savingsCache.length === 0) {
    container.innerHTML = `
            <div class="col-12">
                <div class="panel-card text-center text-secondary py-5">
                    No savings goals yet. Create your first goal.
                </div>
            </div>
        `;

    return;
  }

  // Clear existing content
  container.innerHTML = "";

  // Display each savings goal
  savingsCache.forEach(function (goal) {
    let target = Number(goal.target_amount || 0);
    let saved = Number(goal.saved_amount || 0);

    // Calculate progress percentage
    let progress = 0;

    if (target > 0) {
      progress = (saved / target) * 100;
    }

    // Use backend progress if available
    if (goal.progress !== undefined && goal.progress !== null) {
      progress = Number(goal.progress);
    }

    // Keep progress between 0 and 100
    if (progress < 0) {
      progress = 0;
    }

    if (progress > 100) {
      progress = 100;
    }

    // Calculate remaining amount
    let remaining = target - saved;

    if (remaining < 0) {
      remaining = 0;
    }

    if (goal.remaining !== undefined && goal.remaining !== null) {
      remaining = Number(goal.remaining);
    }

    // Set goal status badge
    let badgeClass = "text-bg-primary";

    if (goal.status === "completed") {
      badgeClass = "text-bg-success";
    }

    // Display deadline
    let deadlineText = "No target date";

    if (goal.deadline) {
      deadlineText = "Target date: " + cleanText(goal.deadline);
    }

    // Disable Add Money button for completed goals
    let buttonStatus = "";

    if (goal.status === "completed") {
      buttonStatus = "disabled";
    }

    let card = `
            <div class="col-md-6 col-xl-4">
                <div class="panel-card h-100">

                    <div class="d-flex justify-content-between align-items-start gap-2">
                        <h5 class="mb-1">${cleanText(goal.title)}</h5>

                        <span class="badge ${badgeClass}">
                            ${cleanText(goal.status || "active")}
                        </span>
                    </div>

                    <p class="small text-secondary mb-3">
                        ${deadlineText}
                    </p>

                    <div class="d-flex justify-content-between small mb-1">
                        <span>Saved ${money(saved)}</span>
                        <span>Target ${money(target)}</span>
                    </div>

                    <div class="progress mb-2"
                        role="progressbar"
                        aria-valuenow="${progress}"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        style="height:9px">

                        <div class="progress-bar"
                            style="width:${progress}%">
                        </div>
                    </div>

                    <p class="small text-secondary mb-3">
                        ${progress.toFixed(1)}% complete ·
                        ${money(remaining)} remaining
                    </p>

                    <div class="d-flex flex-wrap gap-2">

                        <button class="btn btn-sm btn-primary"
                            onclick="openContribution(${Number(goal.id)})"
                            ${buttonStatus}>
                            Add money
                        </button>

                        <button class="btn btn-sm btn-outline-primary"
                            onclick="editSavingsGoal(${Number(goal.id)})">
                            Edit
                        </button>

                        <button class="btn btn-sm btn-outline-danger"
                            onclick="deleteSavingsGoal(${Number(goal.id)})">
                            Delete
                        </button>

                    </div>

                </div>
            </div>
        `;

    container.innerHTML += card;
  });
}

// Reset the savings goal form
function resetSavingsForm() {
  document.getElementById("savingsForm").reset();

  document.getElementById("savingsGoalId").value = "";

  document.getElementById("savingsModalTitle").textContent =
    "Create savings goal";
}

// Edit an existing savings goal
function editSavingsGoal(id) {
  let goal = savingsCache.find(function (item) {
    return Number(item.id) === Number(id);
  });

  if (!goal) {
    return;
  }

  // Fill form with existing goal details
  document.getElementById("savingsGoalId").value = goal.id;
  document.getElementById("goalTitle").value = goal.title;
  document.getElementById("targetAmount").value = goal.target_amount;
  document.getElementById("goalDeadline").value = goal.deadline || "";

  document.getElementById("savingsModalTitle").textContent =
    "Edit savings goal";

  savingsModal.show();
}

// Open the Add Contribution modal
function openContribution(id) {
  document.getElementById("contributionForm").reset();

  document.getElementById("contributionGoalId").value = id;

  contributionModal.show();
}

// Delete a savings goal
async function deleteSavingsGoal(id) {
  let answer = confirm("Delete this savings goal?");

  if (!answer) {
    return;
  }

  try {
    await apiRequest("/savings/" + id, {
      method: "DELETE",
    });

    showMessage("Savings goal deleted.");

    await loadSavings();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

// Run after the HTML page loads
document.addEventListener("DOMContentLoaded", function () {
  let savingsListElement = document.getElementById("savingsGoalList");

  if (!savingsListElement) {
    return;
  }

  // Load savings goals
  loadSavings();

  // Add savings goal button
  let addButton = document.querySelector('[data-bs-target="#savingsModal"]');

  if (addButton) {
    addButton.addEventListener("click", function () {
      resetSavingsForm();
    });
  }

  // Submit savings goal form
  document
    .getElementById("savingsForm")
    .addEventListener("submit", async function (event) {
      event.preventDefault();

      let id = document.getElementById("savingsGoalId").value;

      // Collect form values
      let body = {
        title: document.getElementById("goalTitle").value.trim(),
        target_amount: Number(document.getElementById("targetAmount").value),
        deadline: document.getElementById("goalDeadline").value || null,
      };

      try {
        if (id) {
          // Update existing goal
          await apiRequest("/savings/" + id, {
            method: "PUT",
            body: JSON.stringify(body),
          });

          showMessage("Goal updated.");
        } else {
          // Create new goal
          await apiRequest("/savings", {
            method: "POST",
            body: JSON.stringify(body),
          });

          showMessage("Goal created.");
        }

        savingsModal.hide();

        resetSavingsForm();

        await loadSavings();
      } catch (error) {
        showMessage(error.message, "danger");
      }
    });

  // Submit contribution form
  document
    .getElementById("contributionForm")
    .addEventListener("submit", async function (event) {
      event.preventDefault();

      let id = document.getElementById("contributionGoalId").value;

      let amount = Number(document.getElementById("contributionAmount").value);

      try {
        // Send contribution to backend
        await apiRequest("/savings/" + id + "/contribute", {
          method: "POST",
          body: JSON.stringify({
            amount: amount,
          }),
        });

        contributionModal.hide();

        showMessage("Contribution added successfully.");

        await loadSavings();
      } catch (error) {
        showMessage(error.message, "danger");
      }
    });
});
