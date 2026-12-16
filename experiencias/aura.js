const rooms = [
  {
    title:"Sala Aura", kind:"Interiores residenciais", image:"aura.webp",
    alt:"Sala com arco em travertino e sofá em veludo escuro",
    copy:"Luz baixa, travertino e veludo em uma sala que convida a desacelerar."
  },
  {
    title:"Apartamento Luz", kind:"Renovação de apartamento", image:"aura-luz.webp",
    alt:"Apartamento claro com poltrona em couro e janela com vegetação ao fundo",
    copy:"Madeira, pedra clara e um canto de leitura voltado para a janela."
  },
  {
    title:"Casa Jardim", kind:"Casa de fim de semana", image:"aura-jardim.webp",
    alt:"Sala em concreto e madeira voltada para um jardim tropical",
    copy:"A sala se abre para o jardim, com materiais que conectam dentro e fora."
  }
];

const roomImage = document.querySelector("[data-room-image]");
const roomTitle = document.querySelector("[data-room-title]");
const roomKind = document.querySelector("[data-room-kind]");
const roomCopy = document.querySelector("[data-room-copy]");
const roomButtons = [...document.querySelectorAll("[data-room]")];

roomButtons.forEach((button, index) => button.addEventListener("click", () => {
  const room = rooms[index];
  roomButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  roomImage.src = "../assets/" + room.image;
  roomImage.alt = room.alt;
  roomTitle.textContent = room.title;
  roomKind.textContent = room.kind;
  roomCopy.textContent = room.copy;
}));

roomImage.addEventListener("load", () => {
  roomImage.removeAttribute("data-animate");
  requestAnimationFrame(() => requestAnimationFrame(() => roomImage.setAttribute("data-animate", "")));
});

const brief = document.querySelector("[data-brief]");
const stages = [...brief.querySelectorAll("[data-brief-stage]")];
const result = brief.querySelector("[data-brief-result]");
const summary = brief.querySelector("[data-brief-summary]");

function setStage(index) {
  stages.forEach((stage, position) => {
    stage.hidden = position !== index;
    stage.disabled = position !== index;
  });
  result.hidden = index !== stages.length;
  if (result.hidden) stages[index].querySelector("select").focus();
  else result.focus();
}

brief.querySelector("[data-brief-next]").addEventListener("click", () => {
  if (brief.reportValidity()) setStage(1);
});
brief.querySelector("[data-brief-back]").addEventListener("click", () => setStage(0));
brief.querySelector("[data-brief-edit]").addEventListener("click", () => setStage(0));
brief.addEventListener("submit", event => {
  event.preventDefault();
  const fields = [["Tipo","tipo"],["Área","area"],["Prioridade","prioridade"],["Prazo","prazo"]];
  const pairs = fields.flatMap(([label, name]) => {
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = brief.elements.namedItem(name).value;
    return [term, detail];
  });
  summary.replaceChildren(...pairs);
  setStage(stages.length);
});
document.body.classList.add("enhanced");
