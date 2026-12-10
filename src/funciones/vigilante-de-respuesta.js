// Nodo function: "Vigilante de respuesta"
// Pestaña: ASRS HMI · Salidas: 2
// Archivo generado desde node-red/flows.json (no editar aquí).

const TIEMPO_LIMITE_MS = 5000;

if (msg.topic === 'asrs/cmd') {
    const anterior = context.get('reloj');
    if (anterior) clearTimeout(anterior);

    const reloj = setTimeout(() => {
        context.set('reloj', null);
        if (flow.get('estado') === 'ENVIADO') {
            flow.set('estado', 'SIN RESPUESTA');   
            node.status({ fill: 'red', shape: 'dot', text: 'sin respuesta del robot' });
            node.send([
                { payload: { estado: 'SIN RESPUESTA', hora: new Date().toLocaleTimeString('es-MX') } },
                {
                    payload: 'El robot no respondió a la orden en ' + (TIEMPO_LIMITE_MS / 1000) +
                        ' s. Revisa que el ESP32 esté encendido y conectado a la red.'
                }
            ]);
        }
    }, TIEMPO_LIMITE_MS);

    context.set('reloj', reloj);
    node.status({ fill: 'yellow', shape: 'ring', text: 'esperando respuesta' });
    return null;
}

const reloj = context.get('reloj');
if (reloj) { clearTimeout(reloj); context.set('reloj', null); }
node.status({});
return null;

// --- On Stop ---
/*
const reloj = context.get('reloj');
if (reloj) clearTimeout(reloj);
*/
