'use strict';

// Os valores da coleção são em reais inteiros.
const collection = [
  {
    id: 'bale',
    name: 'Balé Rosa',
    type: 'Tulipas',
    price: 119,
    text: 'Tulipas cor-de-rosa com folhas longas em um vaso de vidro.',
    tags: ['Aniversário', 'Romance'],
  },
  {
    id: 'raio',
    name: 'Raio de Sol',
    type: 'Buquê',
    price: 89,
    text: 'Girassol com flores do campo e ramos de eucalipto em papel kraft.',
    tags: ['Amizade', 'Gratidão'],
  },
  {
    id: 'romance',
    name: 'Doce Romance',
    type: 'Buquê',
    price: 149,
    text: 'Rosas de jardim em vários tons de rosa sobre uma base de folhagens escuras.',
    tags: ['Romance', 'Aniversário'],
  },
  {
    id: 'brisa',
    name: 'Brisa Lilás',
    type: 'Arranjo',
    price: 129,
    text: 'Flores lilases, folhagens e margaridas em uma jarra de cerâmica branca.',
    tags: ['Amizade', 'Gratidão'],
  },
  {
    id: 'aquarela',
    name: 'Aquarela',
    type: 'Arranjo',
    price: 179,
    text: 'Rosas em tons de pêssego e rosa entre hortênsias brancas.',
    tags: ['Romance', 'Aniversário', 'Gratidão'],
  },
  {
    id: 'seda',
    name: 'Seda',
    type: 'Buquê',
    price: 109,
    text: 'Rosas e lisianthus em tons suaves, com embalagem rosa pastel.',
    tags: ['Romance', 'Gratidão'],
  },
  {
    id: 'poente',
    name: 'Pôr do Sol',
    type: 'Arranjo',
    price: 159,
    text: 'Composição de rosas e tulipas em tons de laranja e vermelho no vaso de vidro.',
    tags: ['Aniversário', 'Amizade'],
  },
  {
    id: 'luar',
    name: 'Luar',
    type: 'Papoulas',
    price: 99,
    text: 'Papoulas brancas de hastes delicadas em um vaso de vidro âmbar.',
    tags: ['Gratidão', 'Amizade'],
  },
];
const occasions = {
  Todas: 'flower',
  Aniversário: 'cake',
  Romance: 'heart',
  Amizade: 'sun',
  Gratidão: 'gift',
};

const $ = (selector) => document.querySelector(selector);
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const money = (value) => currency.format(value);
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const search = $('.finder input');
const filters = $('.filters');
const menu = $('.menu');
const grid = $('.grid');
const product = $('#product');
const form = $('#customize');
const note = $('#note');
const cart = $('#cart');
const delivery = $('#delivery');
const date = $('#date');
const items = [];
let occasion = 'Todas';
let current;
let editing = null;

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('visible', open);
}

menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') === 'false');
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
$('.search').onclick = () => {
  $('#colecao').scrollIntoView();
  search.focus({ preventScroll: true });
};

for (const [name, symbol] of Object.entries(occasions)) {
  const button = document.createElement('button');
  button.innerHTML = icon(symbol) + name;
  button.onclick = () => {
    occasion = name;
    renderCollection();
  };
  filters.append(button);
}

function renderCollection() {
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.textContent === occasion));
  }
  const terms = normalize(search.value).trim().split(/\s+/);
  const results = collection.filter(({ name, text, type, tags }) => {
    const keywords = normalize([name, text, type, ...tags].join(' '));
    return (occasion === 'Todas' || tags.includes(occasion)) && terms.every((t) => keywords.includes(t));
  });
  $('#results').textContent = results.length === 1 ? '1 opção' : results.length + ' opções';
  grid.innerHTML = results
    .map(
      (item) => `
    <button class="card" data-id="${item.id}">
      <span class="photo" aria-hidden="true"><img loading="lazy" alt="${item.text}" src="assets/${item.id}.webp"><span>+</span></span>
      <span class="sr">Personalizar </span><small>${item.type}</small> <strong>${item.name}</strong>
      <span>${money(item.price)}</span>
    </button>`,
    )
    .join('');
  if (!results.length) {
    grid.innerHTML =
      '<div class="empty">Nenhuma flor encontrada. <button class="resume">Limpar filtros</button></div>';
    $('.empty button').onclick = () => {
      occasion = 'Todas';
      search.value = '';
      renderCollection();
      search.focus();
    };
  }
}
search.oninput = renderCollection;
renderCollection();

function openDialog(dialog) {
  dialog.showModal();
  dialog.scrollTop = 0;
}

function unitPrice() {
  return current.price + (form.elements.size.value === 'Grande' ? 40 : 0);
}

function updateDetails() {
  $('#customize output').textContent = money(unitPrice());
  $('#length').textContent = note.value.length + '/180';
}
function customize(id, index = null) {
  current = collection.find((p) => p.id === id);
  editing = index;
  form.reset();
  if (index !== null) {
    const item = items[index];
    form.elements.size.value = item.size;
    form.elements.ribbon.value = item.ribbon;
    note.value = item.note;
  }
  $('.detail').src = 'assets/' + id + '.webp';
  $('.detail').alt = current.text;
  $('#type').textContent = current.type;
  $('#name').textContent = current.name;
  $('#description').textContent = current.text;
  $('#customize .primary span').textContent =
    index === null ? 'Adicionar à sacola' : 'Salvar alterações';
  updateDetails();
  openDialog(product);
}
grid.onclick = (event) => {
  const card = event.target.closest('.card');
  if (card) customize(card.dataset.id);
};
$('.feature').onclick = () => customize('aquarela');
form.oninput = updateDetails;
form.onsubmit = (event) => {
  event.preventDefault();
  const item = {
    product: current,
    size: form.elements.size.value,
    ribbon: form.elements.ribbon.value,
    note: note.value.trim(),
    price: unitPrice(),
    count: editing === null ? 1 : items[editing].count,
  };
  if (editing === null) items.push(item);
  else items[editing] = item;
  product.close();
  renderCart();
  openDialog(cart);
};

function tomorrow() {
  const local = new Date();
  local.setDate(local.getDate() + 1);
  return [local.getFullYear(), local.getMonth() + 1, local.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
}

function renderCart(successMessage = '') {
  const count = items.reduce((sum, item) => sum + item.count, 0);
  $('#open-cart b').textContent = count;
  $('#open-cart .sr').textContent = count === 1 ? 'item' : 'itens';
  $('#cart-title').textContent = successMessage ? 'Simulação concluída' : 'Sua sacola';
  $('.finish').hidden = count > 0;
  $('.finish p').textContent =
    successMessage || 'A sacola ainda está vazia. Que tal escolher algumas flores?';
  delivery.hidden = !count;
  if (!count) delivery.reset();
  date.min = tomorrow();
  $('#delivery output').textContent = money(
    items.reduce((sum, item) => sum + item.count * item.price, 0),
  );
  const entries = $('.entries');
  entries.replaceChildren();
  items.forEach((item, index) => {
    const { name, id } = item.product;
    const row = document.createElement('article');
    row.innerHTML = `
      <img src="assets/${id}.webp" alt="">
      <div>
        <h3>${name}</h3>
        <small>${item.size} · Laço ${item.ribbon.toLowerCase()}</small>
        <p></p>
        <div class="adjust">
          <button aria-label="Diminuir quantidade de ${name}" class="minus" aria-disabled="${item.count === 1}">−</button>
          <span>${item.count}</span>
          <button aria-label="Aumentar quantidade de ${name}" class="plus">+</button>
          <b>${money(item.price * item.count)}</b>
        </div>
        <button class="edit">Editar</button>
        <button class="remove">Remover</button>
      </div>`;
    row.querySelector('p').textContent = item.note;
    function changeQuantity(step) {
      if (item.count + step < 1) return;
      item.count += step;
      renderCart();
      entries.children[index]
        .querySelector(step > 0 ? '.plus' : '.minus')
        .focus({ preventScroll: true });
    }
    row.querySelector('.minus').onclick = () => changeQuantity(-1);
    row.querySelector('.plus').onclick = () => changeQuantity(1);
    row.querySelector('.remove').onclick = () => {
      items.splice(index, 1);
      renderCart();
      (entries.querySelector('.remove') || $('.finish button')).focus();
    };
    row.querySelector('.edit').onclick = () => customize(id, index);
    entries.append(row);
  });
}
$('#open-cart').onclick = () => {
  renderCart();
  openDialog(cart);
};
delivery.onsubmit = (event) => {
  event.preventDefault();
  date.min = tomorrow();
  if (!delivery.reportValidity() || !items.length) return;
  const day = date.value.split('-').reverse().join('/');
  const total = $('#delivery output').textContent;
  items.length = 0;
  renderCart(
    'Entrega simulada para ' +
      day +
      '. Total de ' +
      total +
      '. Nenhuma cobrança ou encomenda foi realizada.',
  );
  cart.scrollTop = 0;
  $('.finish button').focus();
};
document.querySelectorAll('#cart .resume').forEach((button) => {
  button.onclick = () => {
    cart.close();
    $('#colecao').scrollIntoView();
  };
});
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const { top, left, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
      dialog.close();
  };
});
