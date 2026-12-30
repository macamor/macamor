window.MACAMOR_WHATSAPP = {
  send(orderText) {
    const number=String(window.MACAMOR_CONFIG.WHATSAPP_NUMBER||"").replace(/\D/g,"");
    if(!number)throw new Error("Falta configurar el número de WhatsApp.");
    const url="https://wa.me/"+number+"?text="+encodeURIComponent(orderText);
    window.open(url,"_blank","noopener,noreferrer");
  }
};