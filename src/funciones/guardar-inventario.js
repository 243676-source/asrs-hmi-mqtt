// Nodo function: "Guardar inventario"
// Pestaña: ASRS HMI · Salidas: 1
// Archivo generado desde node-red/flows.json (no editar aquí).

const inv = (msg.payload && typeof msg.payload === 'object') ? msg.payload : null;
if (!inv) { node.warn('Inventario con formato inválido'); return null; }
flow.set('inventario', inv);
node.status({fill:'green', shape:'dot', text: Object.keys(inv).length + ' casilleros'});
return null;
