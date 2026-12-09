// Nodo function: "Armar comando"
// Pestaña: ASRS HMI · Salidas: 3
// Archivo generado desde node-red/flows.json (no editar aquí).

const aviso = t => [null, null, { payload: t }];

const estado = flow.get('estado') || 'DESCONOCIDO';
if (estado !== 'IDLE') return aviso('Robot ocupado (' + estado + '). Espera a que termine.');

const casillero = Number(flow.get('casillero'));
if (!casillero) return aviso('Primero selecciona el casillero a extraer.');

const inv = flow.get('inventario');
if (inv && String(inv[casillero]).toLowerCase() === 'libre') {
    return aviso('El casillero ' + casillero + ' está vacío, no hay pieza que extraer.');
}

flow.set('estado', 'ENVIADO'); 
msg.topic = 'asrs/cmd';
msg.payload = { accion: 'extraer', casillero: casillero };
return [msg, { enabled: false }, null];
