const hero = document.querySelector(".hero");
const lab = document.querySelector(".lab");
const chapters = [...lab.querySelectorAll("[data-chapter]")];
const pickers = [...lab.querySelectorAll("[data-pick]")];
const scenes = pickers.map(button => document.getElementById(button.getAttribute("aria-controls")));
const desktop = matchMedia("(min-width: 901px)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const lead = lab.querySelector("[data-lead]");
const leadStatus = lab.querySelector("[data-lead-status]");
const flow = lab.querySelector("[data-run]");
const flowStatus = lab.querySelector("[data-flow-status]");
const flowSteps = [...lab.querySelectorAll(".flow-steps li")];
const filters = [...lab.querySelectorAll("[data-filter]")];
const records = [...lab.querySelectorAll("#app-items li")];
const incoming = lab.querySelector("[data-incoming]");
const appStatus = lab.querySelector("[data-app-status]");

let active = 0;
let scheduled = false;
let leadCreated = false;
let leadRegistered = false;
let filter = "todos";

function setScene(index) {
  active = index;
  scenes.forEach((scene, position) => {
    scene.hidden = position !== index;
    pickers[position].setAttribute("aria-pressed", String(position === index));
  });
}

function scrollScenesEnabled() {
  return desktop.matches && !reduced.matches;
}

function selectScene(index) {
  setScene(index);
  if (scrollScenesEnabled()) {
    chapters[index].scrollIntoView({ block: "center", behavior: "instant" });
  }
}

function updateScroll() {
  scheduled = false;
  if (!reduced.matches && desktop.matches) {
    const distance = Math.max(0, -hero.getBoundingClientRect().top);
    hero.style.setProperty("--hero-offset", Math.min(distance * .16, 90) + "px");
  } else {
    hero.style.removeProperty("--hero-offset");
  }

  if (!scrollScenesEnabled()) return;
  const center = innerHeight * .5;
  const chapter = chapters.find(item => item.getBoundingClientRect().bottom > center);
  const next = chapter ? Number(chapter.dataset.chapter) : chapters.length - 1;
  if (next !== active && !scenes[active].contains(document.activeElement)) setScene(next);
}

function queueScroll() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateScroll);
}

pickers.forEach((button, index) => {
  button.addEventListener("click", () => selectScene(index));
  button.addEventListener("keydown", event => {
    const destinations = {
      ArrowLeft: (index + pickers.length - 1) % pickers.length,
      ArrowRight: (index + 1) % pickers.length,
      Home: 0,
      End: pickers.length - 1
    };
    const target = destinations[event.key];
    if (target === undefined) return;
    event.preventDefault();
    pickers[target].focus({ preventScroll: true });
    selectScene(target);
  });
});

function renderRecords() {
  let visible = 0;
  records.forEach(record => {
    const available = record !== incoming || leadRegistered;
    record.hidden = !available || (filter !== "todos" && record.dataset.phase !== filter);
    if (!record.hidden) visible += 1;
  });
  filters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
  appStatus.textContent = visible === 1 ? "1 oportunidade de exemplo." : visible + " oportunidades de exemplo.";
}

lead.addEventListener("click", () => {
  leadCreated = true;
  lead.firstChild.textContent = "Pedido de exemplo criado ";
  leadStatus.textContent = "Pedido de exemplo criado. Siga para Automação para processá-lo.";
});

flow.addEventListener("click", async () => {
  flow.disabled = true;
  flowStatus.textContent = "Executando fluxo de exemplo…";
  flowSteps.forEach(step => {
    step.removeAttribute("data-done");
    step.querySelector(".flow-state").textContent = "Aguardando";
  });

  for (const step of flowSteps) {
    if (!reduced.matches) await new Promise(resolve => setTimeout(resolve, 240));
    step.dataset.done = "true";
    step.querySelector(".flow-state").textContent = "Concluído";
  }

  leadRegistered ||= leadCreated;
  renderRecords();
  flowStatus.textContent = leadRegistered
    ? "Oportunidade do laboratório registrada no painel."
    : "Fluxo concluído com os dados de exemplo.";
  flow.firstChild.textContent = "Executar novamente ";
  flow.disabled = false;
});

filters.forEach(button => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  renderRecords();
}));

lab.classList.add("lab-ready");
setScene(0);
renderRecords();
addEventListener("scroll", queueScroll, { passive: true });
addEventListener("resize", queueScroll);
reduced.addEventListener("change", queueScroll);
queueScroll();
