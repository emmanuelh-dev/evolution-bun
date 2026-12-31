# Evolution Bun: referencia de rendimiento

[English](PERFORMANCE.md) | **Español**

Compilado a código de máquina, Evolution Bun usa **64 % menos RAM en reposo** que la versión oficial con Node. Responde a una velocidad prácticamente igual y arranca mucho más rápido.

## Resumen

| | Oficial | Con Bun | Compilada |
|---|---|---|---|
| RAM en reposo | 260 MB | 146 MB | **94 MB** |
| RAM pico con carga | 289 MB | 188 MB | **113 MB** |
| RAM 3 s después | 289 MB | 175 MB | **111 MB** |
| Arranque | 1.7 s | 0.7 s | **0.2 s** |

Oficial: Evolution API 2.3.7 con Node. Las otras dos: esta versión con lo opcional apagado, como viene en `.env.example`. «Compilada» usa `bun run build:native`.

## ¿De dónde viene la mejora?

De tres cambios que se suman: usar Bun, cargar solo lo que está activado en el `.env` (171 paquetes al arrancar en vez de 393) y compilar a código de máquina.

| RAM | Oficial, Node | Bun | + carga bajo demanda | + compilada |
|---|---|---|---|---|
| Reposo | 260 | 200 | 146 | **94** |
| Pico | 289 | 250 | 188 | **113** |
| 3 s después | 289 | 227 | 175 | **111** |

Cifras en MB. Con Node, la carga bajo demanda también ayuda: 178 MB en reposo y 254 MB de pico.

Cada función que enciendas suma memoria. Con casi todas encendidas usa unos 204 MB en reposo sin compilar y 120 MB compilada.

De los 94 MB, unos 25 son datos propios del programa. El resto es código leído del disco, que Linux puede liberar cuando necesita memoria.

## Velocidad

| Medida | Oficial, Node | Bun | + carga bajo demanda | + compilada |
|---|---|---|---|---|
| Arranque | 1.7 s | 1.3 a 1.5 s | 0.7 s | **0.2 s** |
| Recuperación tras una caída | sin medir | 1.3 s | 0.8 s | **0.2 s** |
| Peticiones/s | 2,035 | 2,254 | 2,194 | 2,288 |
| Respuesta típica | 10.3 ms | 8.9 ms | 9.7 ms | 8.6 ms |
| La más lenta de cada 100 | 29.8 ms | 27.7 ms | 27.8 ms | 23.3 ms |
| Errores | 0 | 0 | 0 | 0 |

El arranque y la recuperación sí mejoran. En lo demás las diferencias son pequeñas y varían entre corridas: no alcanzan para decir que uno sea más rápido.

## Cómo se midió

- **Fecha:** 31 de diciembre de 2026.
- **Versiones:** Bun 1.5.0, Node.js 26.15.0 y PostgreSQL 16, en Linux con 8 núcleos.
- **Carga:** 4,000 peticiones, 20 a la vez, a `/instance/fetchInstances` y `/instance/connectionState`.
- **Repeticiones:** 3 por caso, una a la vez y alternando el orden. Las tablas muestran la mediana. La carga bajo demanda y la versión compilada se midieron el mismo día en otras tandas, cada una con una corrida de control de la versión anterior (203 y 147 MB en reposo). La recuperación con carga bajo demanda sale de esa única corrida de control.
- **Recuperación:** tiempo para volver a responder después de matar el proceso, con reinicio inmediato. No incluye la reconexión con WhatsApp.
- **RAM:** memoria residente del proceso (`VmRSS`; el pico es `VmHWM`). No incluye PostgreSQL.

## Lo que falta medir

- Con un teléfono de WhatsApp conectado y mensajes reales. Esta prueba solo mide la API.
- Durante varios días, para ver si la memoria crece con el tiempo.
