// AFRI EXCHANGE — prototype de démonstration uniquement.
// Taux volontairement fictifs : ne pas utiliser pour une transaction réelle.
const ratesToXof = { XOF: 1, EUR: 655.957, USD: 600, USDT: 600, USDC: 600 };
const amount = document.getElementById("amount");
const from = document.getElementById("from");
const to = document.getElementById("to");
const result = document.getElementById("result");
const rateLabel = document.getElementById("rate");
const formatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

function convert() {
  const value = Number(amount.value);
  if (!Number.isFinite(value) || value < 0) {
    result.textContent = "Montant invalide";
    rateLabel.textContent = "—";
    return;
  }
  const rate = ratesToXof[from.value] / ratesToXof[to.value];
  result.textContent = formatter.format(value * rate) + " " + to.value;
  rateLabel.textContent = "1 " + from.value + " = " + formatter.format(rate) + " " + to.value;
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

// En mode démo, les données ne quittent pas le navigateur.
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