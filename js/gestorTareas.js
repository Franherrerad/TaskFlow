
class GestorTareas {
  constructor() {
    this.tareas = [];
  }

  /**
   * Crea y agrega una nueva tarea a la lista.
   * Usa spread operator para generar un nuevo array inmutable.
   * @param {string} descripcion
   * @param {string|null} fechaLimite
   * @returns {Tarea} - La tarea recién creada
   */
  agregarTarea(descripcion, fechaLimite = null) {
    const id = Date.now();
    const nueva = new Tarea(id, descripcion, fechaLimite);
    this.tareas = [...this.tareas, nueva]; // spread operator ES6
    this.guardarStorage();
    return nueva;
  }

  /**
   * Elimina la tarea con el id indicado.
   * @param {number} id
   */
  eliminarTarea(id) {
    this.tareas = this.tareas.filter(t => t.id !== id);
    this.guardarStorage();
  }

  /**
   * Alterna el estado de una tarea.
   * @param {number} id
   */
  cambiarEstado(id) {
    const tarea = this.tareas.find(t => t.id === id);
    if (tarea) {
      tarea.cambiarEstado();
      this.guardarStorage();
    }
  }

  /**
   * Edita la descripción de una tarea.
   * @param {number} id
   * @param {string} nuevaDesc
   */
  editarTarea(id, nuevaDesc) {
    const tarea = this.tareas.find(t => t.id === id);
    if (tarea) {
      tarea.descripcion = nuevaDesc;
      this.guardarStorage();
    }
  }

  /**
   * Filtra las tareas según el estado.
   * Usa destructuring en el parámetro del callback.
   * @param {string} filtro - 'todas' | 'pendiente' | 'completada'
   * @returns {Tarea[]}
   */
  filtrar(filtro) {
    if (filtro === 'todas') return this.tareas;
    return this.tareas.filter(({ estado }) => estado === filtro); // destructuring
  }


  guardarStorage() {
    localStorage.setItem('taskflow_tareas', JSON.stringify(this.tareas));
  }

  /**
   * Carga las tareas desde localStorage y las reconstituye como instancias de Tarea.
   */
  cargarStorage() {
    try {
      const datos = JSON.parse(localStorage.getItem('taskflow_tareas')) || [];
      this.tareas = datos.map(d => {
        const t = new Tarea(d.id, d.descripcion, d.fechaLimite);
        t.estado = d.estado;
        t.fechaCreacion = d.fechaCreacion;
        return t;
      });
    } catch (e) {
      console.error('Error al cargar desde localStorage:', e);
      this.tareas = [];
    }
  }

  /**
   * Devuelve estadísticas de las tareas usando destructuring.
   * @returns {{ total: number, completadas: number, pendientes: number }}
   */
  getStats() {
    const { length: total } = this.tareas; // destructuring con alias
    const completadas = this.tareas.filter(t => t.estado === 'completada').length;
    const pendientes = total - completadas;
    return { total, completadas, pendientes };
  }
}