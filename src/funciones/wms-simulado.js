// Nodo function: "WMS simulado"
// Pestaña: Simulador WMS · Salidas: 3
// Archivo generado desde node-red/flows.json (no editar aquí).

const p = msg.payload;
if (!p || typeof p !== 'object') return null;

if (msg.topic === 'asrs/inventario')         { context.set('inv', p); node.status({ fill: 'green', shape: 'ring', text: Object.keys(p).length + ' casilleros' }); return null; }
if (msg.topic === 'asrs/inventario/detalle') { context.set('det', p); return null; }

const aviso = t => [null, null, { payload: { ok: false, error: t } }];

const base = context.get('inv');
const conoceInventario = base && Object.keys(base).length > 0;

if (msg.topic === 'asrs/cmd') {
    if (!conoceInventario) {
        node.status({ fill: 'red', shape: 'dot', text: 'sin inventario base' });
        return aviso('WMS simulado sin inventario actual: esta orden no actualizará el mapa. Carga el inventario de prueba.');
    }
    const c = String(p.casillero);
    if (p.accion === 'ingresar' && base[c] === 'ocupado') return aviso('La orden de ingresar va al casillero ' + c + ', que ya está ocupado.');
    if (p.accion === 'extraer'  && base[c] === 'libre')   return aviso('La orden de extraer va al casillero ' + c + ', que está vacío.');
    context.set('pendiente', { accion: p.accion, casillero: c, vioMoviendo: false });
    return null;
}

if (msg.topic === 'asrs/estado') {
    const pend = context.get('pendiente');
    if (!pend || !conoceInventario) return null;
    const estado = String(p.estado || '').toUpperCase();

    if (estado === 'MOVIENDO') { pend.vioMoviendo = true; context.set('pendiente', pend); return null; }
    if (estado === 'ERROR')    { context.set('pendiente', null); return null; }   // no se cambia el inventario

    if (estado === 'IDLE' && pend.vioMoviendo) {
        const inv = Object.assign({}, base);
        const det = Object.assign({}, context.get('det') || {});
        if (pend.accion === 'ingresar') {
            const d = new Date(), z = n => String(n).padStart(2, '0');
            const hora = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' +
                         z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds());
            inv[pend.casillero] = 'ocupado';
            det[pend.casillero] = { estado: 'ocupado', hora: hora };
        } else {
            inv[pend.casillero] = 'libre';
            det[pend.casillero] = { estado: 'libre' };
        }
        context.set('inv', inv);
        context.set('det', det);
        context.set('pendiente', null);
        node.status({ fill: 'green', shape: 'dot', text: pend.accion + ' ' + pend.casillero + ' aplicado' });
        return [{ payload: inv }, { payload: det }, null];
    }
}
return null;
