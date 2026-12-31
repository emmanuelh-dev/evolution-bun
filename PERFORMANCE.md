# Evolution Bun: performance reference

**English** | [Español](RENDIMIENTO.md)

Compiled to machine code, Evolution Bun uses **64% less RAM at idle** than the official version on Node. It responds at practically the same speed and starts much faster.

## Summary

| | Official | On Bun | Compiled |
|---|---|---|---|
| Idle RAM | 260 MB | 146 MB | **94 MB** |
| Peak RAM under load | 289 MB | 188 MB | **113 MB** |
| RAM 3 s after the load | 289 MB | 175 MB | **111 MB** |
| Startup | 1.7 s | 0.7 s | **0.2 s** |

Official: Evolution API 2.3.7 on Node. The other two: this version with every optional feature off, as in `.env.example`. "Compiled" uses `bun run build:native`.

## Where does the improvement come from?

From three changes that add up: using Bun, loading only what is turned on in `.env` (171 packages at startup instead of 393), and compiling to machine code.

| RAM | Official, Node | Bun | + on-demand loading | + compiled |
|---|---|---|---|---|
| Idle | 260 | 200 | 146 | **94** |
| Peak | 289 | 250 | 188 | **113** |
| 3 s after the load | 289 | 227 | 175 | **111** |

Figures in MB. On-demand loading also helps on Node: 178 MB at idle and a 254 MB peak.

Every feature you turn on adds memory. With almost all of them on, it uses about 204 MB at idle without compiling and 120 MB compiled.

Of the 94 MB, about 25 are the program's own data. The rest is code mapped from disk, which Linux can release when it needs memory.

## Speed

| Measure | Official, Node | Bun | + on-demand loading | + compiled |
|---|---|---|---|---|
| Startup | 1.7 s | 1.3 to 1.5 s | 0.7 s | **0.2 s** |
| Recovery after a crash | not measured | 1.3 s | 0.8 s | **0.2 s** |
| Requests/s | 2,035 | 2,254 | 2,194 | 2,288 |
| Typical response | 10.3 ms | 8.9 ms | 9.7 ms | 8.6 ms |
| Slowest of every 100 | 29.8 ms | 27.7 ms | 27.8 ms | 23.3 ms |
| Errors | 0 | 0 | 0 | 0 |

Startup and recovery do improve. The other differences are small and vary between runs: they are not enough to say that one is faster.

## Connecting to WhatsApp

| Measure | Before | Now | Now, compiled |
|---|---|---|---|
| 30 instances start connecting | 1.1 s | 0.9 s | **0.27 s** |
| Downloads of the WhatsApp Web version | 30 | 1 | **1** |
| Incoming messages after reconnecting | held for 20 s | no wait | **no wait** |
| WhatsApp Web does not respond at startup | no time limit | 5 s at most | **5 s at most** |
| Retries per instance with no network | 11 per second | 1 every 5 s | **1 every 5 s** |

"Before" is this same version with on-demand loading, not compiled.

- **Parallel connection:** instances already started together, but each one downloaded the WhatsApp Web version on its own. Now they share one download, requested while the database connects.
- **The 20 seconds:** on every reconnection, Baileys waited for a history that WhatsApp only sends the first time. Accounts that have already synced once no longer wait.
- **Retries:** the first one is immediate. The next ones wait 0.5, 1, 2 and then 5 seconds, until the connection comes back.

## How it was measured

- **Date:** December 31, 2026.
- **Versions:** Bun 1.5.0, Node.js 26.15.0 and PostgreSQL 16, on Linux with 8 cores.
- **Load:** 4,000 requests, 20 at a time, to `/instance/fetchInstances` and `/instance/connectionState`.
- **Repetitions:** 3 per case, one at a time and in alternating order. The tables show the median. On-demand loading and the compiled version were measured the same day in separate batches, each with one control run of the previous version (203 and 147 MB at idle). Its recovery figure comes from that single control run.
- **Recovery:** time to respond again after killing the process, with an immediate restart. Reconnecting to WhatsApp is not included.
- **Connecting to WhatsApp:** a simulated WhatsApp server on the same machine recorded when each instance tried to connect. It took 80 ms to return the version, about the same as the real one. "Start connecting" is the last of the 30 instances, median of 3 runs. The other rows come from one run per case. The retry figures were measured on the compiled version.
- **RAM:** resident memory of the process (`VmRSS`; the peak is `VmHWM`). PostgreSQL is not included.

## Not measured yet

- With a WhatsApp phone connected and real messages. This test only measures the API.
- Over several days, to see whether memory grows with time.
