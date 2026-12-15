// Prévisualisation locale uniquement. Ces valeurs ne sont pas synchronisées avec le site public.
const defaults={EUR:655.957,USD:600,USDT:600,USDC:600};
const form=document.getElementById("rates-form");
const feedback=document.getElementById("feedback");
function load(){let saved={};try{saved=JSON.parse(localStorage.getItem("afriExchangeDemoRates")||"{}")}catch(e){};for(const key of Object.keys(defaults)){form.elements[key].value=saved[key]??defaults[key]}}
form.addEventListener("submit",e=>{e.preventDefault();const values={};for(const key of Object.keys(defaults)){const v=Number(form.elements[key].value);if(!Number.isFinite(v)||v<=0){feedback.textContent="Veuillez saisir des taux positifs.";return}values[key]=v}localStorage.setItem("afriExchangeDemoRates",JSON.stringify(values));feedback.textContent="Réglages enregistrés dans ce navigateur uniquement."});
document.getElementById("reset").addEventListener("click",()=>{localStorage.removeItem("afriExchangeDemoRates");load();feedback.textContent="Valeurs de démonstration réinitialisées."});
load();