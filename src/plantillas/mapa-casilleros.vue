<!-- Nodo ui-template (Dashboard 2): "Mapa casilleros" -->
<!-- Pestaña: ASRS HMI. Archivo generado desde node-red/flows.json (no editar aquí). -->

<template>
  <div translate="no">
    <div v-if="!msg.payload || !msg.payload.length" style="padding:12px;opacity:.7">
      Esperando inventario del WMS…
    </div>
    <div v-else style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px">
      <div v-for="c in msg.payload" :key="c.n" :style="estiloCasilla(c.estado)">
        <div style="font-size:1.2em;font-weight:700">{{ c.n }}</div>
        <div style="font-size:.75em;text-transform:uppercase;opacity:.9;margin-top:4px">{{ c.estado }}</div>
        <div v-if="c.hora" style="font-size:.8em;margin-top:8px">Entró: {{ c.hora }}</div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  methods: {
    estiloCasilla(estado) {
      const colores = { ocupado: '#e53935', libre: '#43a047' };
      return { background: colores[estado] || '#757575', color: 'white', borderRadius: '8px',
               padding: '10px', textAlign: 'center', minHeight: '100px' };
    }
  }
}
</script>
