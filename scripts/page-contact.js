const form = document.getElementById("contactForm");
const nameInput = document.getElementById("contactName");
const email = document.getElementById("contactEmail");
const humanCheck = document.getElementById("humanCheck");
const feedback = document.getElementById("contactFeedback");
const submitButton = form.querySelector('[type="submit"]');

function showError(input, message) {
  document.querySelector(`.form-error[data-for="${input.id}"]`).textContent = message;
}

function showFeedback(message, color) {
  feedback.textContent = message;
  feedback.style.color = color;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const nameError = nameInput.value.trim() ? "" : "Veuillez renseigner votre prénom ou pseudo.";
  let emailError = "";
  if (!email.value.trim()) emailError = "Veuillez renseigner une adresse e-mail.";
  else if (!email.checkValidity()) emailError = "Le format de l’adresse e-mail semble incorrect.";
  const humanError = humanCheck.checked ? "" : "Merci de confirmer que vous êtes un humain.";
  showError(nameInput, nameError);
  showError(email, emailError);
  showError(humanCheck, humanError);

  if (nameError || emailError || humanError) {
    showFeedback("Le formulaire contient des erreurs. Merci de corriger les champs indiqués.", "#ff4d4d");
    return;
  }

  submitButton.disabled = true;
  showFeedback("Envoi du message en cours…", "#cccccc");
  const formData = new FormData(form);
  formData.delete("humanCheck");
  const optionalNewsletter = document.getElementById("newsletterOptIn").checked;
  formData.set("subject", optionalNewsletter ? "KDojo : nouvel abonné" : "KDojo : message");

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" }
    });
    const result = await response.json();
    if (response.ok && result.success) {
      alert("Message envoyé.\nVous allez être redirigé vers la page d'accueil.");
      location.assign("/");
    } else {
      showFeedback("Une erreur est survenue lors de l’envoi. Merci de réessayer plus tard.", "#ff4d4d");
    }
  } catch {
    showFeedback("Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.", "#ff4d4d");
  } finally {
    submitButton.disabled = false;
  }
});

submitButton.disabled = false;
