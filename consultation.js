const form = document.querySelector("#consultation-form form");
const button = form.querySelector("button");
const feedback = form.nextElementSibling;
const fields = [...form.querySelectorAll("[required]")];
const messages = {
  name: "Enter your full name.",
  email: "Enter a valid email address.",
  service: "Select a service.",
};

function validate(field) {
  const valid = field.validity.valid;
  document.getElementById(field.id + "-error").textContent = valid ? "" : messages[field.id];
  if (valid) field.removeAttribute("aria-invalid");
  else field.setAttribute("aria-invalid", "true");
  return valid;
}

for (const field of fields) {
  field.addEventListener("input", () => {
    if (field.hasAttribute("aria-invalid")) validate(field);
  });
}

form.noValidate = true;
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled || form.hidden) return;
  const invalid = fields.filter(field => !validate(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  if (!form.getAttribute("action")) {
    feedback.textContent = "Your enquiry was not sent. Please book directly below.";
    return;
  }

  button.disabled = true;
  button.textContent = "Sending…";
  feedback.textContent = "";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      mode: "same-origin",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok || (await response.json()).success !== true) throw new Error();
    form.reset();
    form.hidden = true;
    feedback.textContent = "Thank you for getting in touch. Our team will be in touch shortly to discuss your enquiry.";
  } catch {
    feedback.textContent = "We couldn’t confirm your enquiry. Please try again or book directly below.";
    button.disabled = false;
    button.textContent = "Submit Enquiry";
  }
});
if (form.getAttribute("action")) feedback.textContent = "";
button.disabled = false;
