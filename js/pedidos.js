
window.MACAMOR_PEDIDOS = {
  cart: new Map(),

  add(product, quantity = 1) {
    const code = String(product.codigo);
    const current = this.cart.get(code);

    if (current) {
      const newQuantity = Math.max(0, current.cantidad + quantity);

      if (newQuantity === 0) {
        this.cart.delete(code);
        return;
      }

      current.cantidad = newQuantity;

      if (current.modo_opciones === "por_unidad") {
        while (current.selecciones.length < newQuantity) {
          current.selecciones.push("");
        }
        current.selecciones.length = newQuantity;
      }
    } else if (quantity > 0) {
      const item = {
        ...product,
        cantidad: quantity,
        selecciones: [],
        opciones_elegidas: []
      };

      if (item.modo_opciones === "por_unidad") {
        item.selecciones = Array(quantity).fill("");
      }

      this.cart.set(code, item);
    }
  },

  setSelection(code, index, value) {
    const item = this.cart.get(String(code));
    if (!item) return;

    item.selecciones[index] = value;
  },

  toggleOption(code, option, checked) {
    const item = this.cart.get(String(code));
    if (!item) return;

    let selected = [...(item.opciones_elegidas || [])];

    if (checked) {
      const limit = Number(item.limite_opciones) || 0;

      if (limit > 0 && selected.length >= limit) return;

      if (!selected.includes(option)) selected.push(option);
    } else {
      selected = selected.filter(value => value !== option);
    }

    item.opciones_elegidas = selected;
  },

  remove(code) {
    this.cart.delete(String(code));
  },

  items() {
    return [...this.cart.values()];
  },

  clear() {
    this.cart.clear();
  }
};
