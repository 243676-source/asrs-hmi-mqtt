// Nodo function: "Estado MOVIENDO"
// Pestaña: Simulador ESP32 · Salidas: 1
// Archivo generado desde node-red/flows.json (no editar aquí).

let c = msg.payload;
msg.payload = { estado: "MOVIENDO", casillero: c.casillero };
return msg;
