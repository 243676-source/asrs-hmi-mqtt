// Nodo function: "Procesar estado"
// Pestaña: ASRS HMI · Salidas: 3
// Archivo generado desde node-red/flows.json (no editar aquí).

const p = (msg.payload && typeof msg.payload === 'object') ? msg.payload : {};
const estado = String(p.estado || 'DESCONOCIDO').toUpperCase();
const previo = flow.get('estado');
flow.set('estado', estado);

const ctrlBotones = { enabled: (estado === 'IDLE') };

const vista = {
    payload: {
        estado: estado,
        casillero: p.casillero ?? null,
        hora: new Date().toLocaleTimeString('es-MX')
    }
};

let alerta = null;
if (estado === 'ERROR' && previo !== 'ERROR') {
    alerta = {
        payload: 'ERROR del robot' +
            (p.casillero ? ' en casillero ' + p.casillero : '') +
            '. Revisar antes de continuar.'
    };
}
return [ctrlBotones, vista, alerta];
