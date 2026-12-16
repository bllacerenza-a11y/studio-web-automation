const filters = document.querySelector(".real-filters");
const grid = document.querySelector("[data-property-grid]");
const properties = [...grid.querySelectorAll("[data-property]")];
const status = document.querySelector("[data-property-status]");
const empty = document.querySelector("[data-property-empty]");
const dialog = document.querySelector(".property-dialog");
const detailImage = dialog.querySelector("[data-detail-image]");

function updateProperties() {
  const data = new FormData(filters);
  const area = data.get("bairro");
  const type = data.get("tipo");
  const rooms = Number(data.get("quartos"));
  const max = Number(data.get("preco"));
  const order = data.get("ordem");
  const ordered = [...properties];
  if (order) {
    const direction = order === "menor" ? 1 : -1;
    ordered.sort((first,second) => (Number(first.dataset.price) - Number(second.dataset.price)) * direction);
  }
  let visible = 0;
  ordered.forEach(property => {
    const attrs = property.dataset;
    property.hidden = Boolean((area && attrs.area !== area) || (type && attrs.type !== type) ||
      Number(attrs.rooms) < rooms || (max && Number(attrs.price) > max));
    if (!property.hidden) visible += 1;
    grid.append(property);
  });
  status.textContent = visible === 1 ? "1 imóvel encontrado." : visible + " imóveis encontrados.";
  empty.hidden = visible > 0;
}

function openDetails(property) {
  const source = property.querySelector("img");
  detailImage.src = source.getAttribute("src");
  detailImage.alt = source.alt;
  dialog.querySelector("h2").textContent = property.querySelector("h3").textContent;
  dialog.querySelector("[data-detail-location]").textContent = property.querySelector(".kicker").textContent;
  dialog.querySelector("[data-detail-copy]").textContent = property.querySelector("[data-property-description]").textContent;
  dialog.querySelector("[data-detail-spec]").textContent = property.querySelector(".property-spec").textContent;
  dialog.querySelector("[data-detail-price]").textContent = property.querySelector("strong").textContent;
  dialog.showModal();
}

filters.addEventListener("change",updateProperties);
filters.addEventListener("submit",event => event.preventDefault());
filters.addEventListener("reset",() => requestAnimationFrame(updateProperties));
empty.querySelector("[data-property-reset]").addEventListener("click", () => {
  filters.reset();
  filters.elements.namedItem("bairro").focus();
});
properties.forEach(property => property.querySelector("[data-property-open]").addEventListener("click", () => openDetails(property)));
dialog.querySelector("[data-property-close]").addEventListener("click", () => dialog.close());
document.body.classList.add("enhanced");
