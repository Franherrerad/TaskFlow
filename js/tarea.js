/**
 * Clase Tarea
 * Representa una tarea individual con sus propiedades y métodos.
 * Aplica principios de POO y sintaxis ES6+.
 */
class Tarea {
  /**
   * @param {number} id           - Identificador único (timestamp)
   * @param {string} descripcion  - Texto de la tarea
   * @param {string|null} fechaLimite - Fecha límite en formato YYYY-MM-DD
   */
  constructor(id, descripcion, fechaLimite = null) {
    this.id = id;
    this.descripcion = descripcion;
    this.estado = 'pendiente';
    this.fechaCreacion = new Date().toLocaleString('es-AR');
    this.fechaLimite = fechaLimite;
  }

  /**
   * Alterna el estado entre 'pendiente' y 'completada'.
   */
  cambiarEstado() {
    this.estado = this.estado === 'pendiente' ? 'completada' : 'pendiente';
  }

  /**
   * Devuelve información resumida usando template literals.
   * @returns {string}
   */
  getInfo() {
    return `[${this.id}] ${this.descripcion} — ${this.estado} (${this.fechaCreacion})`;
  }

  /**
   * Calcula los días restantes hasta la fecha límite.
   * @returns {number|null} - Días restantes o null si no hay fecha límite
   */
  getDiasRestantes() {
    if (!this.fechaLimite) return null;
    const hoy = new Date();
    const limite = new Date(this.fechaLimite);
    return Math.ceil((limite - hoy) / (1000 * 60 * 60 * 24));
  }
}