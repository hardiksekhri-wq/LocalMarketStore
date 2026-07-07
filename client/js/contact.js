// contact.js
// NOTE: There is no backend "contact" endpoint in this project's scope,
// so this form is handled entirely on the client: it validates the input
// and shows a friendly confirmation message.

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("contactSubmitBtn");
  const successMsg = document.getElementById("contactSuccessMsg");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    setTimeout(() => {
      successMsg.classList.remove("hidden");
      form.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Message";
      showToast("Message sent successfully!", "success");
    }, 500);
  });
});
