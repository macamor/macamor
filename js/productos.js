window.MACAMOR_PRODUCTOS = {
  async load() {
    const endpoint = window.MACAMOR_CONFIG.SHEETS_ENDPOINT;
    if (!endpoint || endpoint.includes("PEGAR_AQUI")) throw new Error("Falta configurar la conexión con Google Sheets.");
    const url = endpoint + (endpoint.includes("?") ? "&" : "?") + "callback=MACAMOR_SHEETS_CALLBACK";
    const data = await new Promise((resolve,reject)=>{
      const callbackName = "MACAMOR_SHEETS_CALLBACK";
      const timeout = setTimeout(()=>{cleanup();reject(new Error("La planilla tardó demasiado en responder."));},12000);
      const cleanup = ()=>{clearTimeout(timeout);delete window[callbackName];script.remove();};
      window[callbackName] = payload=>{cleanup();resolve(payload);};
      const script=document.createElement("script");
      script.src=url;
      script.onerror=()=>{cleanup();reject(new Error("No se pudo leer Google Sheets. Revisá el enlace y los permisos."));};
      document.head.appendChild(script);
    });
    if (!data || data.error) throw new Error(data?.error || "Respuesta inválida de la planilla.");
    const productos=(data.productos||[]).filter(p=>Number(p.activo)===1 && p.nombre && Number(p.precio)>=0);
    return {productos,delivery:data.delivery||[]};
  }
};