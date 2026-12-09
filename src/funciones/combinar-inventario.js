// Nodo function: "Combinar inventario"
// Pestaña: ASRS HMI · Salidas: 2
// Archivo generado desde node-red/flows.json (no editar aquí).

const p = (msg.payload && typeof msg.payload === 'object') ? msg.payload : null;
if (!p) return null;

let inv, det;
if (msg.topic === 'asrs/inventario/detalle') {
    det = p;
    flow.set('detalle', det);
    inv = flow.get('inventario') || {};
} else {
    inv = p;
    det = flow.get('detalle') || {};
}

const casilleros = Object.keys(inv).map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b);

const lista = casilleros.map(n => {
    const estado = String(inv[n]).toLowerCase();
    let hora = null;
    const d = det[n];
    if (estado === 'ocupado' && d && d.hora) {
        const f = new Date(d.hora);
        if (!isNaN(f)) {
            hora = f.toLocaleString('es-MX', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        }
    }
    return { n: n, estado: estado, hora: hora };
});

const mapa = { payload: lista };
const opciones = { ui_update: { options: casilleros.map(n => ({ value: n, label: 'Casillero ' + n + ' (' + String(inv[n]).toLowerCase() + ')' })) } };
return [mapa, opciones];
