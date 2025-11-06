let menuData = [];

async function cargarMenu() {
  const res = await fetch('menu.json');
  menuData = await res.json();
  renderMenu();
  actualizarSelectPadres();
}

function renderMenu() {
  const nav = document.getElementById('menu');
  nav.innerHTML = '';
  const ul = crearLista(menuData.menu);
  nav.appendChild(ul);
}

function crearLista(items) {
  const ul = document.createElement('ul');
  items.forEach(item => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = item.enlace || '#';
    link.textContent = `${item.icono ? item.icono + " " : ""}${item.nombre}`;
    li.appendChild(link);

    if (item.submenu && item.submenu.length > 0) {
      const subUl = crearLista(item.submenu);
      subUl.classList.add('submenu');
      li.appendChild(subUl);
    }

    ul.appendChild(li);
  });
  return ul;
}

// Actualiza el select para elegir el padre de un nuevo ítem
function actualizarSelectPadres() {
  const select = document.getElementById('parentId');
  select.innerHTML = '<option value="">-- Sin submenú (nivel principal) --</option>';
  agregarOpcionesSelect(menuData.menu, select);
}

function agregarOpcionesSelect(items, select, prefix = '') {
  items.forEach(item => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = prefix + item.nombre;
    select.appendChild(option);
    if (item.submenu && item.submenu.length > 0) {
      agregarOpcionesSelect(item.submenu, select, prefix + '-- ');
    }
  });
}

// Buscar un ítem por su ID (recursivo)
function buscarItemPorId(items, id) {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.submenu) {
      const encontrado = buscarItemPorId(item.submenu, id);
      if (encontrado) return encontrado;
    }
  }
  return null;
}

// Evento para agregar nuevo ítem
document.getElementById('addMenuForm').addEventListener('submit', e => {
  e.preventDefault();

  const id = parseInt(document.getElementById('id').value);
  const nombre = document.getElementById('nombre').value;
  const enlace = document.getElementById('enlace').value;
  const icono = document.getElementById('icono').value;
  const parentId = document.getElementById('parentId').value;

  if (isNaN(id)) {
    alert('El ID debe ser numérico.');
    return;
  }

  // Validar ID único
  if (buscarItemPorId(menuData.menu, id)) {
    alert('Ya existe un ítem con ese ID.');
    return;
  }

  // Validar enlace
  if (!enlace.startsWith('/')) {
    alert('El enlace debe comenzar con "/"');
    return;
  }

  const nuevoItem = { id, nombre, enlace, icono };

  if (parentId) {
    const padre = buscarItemPorId(menuData.menu, parseInt(parentId));
    if (!padre.submenu) padre.submenu = [];
    padre.submenu.push(nuevoItem);
  } else {
    menuData.menu.push(nuevoItem);
  }

  renderMenu();
  actualizarSelectPadres();
  e.target.reset();
});

cargarMenu();
