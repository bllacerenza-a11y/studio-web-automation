const seed = [
  { id:"jardim", name:"Casa Jardim", type:"Projeto residencial", status:"nova" },
  { id:"luz", name:"Apartamento Luz", type:"Reforma de interiores", status:"negociacao" },
  { id:"nascente", name:"Ateliê Nascente", type:"Ambiente comercial", status:"nova" },
  { id:"verde", name:"Estúdio Verde", type:"Consultoria de materiais", status:"ganha" }
];
const labels = { nova:"Nova", negociacao:"Em negociação", ganha:"Concluída" };
const storageKey = "studio-web-automation-atlas-opportunities-v1";
const records = document.querySelector("[data-records]");
const search = document.querySelector("[data-search]");
const filter = document.querySelector("[data-status]");
const count = document.querySelector("[data-result-count]");
const feedback = document.querySelector("[data-atlas-feedback]");
const dialog = document.querySelector(".atlas-dialog");
const resetDialog = document.querySelector("[data-reset-dialog]");
const form = document.querySelector("[data-record-form]");
const addButton = document.querySelector("[data-new]");
const nameField = form.elements.namedItem("nome");
const typeField = form.elements.namedItem("tipo");
const statusField = form.elements.namedItem("etapa");
let editing = null;
let opportunities = loadRecords();

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved) && saved.every(item => item && typeof item.id === "string" &&
      typeof item.name === "string" && typeof item.type === "string" && Object.hasOwn(labels,item.status))) return saved;
  } catch {
    // The workspace also runs in browsers that block local storage.
  }
  return seed.map(record => ({...record}));
}

function reportChange(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(opportunities));
    feedback.textContent = message;
  } catch {
    feedback.textContent = message + " Alterações disponíveis durante esta visita.";
  }
}

function normalize(text) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("pt-BR");
}

function recordRow(item) {
  const row = document.createElement("li");
  const info = document.createElement("div");
  const title = document.createElement("strong");
  const type = document.createElement("p");
  const badge = document.createElement("span");
  const edit = document.createElement("button");
  title.textContent = item.name;
  type.textContent = item.type;
  info.append(title,type);
  badge.className = "atlas-badge " + item.status;
  badge.textContent = labels[item.status];
  edit.type = "button";
  edit.className = "action secondary";
  edit.textContent = "Editar";
  edit.dataset.edit = item.id;
  edit.setAttribute("aria-label","Editar " + item.name);
  edit.addEventListener("click",() => openEditor(item));
  row.append(info,badge,edit);
  return row;
}

function render() {
  const term = normalize(search.value.trim());
  const visible = opportunities.filter(item => (filter.value === "todas" || filter.value === item.status) &&
    normalize(item.name + " " + item.type).includes(term));
  records.replaceChildren(...visible.map(recordRow));
  count.textContent = visible.length === 1 ? "1 oportunidade" : visible.length + " oportunidades";
  if (!visible.length) {
    const empty = document.createElement("li");
    empty.textContent = "Nenhuma oportunidade. Altere o filtro ou adicione um registro.";
    records.append(empty);
  }
  const metrics = {total:opportunities.length};
  for (const phase of ["negociacao","ganha"]) metrics[phase] = opportunities.filter(item => item.status === phase).length;
  Object.entries(metrics).forEach(([phase,total]) => document.querySelector('[data-metric="' + phase + '"]').textContent = total);
}

function openEditor(item) {
  form.reset();
  nameField.setCustomValidity("");
  editing = item ?? null;
  document.getElementById("atlas-dialog-title").textContent = editing ? "Editar oportunidade" : "Nova oportunidade";
  if (editing) {
    nameField.value = editing.name;
    typeField.value = editing.type;
    statusField.value = editing.status;
  }
  dialog.showModal();
}

addButton.addEventListener("click", () => openEditor());
document.querySelector("[data-close]").addEventListener("click", () => dialog.close());
search.addEventListener("input", render);
filter.addEventListener("change", render);
nameField.addEventListener("input", () => nameField.setCustomValidity(""));
form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameField.value.trim();
  if (!name) {
    nameField.setCustomValidity("Digite um nome para a oportunidade.");
    nameField.reportValidity();
    return;
  }
  const item = {
    id:editing?.id ?? crypto.randomUUID(),
    name, type:typeField.value, status:statusField.value
  };
  if (editing) opportunities = opportunities.map(record => record.id === item.id ? item : record);
  else {
    opportunities = [item,...opportunities];
    search.value = "";
    filter.value = "todas";
  }
  reportChange(editing ? "Oportunidade atualizada." : "Oportunidade criada.");
  dialog.close();
  render();
  const updated = [...records.querySelectorAll("[data-edit]")].find(button => button.dataset.edit === item.id);
  (updated ?? addButton).focus({preventScroll:true});
});
document.querySelector("[data-reset]").addEventListener("click", () => {
  resetDialog.returnValue = "";
  resetDialog.showModal();
});
resetDialog.addEventListener("close", () => {
  if (resetDialog.returnValue !== "restaurar") return;
  opportunities = seed.map(item => ({...item}));
  search.value = "";
  filter.value = "todas";
  reportChange("Oportunidades de exemplo restauradas.");
  render();
});
document.body.classList.add("enhanced");
render();
