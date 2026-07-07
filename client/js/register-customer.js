// register-customer.js

document.addEventListener("DOMContentLoaded", () => {
  if (isLoggedIn()) {
    window.location.href = "/index.html";
    return;
  }

  const form = document.getElementById("registerForm");
  const submitBtn = document.getElementById("submitBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value,
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating account...";

    try {
      const data = await apiRequest("/auth/register/customer", {
        method: "POST",
        body: payload,
        auth: false,
      });

      saveAuth(data.token, data.user);
      showToast("Account created successfully! Welcome to LocalMarket.", "success");
      setTimeout(() => (window.location.href = "/index.html"), 700);
    } catch (error) {
      showToast(error.message, "error");
      submitBtn.disabled = false;
      submitBtn.textContent = "Create Account";
    }
  });
});
