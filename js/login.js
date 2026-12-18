
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const button = document.getElementById("loginButton");
  const message = document.getElementById("loginMessage");

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    button.disabled = true;
    button.textContent = "Memproses...";
    message.textContent = "";

    const result = await apiRequest("login", {
      username,
      password
    });

    button.disabled = false;
    button.textContent = "Masuk";

    if (!result.success) {
      message.textContent = result.message || "Login gagal.";
      return;
    }

    if (!result.token) {
      message.textContent = "Token login tidak ditemukan.";
      return;
    }

    localStorage.setItem("token", result.token);

    if (result.role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "guru.html";
    }
  });
});
