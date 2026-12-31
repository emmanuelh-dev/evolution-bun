# Evolution Bun: referencia de rendimiento

Con Bun, Evolution API usa **23 % menos RAM en reposo** que la versión oficial con Node. La velocidad es prácticamente la misma.

## Memoria RAM

| Momento | Node | Bun | Ahorro |
|---|---|---|---|
| En reposo | 260 MB | **200 MB** | 23 % |
| Pico con carga | 289 MB | **250 MB** | 14 % |
| 3 s después | 289 MB | **227 MB** | 22 % |

Node: Evolution API 2.3.7 oficial. Bun: esta versión.

## ¿De dónde viene la mejora?

De Bun, no de los cambios al código. Esta misma versión con Node usa casi lo mismo que la oficial.

| RAM | Oficial, Node | Esta, Node | Esta, Bun |
|---|---|---|---|
| Reposo | 260 | 261 | **200** |
| Pico | 289 | 288 | **250** |
| 3 s después | 289 | 288 | **227** |

Cifras en MB.

## Velocidad

| Medida | Oficial, Node | Esta, Node | Esta, Bun |
|---|---|---|---|
| Arranque | 1.7 s | 1.6 s | 1.5 s |
| Peticiones/s | 2,035 | 2,257 | 2,254 |
| Respuesta típica | 10.3 ms | 9.4 ms | 8.9 ms |
| La más lenta de cada 100 | 29.8 ms | 25.1 ms | 27.7 ms |
| Errores | 0 | 0 | 0 |

Las diferencias de velocidad son pequeñas y varían entre corridas: no alcanzan para decir que uno sea más rápido.

## Cómo se midió

- **Fecha:** 31 de diciembre de 2026.
- **Versiones:** Bun 1.5.0, Node.js 26.15.0 y PostgreSQL 16, en Linux con 8 núcleos.
- **Carga:** 4,000 peticiones, 20 a la vez, a `/instance/fetchInstances` y `/instance/connectionState`.
- **Repeticiones:** 3 por caso, una a la vez y con el orden rotado. Las tablas muestran la mediana.
- **RAM:** memoria residente del proceso (`VmRSS`; el pico es `VmHWM`). No incluye PostgreSQL.

## Lo que falta medir

- Con un teléfono de WhatsApp conectado y mensajes reales. Esta prueba solo mide la API.
- Durante varios días, para ver si la memoria crece con el tiempo.
