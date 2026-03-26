
const gestor = new GestorTareas();
gestor.cargarStorage();

let filtroActivo = 'todas';
let countdownInterval = null;


const inputTarea  = document.getElementById('inputTarea');
const inputFecha  = document.getElementById('inputFecha');
const btnAgregar  = document.getElementById('btnAgregar');
const btnAPI      = document.getElementById('btnAPI');
const listaTareas = document.getElementById('listaTareas');
const preview     = document.getElementById('preview');
const notif       = document.getElementById('notificacion');
const apiBanner   = document.getElementById('apiBanner');
const cargando    = document.getElementById('cargando');
const vacioMsg    = document.getElementById('vacioMsg');


// keyup — preview en tiempo real mientras el usuario escribe
inputTarea.addEventListener('keyup', (e) => {
  const val = e.target.value.trim();
  // Template literal para el preview
  preview.textContent = val ? `Vista previa: "${val}"` : '';
});

// click — agregar tarea con retardo simulado (asincronía)
btnAgregar.addEventListener('click', () => {
  const desc = inputTarea.value.trim();

  if (!desc) {
    inputTarea.style.borderColor = '#fc8181';
    setTimeout(() => { inputTarea.style.borderColor = '#cbd5e0'; }, 1500);
    return;
  }

  const fecha = inputFecha.value || null;
  cargando.style.display = 'block';

  // setTimeout — simula retardo de procesamiento (asincronía)
  setTimeout(() => {
    gestor.agregarTarea(desc, fecha);
    cargando.style.display = 'none';
    inputTarea.value = '';
    inputFecha.value = '';
    preview.textContent = '';
    mostrarTareas();
    mostrarNotificacion('✔ Tarea agregada con éxito');
  }, 800);
});

// click — botones de filtro
document.querySelectorAll('.filtros button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filtros button').forEach(b => b.classList.remove('activo'));
    btn.classList.add('activo');
    filtroActivo = btn.dataset.filtro;
    mostrarTareas();
  });
});

// click — cargar desde API (función async)
btnAPI.addEventListener('click', cargarDesdeAPI);


/**
 * Muestra una notificación flotante durante 2.5 segundos.
 * Implementa asincronía con setTimeout.
 * @param {string} msg
 */
const mostrarNotificacion = (msg) => {
  notif.textContent = msg;
  notif.style.display = 'block';
  setTimeout(() => { notif.style.display = 'none'; }, 2500);
};

/**
 * Inicia un setInterval que actualiza los contadores regresivos
 * de todas las tareas con fecha límite cada segundo.
 */
const iniciarContador = () => {
  if (countdownInterval) clearInterval(countdownInterval);

  countdownInterval = setInterval(() => {
    document.querySelectorAll('.countdown').forEach(el => {
      const id = parseInt(el.dataset.id);
      const tarea = gestor.tareas.find(t => t.id === id);
      if (!tarea) return;

      const dias = tarea.getDiasRestantes();
      if (dias === null) return;

      el.textContent = dias >= 0
        ? `⏰ ${dias} día(s) restante(s)`
        : `⚠ Vencida hace ${Math.abs(dias)} día(s)`;

      el.className = 'countdown ' + (dias >= 2 ? 'ok' : 'urgente');
    });
  }, 1000);
};


async function cargarDesdeAPI() {
  btnAPI.textContent = '⏳ Cargando...';
  btnAPI.disabled = true;

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');

    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

    const data = await response.json();

    // Destructuring de cada objeto de la API
    data.forEach(({ title, completed }) => {
      const nueva = gestor.agregarTarea(title);
      if (completed) gestor.cambiarEstado(nueva.id);
    });

    apiBanner.innerHTML = `<span>✅ API JSONPlaceholder:</span> Se cargaron ${data.length} tareas correctamente.`;
    apiBanner.style.cssText = 'display:block; background:#ebf8ff; border-color:#bee3f8; color:#2c5282;';
    mostrarTareas();
    mostrarNotificacion(`🌐 ${data.length} tareas cargadas desde la API`);

  } catch (error) {
    apiBanner.innerHTML = `<span style="color:#c53030">❌ Error al consumir la API:</span> ${error.message}`;
    apiBanner.style.cssText = 'display:block; background:#fff5f5; border-color:#fed7d7;';
    console.error('Error en cargarDesdeAPI:', error);

  } finally {
    // finally siempre se ejecuta, con o sin error
    btnAPI.textContent = '🌐 Cargar tareas de ejemplo desde API';
    btnAPI.disabled = false;
  }
}


function mostrarTareas() {
  listaTareas.innerHTML = '';

  // Destructuring de getStats
  const { total, completadas, pendientes } = gestor.getStats();
  document.getElementById('statTotal').textContent      = total;
  document.getElementById('statPendientes').textContent = pendientes;
  document.getElementById('statCompletadas').textContent = completadas;

  const tareasFiltradas = gestor.filtrar(filtroActivo);

  if (tareasFiltradas.length === 0) {
    vacioMsg.style.display = 'block';
    iniciarContador();
    return;
  }

  vacioMsg.style.display = 'none';
  tareasFiltradas.forEach(tarea => {
    listaTareas.appendChild(crearElementoTarea(tarea));
  });

  iniciarContador();
}

/**
 * Crea el elemento <li> de una tarea con sus eventos.
 * @param {Tarea} tarea
 * @returns {HTMLLIElement}
 */
function crearElementoTarea(tarea) {
  const li = document.createElement('li');
  li.className = `tarea-item ${tarea.estado === 'completada' ? 'completada' : ''}`;
  li.dataset.id = tarea.id;

  // Evento mouseover para resaltar la tarea
  li.addEventListener('mouseover', () => li.classList.add('highlight'));
  li.addEventListener('mouseout',  () => li.classList.remove('highlight'));

  const dias = tarea.getDiasRestantes();
  const countdownHTML = dias !== null
    ? `<div class="countdown ${dias >= 2 ? 'ok' : 'urgente'}" data-id="${tarea.id}">
         ${dias >= 0 ? `⏰ ${dias} día(s) restante(s)` : `⚠ Vencida hace ${Math.abs(dias)} día(s)`}
       </div>`
    : '';

  // Template literal para construir el HTML interno
  li.innerHTML = `
    <div class="checkbox ${tarea.estado === 'completada' ? 'marcado' : ''}" data-id="${tarea.id}">
      ${tarea.estado === 'completada' ? '✓' : ''}
    </div>
    <div class="tarea-info">
      <div class="tarea-desc" id="desc-${tarea.id}">${tarea.descripcion}</div>
      <div class="tarea-meta">
        Creada: ${tarea.fechaCreacion}
        <span class="tarea-badge badge-${tarea.estado}">${tarea.estado}</span>
      </div>
      ${countdownHTML}
    </div>
    <div class="tarea-acciones">
      <button class="btn-accion btn-editar"   data-id="${tarea.id}">✏ Editar</button>
      <button class="btn-accion btn-eliminar" data-id="${tarea.id}">🗑 Eliminar</button>
    </div>
  `;

  // Evento: cambiar estado al hacer click en el checkbox
  li.querySelector('.checkbox').addEventListener('click', (e) => {
    gestor.cambiarEstado(parseInt(e.currentTarget.dataset.id));
    mostrarTareas();
  });

  // Evento: eliminar con animación de fade
  li.querySelector('.btn-eliminar').addEventListener('click', () => {
    li.style.transition = 'opacity 0.3s';
    li.style.opacity = '0';
    setTimeout(() => {
      gestor.eliminarTarea(tarea.id);
      mostrarTareas();
    }, 300);
  });

  // Evento: edición inline con keyup (Enter para guardar, Escape para cancelar)
  li.querySelector('.btn-editar').addEventListener('click', () => {
    const descEl = li.querySelector(`#desc-${tarea.id}`);
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = descEl.textContent;
    descEl.replaceWith(editInput);
    editInput.focus();

    const guardar = () => {
      const nuevo = editInput.value.trim();
      if (nuevo) {
        gestor.editarTarea(tarea.id, nuevo);
        mostrarNotificacion('✏ Tarea editada');
      }
      mostrarTareas();
    };

    // keyup — Enter guarda, Escape cancela
    editInput.addEventListener('keyup', (ev) => {
      if (ev.key === 'Enter')  guardar();
      if (ev.key === 'Escape') mostrarTareas();
    });
    editInput.addEventListener('blur', guardar);
  });

  return li;
}


mostrarTareas();