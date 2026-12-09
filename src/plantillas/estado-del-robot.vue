<!-- Nodo ui-template (Dashboard 2): "Estado del robot" -->
<!-- Pestaña: ASRS HMI. Archivo generado desde node-red/flows.json (no editar aquí). -->

<template>
  <div :style="estilo" translate="no">
    <div style="font-size:0.85em;opacity:.85">Estado del robot</div>
    <div style="font-size:1.6em;font-weight:700">{{ msg.payload?.estado || 'SIN DATOS' }}</div>
    <div v-if="msg.payload?.casillero">Casillero: {{ msg.payload.casillero }}</div>
    <div v-if="msg.payload?.hora" style="font-size:0.8em;opacity:.85">Actualizado: {{ msg.payload.hora }}</div>
  </div>
</template>
<script>
export default {
  computed: {
    estilo() {
      const colores = { IDLE:'#2e7d32', MOVIENDO:'#f9a825', ENVIADO:'#f9a825', ERROR:'#c62828' };
      return { background: colores[this.msg?.payload?.estado] || '#616161',
               color:'white', padding:'12px', borderRadius:'8px', textAlign:'center' };
    }
  }
}
</script>
