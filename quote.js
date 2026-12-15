const form = document.querySelector("#quote-form");
const directChat = document.querySelector("#direct-chat");
const fulfilment = document.querySelector("#fulfilment");
const postcodeField = document.querySelector("#postcode-field");
const postcode = document.querySelector("#postcode");
const languageButtons = document.querySelectorAll("[data-language]");
const translations = Array.from(document.querySelectorAll("[data-bm]"), (element) => ({
  element,
  english: element.textContent.trim(),
  malay: element.dataset.bm,
}));

const channels = new Map([["facebook", "Facebook"], ["tiktok", "TikTok"]]);
const source = new URLSearchParams(window.location.search).get("utm_source")?.toLowerCase();
const channel = channels.get(source);
const productName = "LONGi Hi-MO X10 650W";
let language = /^ms(?:-|$)/i.test(navigator.language) ? "ms" : "en";

function whatsappUrl(message) {
  const attribution = channel ? "\n" + (language === "ms" ? "Sumber" : "Source") + ": " + channel : "";
  return "https://wa.me/60162698278?text=" + encodeURIComponent(message + attribution);
}

function quoteGreeting() {
  return language === "ms"
    ? "Hai GM Power Solar, saya ingin mendapatkan sebut harga borong untuk panel " + productName + "."
    : "Hi GM Power Solar, I'd like a wholesale quote for " + productName + " panels.";
}

function setLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language;
  for (const { element, english, malay } of translations) {
    element.textContent = language === "ms" ? malay : english;
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }
  directChat.href = whatsappUrl(quoteGreeting());
}

function updateDelivery() {
  const delivery = fulfilment.value === "delivery";
  postcodeField.hidden = !delivery;
  postcode.disabled = !delivery;
  postcode.required = delivery;
}

for (const button of languageButtons) {
  button.addEventListener("click", () => setLanguage(button.dataset.language));
}

const companyField = form.elements.company;
companyField.addEventListener("input", () => companyField.setCustomValidity(""));
fulfilment.addEventListener("change", updateDelivery);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const company = String(fields.get("company")).trim().replace(/\s+/g, " ");
  const pallets = fields.get("pallets");
  const delivery = fields.get("fulfilment") === "delivery";

  if (!company) {
    companyField.setCustomValidity(language === "ms" ? "Masukkan nama syarikat." : "Enter your company name.");
    companyField.reportValidity();
    return;
  }

  const orderDetails = language === "ms"
    ? ["Syarikat: " + company, "Bilangan palet: " + pallets,
       delivery ? "Poskod penghantaran: " + fields.get("postcode") : "Ambil di Batu Caves"]
    : ["Company: " + company, "Pallets: " + pallets,
       delivery ? "Delivery postcode: " + fields.get("postcode") : "Batu Caves pickup"];

  window.location.assign(whatsappUrl([quoteGreeting(), "", ...orderDetails].join("\n")));
});

setLanguage(language);
updateDelivery();
form.classList.add("enhanced");
form.querySelector(".quote-submit").hidden = false;
