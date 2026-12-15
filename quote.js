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
  const contact = String(fields.get("contact") || "").trim();
  const mobile = String(fields.get("mobile") || "").trim();
  const address = String(fields.get("address") || "").trim();
  if (!contact) { companyField.setCustomValidity(language === "ms" ? "Masukkan nama orang untuk dihubungi." : "Enter the contact person name."); companyField.reportValidity(); return; }
  if (!/^[+0-9][0-9\s-]{6,19}$/.test(mobile)) { companyField.setCustomValidity(language === "ms" ? "Masukkan nombor telefon yang sah." : "Enter a valid mobile number."); companyField.reportValidity(); return; }
  if (delivery && !address) { companyField.setCustomValidity(language === "ms" ? "Masukkan alamat penghantaran." : "Enter the delivery address."); companyField.reportValidity(); return; }

  if (!company) {
    companyField.setCustomValidity(language === "ms" ? "Masukkan nama syarikat." : "Enter your company name.");
    companyField.reportValidity();
    return;
  }

  const orderDetails = language === "ms"
    ? ["Syarikat: " + company, "Orang untuk dihubungi: " + contact, "Telefon: " + mobile, "Bilangan palet: " + pallets,
       delivery ? "Alamat: " + address + " (Poskod: " + fields.get("postcode") + ")" : "Ambil di Batu Caves"]
    : ["Company: " + company, "Contact person: " + contact, "Mobile: " + mobile, "Pallets: " + pallets,
       delivery ? "Delivery address: " + address + " (Postcode: " + fields.get("postcode") + ")" : "Batu Caves pickup"];

  window.location.assign(whatsappUrl([quoteGreeting(), "", ...orderDetails].join("\n")));
});

setLanguage(language);
updateDelivery();
form.classList.add("enhanced");
form.addEventListener("input", () => companyField.setCustomValidity(""));
form.querySelector(".quote-submit").hidden = false;
