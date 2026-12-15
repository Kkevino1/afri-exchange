// AFRI EXCHANGE — démonstration uniquement.
// Taux fictifs et codés en dur. Aucune transaction ni aucun paiement réel.
const ratesToXof = { XOF: 1, EUR: 655.957, USD: 600, USDT: 600, USDC: 600 };
const PURCHASE_MARKUP = 0.15;
const amount = document.getElementById("amount");
const from = document.getElementById("from");
const to = document.getElementById("to");
const result = document.getElementById("result");
const rateLabel = document.getElementById("rate");
const formatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

// Add a transparent breakdown without requiring an HTML edit.
const breakdown = document.createElement("div");
breakdown.className = "rate-info purchase-breakdown";
breakdown.innerHTML = '<span>Majoration commerciale incluse</span><b id="margin-rate">15 %</b>';
const grossLine = document.createElement("div");
grossLine.className = "rate-info";
grossLine.innerHTML = '<span>Conversion brute avant majoration</span><b id="gross-result">—</b>';
const rateInfo = document.querySelector(".rate-info");
rateInfo.insertAdjacentElement("afterend", breakdown);
breakdown.insertAdjacentElement("afterend", grossLine);
const grossResult = document.getElementById("gross-result");

function convert() {
  const value = Number(amount.value);
  if (!Number.isFinite(value) || value < 0) {
    result.textContent = "Montant invalide";
    grossResult.textContent = "—";
    rateLabel.textContent = "—";
    return;
  }
  const baseRate = ratesToXof[from.value] / ratesToXof[to.value];
  const grossConverted = value * baseRate;
  // Le montant payé comprend le prix de revient + 15 % de majoration.
  const netReceived = grossConverted / (1 + PURCHASE_MARKUP);
  result.textContent = formatter.format(netReceived) + " " + to.value;
  grossResult.textContent = formatter.format(grossConverted) + " " + to.value;
  rateLabel.textContent = "1 " + from.value + " = " + formatter.format(baseRate) + " " + to.value;
}
[amount, from, to].forEach((el) => el.addEventListener("input", convert));
document.getElementById("swap").addEventListener("click", () => {
  const oldFrom = from.value;
  from.value = to.value;
  to.value = oldFrom;
  convert();
});
convert();

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-header nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

document.getElementById("request-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const name = document.getElementById("name").value.trim();
  const kind = document.getElementById("kind").value;
  document.getElementById("feedback").textContent =
    "Merci " + name + " ! Ceci est une simulation : aucune demande n'a été envoyée.";
  form.reset();
  console.info("Démo AFRI EXCHANGE — type de demande sélectionné :", kind);
});