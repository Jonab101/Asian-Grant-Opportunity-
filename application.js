
const form = document.getElementById("iawbegApplicationForm");
const submitButton = document.getElementById("submitApplication");
const message = document.getElementById("formMessage");

document.getElementById("currentYear").textContent =
  new Date().getFullYear();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.textContent = "";
  message.className = "";

  if (!form.reportValidity()) return;

  const formData = new FormData(form);

  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();

  const confirmEmail = String(formData.get("confirm_email") || "")
    .trim()
    .toLowerCase();

  if (email !== confirmEmail) {
    message.textContent =
      "Your email addresses do not match. Please check them.";
    message.className = "error";
    return;
  }

  const payload = {};

  for (const [key, value] of formData.entries()) {
    if (key === "confirm_email") continue;
    payload[key] = String(value).trim();
  }

  submitButton.disabled = true;
  submitButton.textContent = "Submitting application...";

  try {
    const response = await fetch("/api/submit-application", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "We could not submit your application."
      );
    }

    form.reset();

    message.textContent =
      "Your application has been received successfully. Your reference is " +
      result.reference +
      ". Please keep this reference for your records.";

    message.className = "success";

    window.scrollTo({
      top: message.getBoundingClientRect().top + window.scrollY - 120,
      behavior: "smooth"
    });

  } catch (error) {
    message.textContent =
      error.message || "Something went wrong. Please try again.";

    message.className = "error";

  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit Application <span>→</span>';
  }
});
