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


const workItems = [
  {
    description: "Uma presença digital para transformar interesse em pedidos de orçamento, com direção de arte e uma jornada pensada para celular.",
    deliverables: ["Direção de arte e interface responsiva", "Páginas de apresentação com CTA comercial", "Captação integrada ao atendimento"],
    scope: "Sites e experiências"
  },
  {
    description: "Um fluxo para receber pedidos, organizar os dados e encaminhar oportunidades às ferramentas que a equipe já usa.",
    deliverables: ["Mapeamento de gatilhos e tarefas repetitivas", "Integrações com n8n, formulários e CRM", "Registro e acompanhamento dos eventos"],
    scope: "Automações e integrações"
  },
  {
    description: "Uma aplicação sob medida para reunir oportunidades, filtrar atendimentos e dar visibilidade ao trabalho da equipe.",
    deliverables: ["Painéis e fluxos internos de trabalho", "Estados, filtros e visualização de registros", "Estrutura para portais, MVPs e produtos SaaS"],
    scope: "Aplicações web"
  },
  {
    description: "Uma loja de design com catálogo por categoria, carrinho editável e checkout de teste.",
    deliverables: ["Catálogo responsivo com filtros","Carrinho com quantidades e entrega","Revisão e conclusão do pedido"],
    scope: "Sites e experiências"
  },
  {
    description: "Um bistrô com cardápio por categoria e reserva de mesa por data, turno e número de pessoas.",
    deliverables: ["Cardápio digital por categoria","Horários de acordo com a seleção","Confirmação e cancelamento da reserva"],
    scope: "Sites e experiências"
  },
  {
    description: "Uma imobiliária com filtros combináveis, ordenação por preço e ficha de detalhes.",
    deliverables: ["Busca por bairro, tipo, quartos e preço","Grade com ordenação e estado sem resultados","Ficha com foto e atributos"],
    scope: "Sites e experiências"
  }
];

const portfolioToolbar = document.querySelector("[data-portfolio-toolbar]");
const portfolioCount = portfolioToolbar.querySelector("[data-portfolio-count]");
const portfolioFilters = [...portfolioToolbar.querySelectorAll("[data-portfolio-filter]")];
const portfolioCards = [...document.querySelectorAll("#portfolio-grid [data-solution]")];
const portfolioFilterKey = "studio-portfolio-solution-filter";

function updatePortfolio(button) {
  const filter = button.dataset.portfolioFilter;
  portfolioFilters.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
  let visible = 0;
  portfolioCards.forEach(card => {
    card.hidden = filter !== "todos" && card.dataset.solution !== filter;
    if (!card.hidden) visible += 1;
  });
  portfolioCount.textContent = visible === 1 ? "1 experiência" : visible + " experiências";
}

let previousPortfolioFilter;
try {
  previousPortfolioFilter = sessionStorage.getItem(portfolioFilterKey);
} catch {
  // Filters remain usable when storage is blocked.
}
updatePortfolio(portfolioFilters.find(button => button.dataset.portfolioFilter === previousPortfolioFilter) ?? portfolioFilters[0]);
portfolioToolbar.hidden = false;

portfolioFilters.forEach(button => button.addEventListener("click", () => {
  updatePortfolio(button);
  try {
    sessionStorage.setItem(portfolioFilterKey, button.dataset.portfolioFilter);
  } catch {
    // The current selection remains available on the page.
  }
}));

const workDialog = document.querySelector(".work-dialog");
const workLinks = [...document.querySelectorAll("[data-work]")];
const workDetails = [...document.querySelectorAll("[data-work-details]")];
const workDemo = workDialog.querySelector("[data-work-demo]");
const workContact = workDialog.querySelector("[data-work-contact]");
const scopeButtons = [...document.querySelectorAll("[data-scope]")];
const whatsapp = document.querySelector("[data-contact-whatsapp]");
const email = document.querySelector("[data-contact-email]");
const whatsappUrl = whatsapp.href;
const emailUrl = email.href;
let currentWork = 0;
let chosenScope = "";

function setScope(scope) {
  chosenScope = scope;
  scopeButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.scope === scope)));
  const subject = scope ? "Orçamento | " + scope : "Orçamento | Studio Web Automation";
  const intro = scope
    ? "Olá, Studio Web Automation! Gostaria de conversar sobre um projeto de " + scope.toLocaleLowerCase("pt-BR") + "."
    : "Olá, Studio Web Automation! Gostaria de conversar sobre um projeto.";
  whatsapp.href = whatsappUrl + "?text=" + encodeURIComponent(intro);
  email.href = emailUrl + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(intro);
}

scopeButtons.forEach(button => button.addEventListener("click", () => {
  setScope(chosenScope === button.dataset.scope ? "" : button.dataset.scope);
}));

if (typeof workDialog.showModal === "function") {
  document.body.classList.add("with-details");
  workDetails.forEach((button, index) => button.addEventListener("click", () => {
    const link = workLinks[index];
    workDemo.href = link.href;
    currentWork = index;
    const work = workItems[index];
    const image = workDialog.querySelector(".work-detail-image");
    image.src = link.querySelector("img").src;
    workDialog.querySelector("[data-work-category]").textContent = link.querySelector(".eyebrow").textContent;
    workDialog.querySelector("h2").textContent = link.querySelector("h3").textContent;
    workDialog.querySelector("[data-work-description]").textContent = work.description;
    workDialog.querySelector("[data-work-deliverables]").replaceChildren(...work.deliverables.map(text => {
      const item = document.createElement("li");
      item.textContent = text;
      return item;
    }));
    workDialog.showModal();
  }));

  workContact.addEventListener("click", () => {
    workDialog.close();
    setScope(workItems[currentWork].scope);
    whatsapp.focus({ preventScroll: true });
  });
}
setScope("");
