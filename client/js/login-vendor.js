// login-vendor.js

document.addEventListener("DOMContentLoaded", () => {
  if (isLoggedIn()) {
    window.location.href = "/index.html";
    return;
  }

  const form = document.getElementById("loginVendorForm");
  const submitBtn = document.getElementById("submitBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value,
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: payload,
        auth: false,
      });

      if (data.user.role !== "vendor") {
        showToast("This account is not a vendor account. Please use the correct login page.", "error");
        submitBtn.disabled = false;
        submitBtn.textContent = "Log In";
        return;
      }

      saveAuth(data.token, data.user);
      showToast(`Welcome back, ${data.user.name.split(" ")[0]}!`, "success");
      setTimeout(() => (window.location.href = "/pages/vendor-dashboard.html"), 600);
    } catch (error) {
      showToast(error.message, "error");
      submitBtn.disabled = false;
      submitBtn.textContent = "Log In";
    }
  });
});
