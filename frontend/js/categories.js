requireLogin();

let categoryCache = [];

let categoryModalElement = document.getElementById("categoryModal");
let categoryModal = null;

if (categoryModalElement) {
  categoryModal = bootstrap.Modal.getOrCreateInstance(categoryModalElement);
}

function getList(data, key) {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && Array.isArray(data[key])) {
    return data[key];
  }

  if (data && data.category) {
    return [data.category];
  }

  return [];
}

//load categories
async function loadCategories() {
  try {
    let data = await apiRequest("/categories");

    categoryCache = getList(data, "categories");

    renderCategories();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

// Prevent HTML injection
function escapeHTML(value) {
  let text = String(value ?? "");

  text = text.replace(/&/g, "&amp;");
  text = text.replace(/</g, "&lt;");
  text = text.replace(/>/g, "&gt;");
  text = text.replace(/"/g, "&quot;");
  text = text.replace(/'/g, "&#039;");

  return text;
}

//display categories
function renderCategories() {
  let tbody = document.getElementById("categoryTable");

  if (!tbody) {
    return;
  }

  let filterElement = document.getElementById("categoryTypeFilter");
  let filter = filterElement ? filterElement.value : "all";

  let rows = categoryCache;

  if (filter !== "all") {
    rows = categoryCache.filter(function (category) {
      return category.type === filter;
    });
  }

  if (rows.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="3" class="text-center text-secondary py-4">No categories found.</td></tr>';
    return;
  }

  tbody.innerHTML = "";

  rows.forEach(function (category) {
    let badgeClass =
      category.type === "income" ? "text-bg-success" : "text-bg-warning";

    tbody.innerHTML += `
      <tr>
        <td class="fw-semibold">${escapeHTML(category.name)}</td>

        <td>
          <span class="badge ${badgeClass}">
            ${escapeHTML(category.type)}
          </span>
        </td>

        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1"
            onclick="editCategory(${Number(category.id)})">
            Edit
          </button>

          <button class="btn btn-sm btn-outline-danger"
            onclick="removeCategory(${Number(category.id)})">
            Delete
          </button>
        </td>
      </tr>
    `;
  });
}

function resetCategoryForm() {
  document.getElementById("categoryForm").reset();

  document.getElementById("categoryId").value = "";

  document.getElementById("categoryModalTitle").textContent = "Add category";
}

// EDIT CATEGORY
function editCategory(id) {
  let category = categoryCache.find(function (item) {
    return Number(item.id) === Number(id);
  });

  if (!category) {
    showMessage("Category not found.", "warning");
    return;
  }

  document.getElementById("categoryId").value = category.id;
  document.getElementById("categoryName").value = category.name;
  document.getElementById("categoryType").value = category.type;

  document.getElementById("categoryModalTitle").textContent = "Edit category";

  categoryModal.show();
}

// DELETE CATEGORY
async function removeCategory(id) {
  let category = categoryCache.find(function (item) {
    return Number(item.id) === Number(id);
  });

  if (!category) {
    showMessage("Category not found.", "warning");
    return;
  }

  let answer = confirm(
    "Delete this category? The backend may reject deletion if it is already used.",
  );

  if (!answer) {
    return;
  }

  try {
    await apiRequest("/categories/" + id, {
      method: "DELETE",
    });

    showMessage("Category deleted successfully.");

    await loadCategories();
  } catch (error) {
    showMessage(error.message, "danger");
  }
}

// PAGE EVENTS
document.addEventListener("DOMContentLoaded", function () {
  let categoryTable = document.getElementById("categoryTable");

  if (!categoryTable) {
    return;
  }

  loadCategories();

  document
    .getElementById("categoryTypeFilter")
    .addEventListener("change", function () {
      renderCategories();
    });

  document
    .getElementById("addCategoryBtn")
    .addEventListener("click", function () {
      resetCategoryForm();
    });

  document
    .getElementById("categoryForm")
    .addEventListener("submit", async function (event) {
      event.preventDefault();

      let id = document.getElementById("categoryId").value;

      let body = {
        name: document.getElementById("categoryName").value.trim(),
        type: document.getElementById("categoryType").value,
      };

      try {
        if (id) {
          await apiRequest("/categories/" + id, {
            method: "PUT",
            body: JSON.stringify(body),
          });

          showMessage("Category updated.");
        } else {
          await apiRequest("/categories", {
            method: "POST",
            body: JSON.stringify(body),
          });

          showMessage("Category created.");
        }

        categoryModal.hide();

        resetCategoryForm();

        await loadCategories();
      } catch (error) {
        showMessage(error.message, "danger");
      }
    });
});
