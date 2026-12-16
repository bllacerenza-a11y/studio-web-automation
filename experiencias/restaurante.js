const form = document.querySelector("[data-booking]");
const date = form.elements.namedItem("dia");
const guests = form.elements.namedItem("pessoas");
const service = form.elements.namedItem("turno");
const options = form.querySelector("[data-times]");
const timeStatus = form.querySelector("[data-time-status]");
const submit = form.querySelector("[data-book-submit]");
const confirmation = document.querySelector("[data-book-confirmation]");
const summary = confirmation.querySelector("[data-book-summary]");
const menuButtons = [...document.querySelectorAll("[data-menu]")];
const menus = [...document.querySelectorAll("[data-menu-group]")];
const dates = new Intl.DateTimeFormat("pt-BR", { weekday:"long",day:"numeric",month:"long" });
const hourChoices = { almoco:["12:00","12:45","13:30","14:15"], jantar:["18:30","19:15","20:00","20:45","21:30"] };
let chosen = "";

for (let offset = 1; offset <= 7; offset += 1) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  date.add(new Option(dates.format(day),String(offset)));
}

function renderMenu(category) {
  menuButtons.forEach(button => button.setAttribute("aria-pressed",String(button.dataset.menu === category)));
  menus.forEach(group => group.hidden = group.dataset.menuGroup !== category);
}

function renderTimes() {
  chosen = "";
  submit.disabled = true;
  const group = Number(guests.value);
  const offset = Number(date.value);
  const hours = hourChoices[service.value];
  const available = group >= 7 && offset === 1 ? [] : hours.filter((hour,index) =>
    (index + offset) % 4 !== 0 && (group < 5 || index % 2 === 0));
  options.replaceChildren(...available.map(hour => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action secondary";
    button.textContent = hour;
    button.setAttribute("aria-pressed","false");
    button.addEventListener("click", () => {
      chosen = hour;
      for (const sibling of options.children) sibling.setAttribute("aria-pressed",String(sibling === button));
      submit.disabled = false;
      timeStatus.textContent = "Horário selecionado: " + chosen + ".";
    });
    return button;
  }));
  timeStatus.textContent = available.length
    ? available.length + " horário(s) para o grupo."
    : "Sem mesas para este grupo. Escolha outra data ou altere o número de pessoas.";
}

menuButtons.forEach(button => button.addEventListener("click", () => renderMenu(button.dataset.menu)));
[date,guests,service].forEach(control => control.addEventListener("change",renderTimes));
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!chosen || !confirmation.hidden) return;
  summary.textContent = date.selectedOptions[0].textContent + " · " + chosen + " · " + guests.selectedOptions[0].textContent + ".";
  form.hidden = true;
  confirmation.hidden = false;
  confirmation.focus();
});
confirmation.querySelector("[data-book-cancel]").addEventListener("click", () => {
  confirmation.hidden = true;
  form.hidden = false;
  renderTimes();
  timeStatus.textContent = "Reserva de teste cancelada. Escolha outro horário para reservar novamente.";
  date.focus();
});
renderMenu(menuButtons[0].dataset.menu);
renderTimes();
document.body.classList.add("enhanced");
