/*
 * MACAMOR — Google Apps Script
 * 1) Abrí la planilla "macamor" > Extensiones > Apps Script.
 * 2) Pegá este código, guardá y desplegá como Aplicación web.
 * 3) Ejecutar como: Yo. Acceso: Cualquier persona.
 * 4) Copiá la URL /exec en js/configuracion.js.
 *
 * Hoja productos: codigo | nombre | detalle | precio | activo | url_imagen
 * Hoja delivery: localidad | precio | activo
 */
function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var productsSheet = ss.getSheetByName("productos");
  var deliverySheet = ss.getSheetByName("delivery");
  if (!productsSheet || !deliverySheet) {
    return output_({error:"Faltan las hojas productos o delivery."}, e);
  }
  var products = readRows_(productsSheet).map(function(r) {
    return {
      codigo: String(r.codigo || ""),
      nombre: String(r.nombre || ""),
      detalle: String(r.detalle || ""),
      precio: Number(r.precio) || 0,
      activo: Number(r.activo) || 0,
      imagen: String(r.url_imagen || "")
    };
  }).filter(function(p) { return p.codigo && p.nombre && p.activo === 1; });
  var delivery = readRows_(deliverySheet).map(function(r) {
    return {
      localidad: String(r.localidad || ""),
      precio: Number(r.precio) || 0,
      activo: Number(r.activo) || 0
    };
  });
  return output_({productos:products, delivery:delivery}, e);
}
function readRows_(sheet) {
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values.shift().map(function(h){return String(h).trim().toLowerCase();});
  return values.filter(function(row){return row.some(function(cell){return cell !== "";});})
    .map(function(row){
      var obj = {};
      headers.forEach(function(h,i){obj[h] = row[i];});
      return obj;
    });
}
function output_(data,e) {
  var callback = e && e.parameter && e.parameter.callback;
  var json = JSON.stringify(data);
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}