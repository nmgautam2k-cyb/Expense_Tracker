document.addEventListener("DOMContentLoaded", function () {
  let loginForm = document.getElementById("loginForm");
  let registerForm = document.getElementById("registerForm");
  let messageBox = document.getElementById("authMessage");

  function showAuthMessage(message, type) {
    if (!messageBox) return;

    messageBox.className = "alert alert-" + type;
    messageBox.textContent = message;
    messageBox.classList.remove("d-none");
  }

  if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      let email = document.getElementById("email").value.trim();
      let password = document.getElementById("password").value;

      try {
        let response = await fetch("http://localhost:5000/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            password: password,
          }),
        });

        let result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Login failed");
        }

        if (!result.token) {
          throw new Error("Token not received from backend");
        }

        localStorage.setItem("token", result.token);

        if (result.user) {
          localStorage.setItem("user", JSON.stringify(result.user));
        }

        window.location.href = "dashboard.html";
      } catch (error) {
        showAuthMessage(error.message, "danger");
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      let name = document.getElementById("name").value.trim();
      let email = document.getElementById("email").value.trim();
      let password = document.getElementById("password").value;

      try {
        let response = await fetch("http://localhost:5000/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name,
            email: email,
            password: password,
          }),
        });

        let result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Registration failed");
        }

        showAuthMessage(
          result.message || "Registration successful. Please log in.",
          "success",
        );

        registerForm.reset();

        setTimeout(function () {
          window.location.href = "login.html";
        }, 1200);
      } catch (error) {
        showAuthMessage(error.message, "danger");
      }
    });
  }
});
