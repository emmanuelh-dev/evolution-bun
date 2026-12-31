# Evolution Bun: referencia de rendimiento

[English](PERFORMANCE.md) | **Español**

Evolution Bun usa **44 % menos RAM en reposo** que la versión oficial con Node. Responde a una velocidad prácticamente igual y arranca más rápido.

## Memoria RAM

| Momento | Oficial | Esta versión | Ahorro |
|---|---|---|---|
| En reposo | 260 MB | **146 MB** | 44 % |
| Pico con carga | 289 MB | **188 MB** | 35 % |
| 3 s después | 289 MB | **175 MB** | 40 % |

Oficial: Evolution API 2.3.7 con Node. Esta versión: con Bun y lo opcional apagado, como viene en `.env.example`.

## ¿De dónde viene la mejora?

De dos cambios que se suman: usar Bun y cargar solo lo que está activado en el `.env`. Al arrancar se cargan 171 paquetes en vez de 393.

| RAM | Oficial, Node | Solo Bun | Bun y carga bajo demanda |
|---|---|---|---|
| Reposo | 260 | 200 | **146** |
| Pico | 289 | 250 | **188** |
| 3 s después | 289 | 227 | **175** |

Cifras en MB. Con Node, la carga bajo demanda también ayuda: 178 MB en reposo y 254 MB de pico.

Cada función que enciendas suma memoria. Con casi todas encendidas, el ahorro frente a usar solo Bun desaparece.

## Velocidad

| Medida | Oficial, Node | Solo Bun | Bun y carga bajo demanda |
|---|---|---|---|
| Arranque | 1.7 s | 1.3 a 1.5 s | **0.7 s** |
| Peticiones/s | 2,035 | 2,254 | 2,194 |
| Respuesta típica | 10.3 ms | 8.9 ms | 9.7 ms |
| La más lenta de cada 100 | 29.8 ms | 27.7 ms | 27.8 ms |
| Errores | 0 | 0 | 0 |

El arranque sí mejora. En lo demás las diferencias son pequeñas y varían entre corridas: no alcanzan para decir que uno sea más rápido.

## Cómo se midió

- **Fecha:** 31 de diciembre de 2026.
- **Versiones:** Bun 1.5.0, Node.js 26.15.0 y PostgreSQL 16, en Linux con 8 núcleos.
- **Carga:** 4,000 peticiones, 20 a la vez, a `/instance/fetchInstances` y `/instance/connectionState`.
- **Repeticiones:** 3 por caso, una a la vez y alternando el orden. Las tablas muestran la mediana. La carga bajo demanda se midió el mismo día en otra tanda, con una corrida de control de «Solo Bun» que dio 203 MB en reposo.
- **RAM:** memoria residente del proceso (`VmRSS`; el pico es `VmHWM`). No incluye PostgreSQL.

## Lo que falta medir

- Con un teléfono de WhatsApp conectado y mensajes reales. Esta prueba solo mide la API.
- Durante varios días, para ver si la memoria crece con el tiempo.
