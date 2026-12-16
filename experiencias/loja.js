const storageKey = "studio-web-automation-objeto-cart-v1";
const currency = new Intl.NumberFormat("pt-BR", { style:"currency", currency:"BRL" });
const products = [...document.querySelectorAll("[data-product]")];
const productById = new Map(products.map(product => [product.dataset.product,product]));
const categories = [...document.querySelectorAll("[data-shop-filter]")];
const status = document.querySelector("[data-shop-status]");
const count = document.querySelector("[data-cart-count]");
const open = document.querySelector("[data-cart-open]");
const dialog = document.querySelector(".cart-dialog");
const cartStatus = dialog.querySelector("[data-cart-status]");
const items = dialog.querySelector("[data-cart-items]");
const content = dialog.querySelector("[data-cart-content]");
const payment = dialog.querySelector("[data-cart-payment]");
const review = dialog.querySelector("[data-checkout-review]");
const result = dialog.querySelector("[data-order-result]");
const shipping = dialog.querySelector("[data-shipping]");
let cart = readCart();

function readCart() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey));
    if (entries && typeof entries === "object") {
      return new Map(Object.entries(entries).filter(([id,quantity]) =>
        productById.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 99));
    }
  } catch {
    // Cart state remains available while this page is open.
  }
  return new Map();
}

function quantity() {
  return [...cart.values()].reduce((sum,value) => sum + value,0);
}

function subtotal() {
  return [...cart].reduce((sum,[id,amount]) => sum + Number(productById.get(id).dataset.price) * amount,0);
}

function money(cents) {
  return currency.format(cents / 100);
}

function updateTotals() {
  const freight = Number(shipping.value);
  dialog.querySelector("[data-subtotal]").textContent = money(subtotal());
  dialog.querySelector("[data-freight]").textContent = money(freight);
  dialog.querySelector("[data-total]").textContent = money(subtotal() + freight);
}

function itemButton(id,name,operation,copy) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "action secondary";
  button.setAttribute("aria-label", name);
  button.dataset.item = id;
  button.dataset.operation = operation;
  button.textContent = copy;
  return button;
}

function itemRow(id,amount) {
  const product = productById.get(id);
  const name = product.querySelector("h3").textContent;
  const row = document.createElement("li");
  const img = product.querySelector("img").cloneNode();
  const info = document.createElement("div");
  const title = document.createElement("strong");
  const price = document.createElement("p");
  const controls = document.createElement("div");
  const itemCount = document.createElement("span");
  img.alt = "";
  title.textContent = name;
  price.textContent = money(Number(product.dataset.price) * amount);
  info.append(title,price);
  itemCount.textContent = amount;
  itemCount.setAttribute("aria-label","Quantidade: " + amount);
  controls.className = "cart-item-controls";
  controls.append(itemButton(id,"Diminuir quantidade de " + name,"remove-one","−"),
    itemCount,itemButton(id,"Aumentar quantidade de " + name,"add-one","+"),
    itemButton(id,"Remover " + name,"remove-all","Remover"));
  info.append(controls);
  row.append(img,info);
  return row;
}

function renderCart(message = "") {
  count.textContent = quantity();
  items.replaceChildren(...[...cart].map(([id,amount]) => itemRow(id,amount)));
  payment.hidden = !cart.size;
  cartStatus.textContent = message || (cart.size ? quantity() + " item(ns) no carrinho." : "Seu carrinho está vazio.");
  updateTotals();
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(cart)));
  } catch {
    // Cart changes still work without local storage.
  }
}

function changeCart(id,delta) {
  const amount = Math.max(0, Math.min(99, (cart.get(id) ?? 0) + delta));
  if (amount) cart.set(id,amount);
  else cart.delete(id);
  saveCart();
  renderCart();
}

function showPane(pane) {
  [content,review,result].forEach(section => section.hidden = section !== pane);
}

categories.forEach(button => button.addEventListener("click", () => {
  const selection = button.dataset.shopFilter;
  categories.forEach(item => item.setAttribute("aria-pressed",String(item === button)));
  products.forEach(product => product.hidden = selection !== "Todos" && selection !== product.dataset.category);
  const visible = products.filter(product => !product.hidden).length;
  status.textContent = visible === 1 ? "1 produto na coleção." : visible + " produtos na coleção.";
}));

document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => {
  const id = button.dataset.add;
  changeCart(id,1);
  const name = productById.get(id).querySelector("h3").textContent;
  status.textContent = name + " · " + cart.get(id) + " no carrinho.";
}));
open.addEventListener("click", () => {
  showPane(content);
  renderCart();
  dialog.showModal();
});
items.addEventListener("click", event => {
  const button = event.target.closest("button[data-operation]");
  if (!button) return;
  const { item, operation } = button.dataset;
  const changes = {"remove-one":-1,"add-one":1,"remove-all":-99};
  changeCart(item,changes[operation]);
  const same = [...items.querySelectorAll("button")].find(node => node.dataset.item === item && node.dataset.operation === operation);
  (same ?? items.querySelector("button") ?? dialog.querySelector("[data-cart-close]")).focus();
});
shipping.addEventListener("change", updateTotals);
dialog.querySelector("[data-cart-close]").addEventListener("click", () => dialog.close());
dialog.querySelector("[data-checkout]").addEventListener("click", () => {
  const total = money(subtotal() + Number(shipping.value));
  review.querySelector("[data-checkout-summary]").textContent = quantity() + " item(ns) · Total " + total + ".";
  showPane(review);
  dialog.querySelector("[data-place-order]").focus();
});
dialog.querySelector("[data-cart-back]").addEventListener("click", () => {
  showPane(content);
  dialog.querySelector("[data-checkout]").focus();
});
dialog.querySelector("[data-place-order]").addEventListener("click", () => {
  if (!cart.size) return;
  const total = money(subtotal() + Number(shipping.value));
  result.querySelector("[data-order-summary]").textContent = quantity() + " item(ns) · Total " + total + ".";
  cart.clear();
  shipping.selectedIndex = 0;
  saveCart();
  renderCart("Compra de teste concluída.");
  showPane(result);
  dialog.querySelector("[data-cart-done]").focus();
});
dialog.querySelector("[data-cart-done]").addEventListener("click", () => dialog.close());
renderCart();
document.body.classList.add("enhanced");
