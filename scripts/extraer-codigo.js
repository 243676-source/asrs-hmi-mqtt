// Extrae el código de las funciones y plantillas de node-red/flows.json
// a archivos sueltos en src/, para poder leerlo y revisarlo sin abrir Node-RED.
//
// Uso (desde la raíz del repositorio):
//   node scripts/extraer-codigo.js
//
// Los archivos de src/ se generan a partir de flows.json: si cambias un flujo,
// exporta de nuevo flows.json y vuelve a correr este script.

const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const flows = JSON.parse(fs.readFileSync(path.join(raiz, 'node-red', 'flows.json'), 'utf8'));

const pestañas = {};
for (const n of flows) if (n.type === 'tab') pestañas[n.id] = n.label;

const slug = (s) => s.trim().toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const dirFunciones = path.join(raiz, 'src', 'funciones');
const dirPlantillas = path.join(raiz, 'src', 'plantillas');
fs.rmSync(path.join(raiz, 'src'), { recursive: true, force: true });
fs.mkdirSync(dirFunciones, { recursive: true });
fs.mkdirSync(dirPlantillas, { recursive: true });

let total = 0;
for (const n of flows) {
  const pestaña = pestañas[n.z] || '(sin pestaña)';
  const nombre = (n.name || n.type).trim();

  if (n.type === 'function') {
    const cabecera =
      `// Nodo function: "${nombre}"\n` +
      `// Pestaña: ${pestaña} · Salidas: ${n.outputs}\n` +
      `// Archivo generado desde node-red/flows.json (no editar aquí).\n\n`;
    // On Start y On Stop son bloques separados en Node-RED; aquí van comentados
    // para que el archivo siga siendo JavaScript válido.
    const bloque = (titulo, codigo) => `// --- ${titulo} ---\n/*\n${codigo.trim()}\n*/\n`;
    let cuerpo = (n.func || '').trim();
    if (n.initialize && n.initialize.trim()) cuerpo = bloque('On Start', n.initialize) + `\n// --- On Message ---\n${cuerpo}`;
    if (n.finalize && n.finalize.trim()) cuerpo += '\n\n' + bloque('On Stop', n.finalize);
    fs.writeFileSync(path.join(dirFunciones, `${slug(nombre)}.js`), cabecera + cuerpo.trim() + '\n');
    total++;
  }

  if (n.type === 'ui-template') {
    const cabecera =
      `<!-- Nodo ui-template (Dashboard 2): "${nombre}" -->\n` +
      `<!-- Pestaña: ${pestaña}. Archivo generado desde node-red/flows.json (no editar aquí). -->\n\n`;
    fs.writeFileSync(path.join(dirPlantillas, `${slug(nombre)}.vue`), cabecera + (n.format || '').trim() + '\n');
    total++;
  }
}
console.log(`Listo: ${total} archivos en src/`);
