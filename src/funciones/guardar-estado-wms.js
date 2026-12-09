// Nodo function: "Guardar estado WMS"
// Pestaña: ASRS HMI · Salidas: 1
// Archivo generado desde node-red/flows.json (no editar aquí).

const wms = (msg.payload && msg.payload.wms) ? String(msg.payload.wms).toLowerCase() : 'desconocido';
flow.set('wms', wms);
node.status({ fill: wms === 'online' ? 'green' : 'red', shape: 'dot', text: 'WMS ' + wms });
return null;
