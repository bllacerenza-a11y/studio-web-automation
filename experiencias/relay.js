const flows = {
  lead: {
    name:"Captação de contatos", final:"Oportunidade criada no CRM.",
    steps:[["Receber contato","Formulário comercial"],["Validar e normalizar","Campos e origem da oportunidade"],["Registrar no CRM","Criação do registro comercial"]]
  },
  agenda: {
    name:"Confirmação de agenda", final:"Reserva confirmada no calendário.",
    steps:[["Receber reserva","Solicitação feita pelo cliente"],["Verificar disponibilidade","Horário e duração do atendimento"],["Confirmar no calendário","Reserva e confirmação de exemplo"]]
  },
  pagamento: {
    name:"Pedido pago", final:"Pedido liberado para a operação.",
    steps:[["Receber pagamento","Evento de pagamento aprovado"],["Conferir pedido","Valor, referência e identificação do pedido"],["Liberar separação","Atualização da fila de pedidos"]]
  }
};
const states = { idle:"Aguardando", running:"Executando", done:"Concluído", error:"Falha", skipped:"Não executado" };
const selectors = [...document.querySelectorAll("[data-flow]")];
const nodes = [...document.querySelectorAll(".relay-steps li")];
const flowTitle = document.querySelector("[data-flow-title]");
const runStatus = document.querySelector("[data-run-status]");
const form = document.querySelector("[data-relay-form]");
const history = document.querySelector("[data-history]");
const historyEmpty = document.querySelector("[data-history-empty]");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let selected = "lead";
let runNumber = 0;

function paintStep(node, state) {
  node.dataset.state = state;
  node.querySelector(".stage-state").textContent = states[state];
}

function renderFlow() {
  const flow = flows[selected];
  flowTitle.textContent = flow.name;
  selectors.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.flow === selected)));
  flow.steps.forEach(([title, detail], index) => {
    nodes[index].querySelector("h4").textContent = title;
    nodes[index].querySelector("p").textContent = detail;
    paintStep(nodes[index], "idle");
  });
  runStatus.textContent = "Pronto para executar";
}

function addHistory(flow, failed) {
  const entry = document.createElement("li");
  const details = document.createElement("details");
  const heading = document.createElement("summary");
  const description = document.createElement("p");
  const status = failed ? "Falhou na etapa 02" : "Concluído";
  runNumber += 1;
  heading.textContent = "Execução " + runNumber + " · " + flow.name + " · " + status;
  description.textContent = failed
    ? "A integração de exemplo ficou indisponível na segunda etapa. A etapa final foi interrompida. Desative a simulação de falha e execute novamente."
    : flow.final;
  details.append(heading, description);
  entry.append(details);
  history.prepend(entry);
  historyEmpty.hidden = true;
}

selectors.forEach(button => button.addEventListener("click", () => {
  selected = button.dataset.flow;
  renderFlow();
}));

form.addEventListener("submit", async event => {
  event.preventDefault();
  const flow = flows[selected];
  const fail = form.elements.namedItem("falha").checked;
  const controls = [...selectors, ...form.elements];
  controls.forEach(control => control.disabled = true);
  renderFlow();
  runStatus.textContent = "Executando cenário";
  for (const [index, node] of nodes.entries()) {
    paintStep(node, "running");
    if (!reduced.matches) await new Promise(resolve => setTimeout(resolve, 320));
    if (fail && index === 1) {
      paintStep(node, "error");
      nodes.slice(index + 1).forEach(skipped => paintStep(skipped, "skipped"));
      break;
    }
    paintStep(node, "done");
  }
  addHistory(flow, fail);
  runStatus.textContent = fail ? "Falha simulada na etapa 02" : flow.final;
  controls.forEach(control => control.disabled = false);
});
document.body.classList.add("enhanced");
