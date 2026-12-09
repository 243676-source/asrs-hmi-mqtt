// Nodo function: "Aviso del WMS"
// Pestaña: ASRS HMI · Salidas: 1
// Archivo generado desde node-red/flows.json (no editar aquí).

let p = msg.payload;
if (typeof p === 'string') {           
    try { p = JSON.parse(p); } catch (e) { node.warn('Aviso del WMS con formato inválido: ' + p); return null; }
}
if (!p || typeof p !== 'object') return null;

if (p.ok === false) {
    const texto = p.error ? String(p.error) : 'El WMS reportó un problema sin descripción.';
    node.status({ fill: 'red', shape: 'dot', text: texto.substring(0, 40) });
    return { payload: 'WMS: ' + texto };
}
return null;
