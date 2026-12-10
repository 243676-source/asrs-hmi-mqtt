# Manual del operador — HMI de la estantería ASRS

Este manual explica cómo usar la pantalla del operador para **guardar** y **sacar** piezas de la estantería con el
robot SCARA. No hace falta saber programar.

---

## 1. Antes de empezar

En la computadora de la HMI:

1. Revisar que el servicio **Mosquitto** esté corriendo (`services.msc` → *Mosquitto Broker* → *En ejecución*).
2. Abrir **PowerShell**, escribir `node-red` y **no cerrar esa ventana** mientras se use la pantalla.
3. Abrir en el navegador: **`http://localhost:1880/dashboard/page1`**.
4. Si el navegador ofrece traducir la página, elegir **"No traducir nunca este sitio"**.

---

## 2. La pantalla

De arriba hacia abajo:

| Zona | Qué muestra |
|---|---|
| **Estado del robot** | Si el robot está listo, moviéndose o con un problema |
| **Estado del WMS** | Si el sistema de inventario está conectado |
| **Mapa de la estantería** | Cada casillero, si tiene pieza y a qué hora entró |
| **Ingresar pieza** | Botón para guardar una pieza nueva |
| **Casillero a extraer** | Lista para elegir de qué casillero sacar una pieza |
| **Extraer pieza** | Botón para sacar la pieza del casillero elegido |

### Colores del estado del robot

| Color | Texto | Significado | ¿Se pueden dar órdenes? |
|---|---|---|---|
| 🟩 Verde | **IDLE** | Robot listo y quieto | ✅ Sí |
| 🟨 Amarillo | **MOVIENDO** / **ENVIADO** | El robot está trabajando o recibiendo una orden | ❌ No, esperar |
| 🟥 Rojo | **ERROR** | El robot tuvo un problema | ❌ No (ver sección 5) |
| ⬜ Gris | **SIN RESPUESTA** / **SIN DATOS** / **DESCONECTADO** | No se sabe en qué estado está el robot | ❌ No (ver sección 5) |

### Estado del WMS

| Color | Texto | Significado |
|---|---|---|
| 🟩 Verde | WMS: conectado | El inventario se actualiza solo |
| 🟧 Naranja | WMS: desconectado / sin datos | El inventario **no** se está actualizando. No se puede ingresar piezas |

### Colores del mapa

| Color | Significado |
|---|---|
| 🟥 Rojo — OCUPADO | El casillero tiene pieza. Debajo aparece **"Entró: día/mes, hora"** |
| 🟩 Verde — LIBRE | El casillero está vacío |
| ⬜ Gris | El sistema mandó un dato que no se reconoce. Avisar al responsable del WMS |

Si el mapa dice **"Esperando inventario del WMS…"**, el sistema de inventario todavía no ha mandado datos.

---

## 3. Guardar una pieza

1. Revisar que el **estado del robot** esté en 🟩 **IDLE** y el **WMS** en 🟩 **conectado**.
2. Colocar la pieza donde el robot la recoge.
3. Presionar **Ingresar pieza**.
   - El sistema elige solo el **primer casillero libre** (el de número más bajo).
   - Los botones se ponen gris claro y el estado cambia a 🟨 **MOVIENDO**.
4. Esperar a que el estado vuelva a 🟩 **IDLE**.
5. El casillero elegido aparece en 🟥 **OCUPADO** con la hora de entrada.

## 4. Sacar una pieza

1. Revisar que el **estado del robot** esté en 🟩 **IDLE**.
2. En **Casillero a extraer**, elegir el casillero. Cada opción muestra si está *ocupado* o *libre*.
3. Presionar **Extraer pieza**.
4. Esperar a que el estado vuelva a 🟩 **IDLE**.
5. El casillero aparece en 🟩 **LIBRE**.

> Se da **una orden a la vez**. Mientras el robot se mueve, la pantalla no acepta otra orden.

---

## 5. Mensajes y qué hacer

### Avisos naranjas (se cierran solos en 4 segundos)

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| Robot ocupado (MOVIENDO) | Hay una orden en curso | Esperar a que el estado esté en IDLE |
| Primero selecciona el casillero a extraer | No se eligió casillero | Elegir uno en la lista |
| El casillero N está vacío, no hay pieza que extraer | Se eligió un casillero libre | Elegir un casillero ocupado (rojo) |
| Estantería llena: no hay casilleros libres | Todos los casilleros tienen pieza | Extraer una pieza antes de ingresar otra |
| WMS desconectado: no se puede ingresar… | El sistema de inventario no está conectado | Avisar al responsable del WMS. Extraer sí se puede |
| Aún no llega el inventario… | La pantalla no ha recibido el inventario | Esperar unos segundos o avisar al responsable del WMS |

### Alertas rojas (se quedan hasta presionar "Cerrar")

| Mensaje | Qué hacer |
|---|---|
| **ERROR del robot en casillero N. Revisar antes de continuar.** | 1. Si hay riesgo, presionar el **paro de emergencia**. 2. Revisar el robot y el casillero indicado. 3. Avisar al responsable del robot. 4. No dar más órdenes hasta que el estado vuelva a IDLE |
| **El robot no respondió a la orden en 5 s…** | Revisar que el ESP32 del robot esté encendido y conectado a la red. La pantalla se desbloquea sola cuando el robot vuelve a reportar IDLE |
| **WMS: …** (cualquier texto) | El inventario detectó algo que no cuadra (por ejemplo, una orden a un casillero ocupado). Revisar físicamente la estantería y avisar al responsable del WMS |

---

## 6. Seguridad

- La pantalla bloquea órdenes cuando el robot no está listo, pero **no sustituye al paro de emergencia**.
- Nadie debe estar dentro del alcance del brazo mientras el estado sea MOVIENDO.
- Ante cualquier movimiento inesperado, usar el **paro de emergencia** primero y revisar después.

---

## 7. Al terminar

1. Esperar a que el estado esté en 🟩 IDLE.
2. Cerrar el navegador.
3. Cerrar la ventana de PowerShell donde corre Node-RED (o presionar `Ctrl+C` en ella).

Mosquitto puede quedarse encendido; guarda el inventario en disco y lo recupera al día siguiente.
