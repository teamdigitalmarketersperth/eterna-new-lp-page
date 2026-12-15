const form = document.querySelector("#consultation-form form");
const button = form.querySelector("button");
const feedback = form.nextElementSibling;
const fields = [...form.querySelectorAll("[required]")];
const submitLabel = button.textContent;
const messages = {
  firstName: "Enter your first name.",
  lastName: "Enter your last name.",
  phone: "Enter a valid phone number, including the area or country code.",
  email: "Enter a valid email address.",
};

function validPhone(value) {
  if (!/^\+?[\d ().-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  if (value.startsWith("+61")) return /^610?[234578]\d{8}$/.test(digits);
  if (value.startsWith("+")) return /^[1-9]\d{6,14}$/.test(digits);
  return /^0[234578]\d{8}$/.test(digits) || /^[1-9]\d{6,14}$/.test(digits);
}

function validate(field) {
  const value = field.value.trim();
  let valid = field.validity.valid && value.length > 0;
  if (field.type === "tel") valid = valid && validPhone(value);
  if (field.type === "email") valid = valid && /@[^@]+\.[^.]+$/.test(value);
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

  const data = new FormData(form);
  for (const field of fields) data.set(field.name, field.value.trim());
  for (const box of form.querySelectorAll('[type="checkbox"]')) {
    data.set(box.name, String(box.checked));
  }
  button.disabled = true;
  button.textContent = "Sending…";
  feedback.textContent = "";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: data,
      mode: "same-origin",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok || (await response.json()).success !== true) throw new Error();
    form.reset();
    form.hidden = true;
    feedback.textContent = "Thank you for your enquiry. Our team will be in touch shortly to arrange your complimentary consultation.";
    feedback.tabIndex = -1;
    feedback.focus();
  } catch {
    feedback.textContent = "We couldn’t confirm your enquiry. Please try again or book directly below.";
    button.disabled = false;
    button.textContent = submitLabel;
  }
});
if (form.getAttribute("action")) feedback.textContent = "";
button.disabled = false;
