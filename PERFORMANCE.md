# Evolution Bun: performance reference

**English** | [Español](RENDIMIENTO.md)

Evolution Bun uses **44% less RAM at idle** than the official version on Node. It responds at practically the same speed and starts faster.

## RAM

| Moment | Official | This version | Savings |
|---|---|---|---|
| Idle | 260 MB | **146 MB** | 44% |
| Peak under load | 289 MB | **188 MB** | 35% |
| 3 s after the load | 289 MB | **175 MB** | 40% |

Official: Evolution API 2.3.7 on Node. This version: on Bun with every optional feature off, as in `.env.example`.

## Where does the improvement come from?

From two changes that add up: using Bun, and loading only what is turned on in `.env`. At startup it loads 171 packages instead of 393.

| RAM | Official, Node | Bun only | Bun and on-demand loading |
|---|---|---|---|
| Idle | 260 | 200 | **146** |
| Peak | 289 | 250 | **188** |
| 3 s after the load | 289 | 227 | **175** |

Figures in MB. On-demand loading also helps on Node: 178 MB at idle and a 254 MB peak.

Every feature you turn on adds memory. With almost all of them on, there is no savings compared with using Bun alone.

## Speed

| Measure | Official, Node | Bun only | Bun and on-demand loading |
|---|---|---|---|
| Startup | 1.7 s | 1.3 to 1.5 s | **0.7 s** |
| Requests/s | 2,035 | 2,254 | 2,194 |
| Typical response | 10.3 ms | 8.9 ms | 9.7 ms |
| Slowest of every 100 | 29.8 ms | 27.7 ms | 27.8 ms |
| Errors | 0 | 0 | 0 |

Startup does improve. The other differences are small and vary between runs: they are not enough to say that one is faster.

## How it was measured

- **Date:** December 31, 2026.
- **Versions:** Bun 1.5.0, Node.js 26.15.0 and PostgreSQL 16, on Linux with 8 cores.
- **Load:** 4,000 requests, 20 at a time, to `/instance/fetchInstances` and `/instance/connectionState`.
- **Repetitions:** 3 per case, one at a time and in alternating order. The tables show the median. On-demand loading was measured the same day in a separate batch, with one "Bun only" control run that gave 203 MB at idle.
- **RAM:** resident memory of the process (`VmRSS`; the peak is `VmHWM`). PostgreSQL is not included.

## Not measured yet

- With a WhatsApp phone connected and real messages. This test only measures the API.
- Over several days, to see whether memory grows with time.
