window.MACAMOR_CALCULOS = {
  money(value) {
    return new Intl.NumberFormat("es-AR", {style:"currency",currency:"ARS",maximumFractionDigits:0}).format(Number(value)||0);
  },
  subtotal(items) {
    return items.reduce((sum,item)=>sum+(Number(item.precio)||0)*(Number(item.cantidad)||0),0);
  },
  deliveryCost(method, delivery) {
    if (method === "retiro") return 0;
    const row = delivery.find(x => String(x.localidad).trim().toLowerCase() === method.toLowerCase() && Number(x.activo) === 1);
    return row ? Number(row.precio)||0 : null;
  }
};