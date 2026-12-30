window.MACAMOR_PEDIDOS = {
  cart: new Map(),
  add(product, quantity=1) {
    const current=this.cart.get(String(product.codigo))?.cantidad||0;
    this.cart.set(String(product.codigo),{...product,cantidad:Math.max(0,current+quantity)});
    if(this.cart.get(String(product.codigo)).cantidad<=0)this.cart.delete(String(product.codigo));
  },
  setQuantity(product, quantity) {
    const q=Math.max(0,Math.floor(Number(quantity)||0));
    if(q===0)this.cart.delete(String(product.codigo));
    else this.cart.set(String(product.codigo),{...product,cantidad:q});
  },
  remove(code){this.cart.delete(String(code));},
  items(){return [...this.cart.values()];},
  clear(){this.cart.clear();}
};