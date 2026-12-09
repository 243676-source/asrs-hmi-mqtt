<!-- Nodo ui-template (Dashboard 2): "Estado WMS" -->
<!-- Pestaña: ASRS HMI. Archivo generado desde node-red/flows.json (no editar aquí). -->

<template>
  <div translate="no" :style="estilo">
    WMS: {{ texto }}
  </div>
</template>
<script>
export default {
  computed: {
    online() { return this.msg?.payload?.wms === 'online'; },
    texto() {
      if (!this.msg?.payload) return 'sin datos';
      return this.online ? 'conectado' : 'desconectado (el inventario puede no estar actualizado)';
    },
    estilo() {
      return { background: this.online ? '#2e7d32' : '#ef6c00', color: 'white',
               padding: '6px 12px', borderRadius: '16px', textAlign: 'center', fontSize: '0.9em' };
    }
  }
}
</script>
