// Nodo function: "Armar ingreso"
// Pestaña: ASRS HMI · Salidas: 3
// Archivo generado desde node-red/flows.json (no editar aquí).

const HMI_ELIGE_CASILLERO = true;

const aviso = t => [null, null, { payload: t }];

const estado = flow.get('estado') || 'DESCONOCIDO';
if (estado !== 'IDLE') return aviso('Robot ocupado (' + estado + '). Espera a que termine.');

const wms = flow.get('wms') || 'desconocido';
if (wms !== 'online') return aviso('WMS desconectado: no se puede ingresar porque el inventario no se está actualizando.');

let orden;
if (HMI_ELIGE_CASILLERO) {
    const inv = flow.get('inventario');
    if (!inv) return aviso('Aún no llega el inventario; no se sabe qué casillero está libre.');
    const libres = Object.keys(inv)
        .filter(k => String(inv[k]).toLowerCase() === 'libre')
        .map(Number).filter(n => !isNaN(n))
        .sort((a, b) => a - b);
    if (libres.length === 0) return aviso('Estantería llena: no hay casilleros libres.');
    orden = { accion: 'ingresar', casillero: libres[0] };
} else {
    orden = { accion: 'ingresar' };
}

flow.set('estado', 'ENVIADO');
msg.topic = 'asrs/cmd';
msg.payload = orden;
return [msg, { enabled: false }, null];
