// Backend API URL
const API_BASE_URL = "http://localhost:5000/api";

function getToken() {
  let token = localStorage.getItem("token");
  return token;
}

function getSavedUser() {
  let user = localStorage.getItem("user");

  if (user) {
    return JSON.parse(user);
  }

  return null;
}

async function apiRequest(endpoint, options = {}) {
  let token = getToken();


  let headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  let response = await fetch(API_BASE_URL + endpoint, {
    method: options.method || "GET",
    headers: headers,
    body: options.body,
  });


  let data = await response.json();


  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

function money(value) {
  let amount = Number(value);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

// 5. Display success or error message
function showMessage(message, type = "success") {
  let box = document.getElementById("pageMessage");

  if (!box) {
    box = document.createElement("div");

    box.id = "pageMessage";
    box.className = "alert";

    let main = document.querySelector("main");

    if (main) {
      main.prepend(box);
    }
  }

  if (!box) {
    return;
  }

  box.className = "alert alert-" + type;
  box.textContent = message;
  box.classList.remove("d-none");

  // Hide the message after 2 seconds
  setTimeout(function () {
    box.classList.add("d-none");
  }, 3000);
}

// 6. Check whether user is logged in
function requireLogin() {
  let token = getToken();

  if (!token) {
    window.location.href = "login.html";
    return false;
  }

  return true;
}

// 7. Logout user
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "login.html";
}

// 8. Run when page loads
document.addEventListener("DOMContentLoaded", function () {
  // Find logout button
  let logoutButton = document.getElementById("logoutBtn");

  if (logoutButton) {
    logoutButton.addEventListener("click", logout);
  }

  // Display logged-in user's name
  let user = getSavedUser();

  let nameTarget = document.getElementById("loggedInName");

  if (nameTarget && user) {
    nameTarget.textContent = user.name || user.email || "User";
  }
});
