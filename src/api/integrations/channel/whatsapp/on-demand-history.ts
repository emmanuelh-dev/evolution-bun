// Este flujo sólo recupera hechos históricos. No pasa por la recepción en vivo.
export type HistoryResult = { status: 'received' | 'pending' | 'unavailable'; messageCount?: number };
type HistoryKey = {
  remoteJid?: string | null;
  remoteJidAlt?: string | null;
  id?: string | null;
  fromMe?: boolean | null;
};
type Anchor = { key: HistoryKey; timestamp: number };
type HistoryTarget = { jids: Set<string>; anchor: Anchor };
type Socket = { fetchMessageHistory: (count: number, key: HistoryKey, timestamp: number) => Promise<string> };
type HistoryRecord = { key?: HistoryKey | null; messageTimestamp?: unknown; message?: object | null };
type Pending = {
  jid: string;
  socket: Socket;
  expires: number;
  target?: HistoryTarget;
  processing: boolean;
  finish: (result: HistoryResult) => void;
};

export const individualJID = (jid: unknown): jid is string =>
  typeof jid === 'string' && /^\d{1,40}@(s\.whatsapp\.net|lid)$/.test(jid);

export async function resolveHistoryJIDs(jid: string, peers: (jid: string) => Promise<string[]>) {
  if (!individualJID(jid)) return undefined;
  const others = [...new Set(await peers(jid))].filter((other) => other !== jid);
  if (!others.length) return new Set([jid]);
  const [other] = others;
  if (others.length !== 1 || !individualJID(other) || jid.endsWith('@lid') === other.endsWith('@lid')) return undefined;
  const reverse = [...new Set(await peers(other))].filter((peer) => peer !== other);
  if (reverse.length !== 1 || reverse[0] !== jid) return undefined;
  return new Set([jid, other]);
}

export function validHistoryKey(key: HistoryKey | null | undefined, jids: Set<string>): key is HistoryKey {
  return (
    !!key &&
    individualJID(key.remoteJid) &&
    jids.has(key.remoteJid) &&
    (!key.remoteJidAlt || (individualJID(key.remoteJidAlt) && jids.has(key.remoteJidAlt))) &&
    typeof key.fromMe === 'boolean' &&
    typeof key.id === 'string' &&
    !!key.id.trim() &&
    key.id.length <= 256
  );
}

export function historyTimestamp(value: unknown): number {
  if (typeof value === 'object' && value !== null && 'toNumber' in value && typeof value.toNumber === 'function')
    value = value.toNumber();
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1230768000 ? value : NaN;
}

const unavailable = (): HistoryResult => ({ status: 'unavailable' });
const waiting = (): HistoryResult => ({ status: 'pending' });

export class OnDemandHistory {
  private pending?: Pending;

  constructor(
    private readonly waitMs = 10000,
    private readonly expireMs = 15000,
  ) {}

  async request(jid: string, socket: Socket, load: () => Promise<HistoryTarget | undefined>): Promise<HistoryResult> {
    if (!individualJID(jid)) return unavailable();
    if (this.pending && (this.pending.processing || Date.now() < this.pending.expires)) return waiting();
    let finish: Pending['finish'];
    const completion = new Promise<HistoryResult>((resolve) => {
      finish = resolve;
    });
    const pending: Pending = { jid, socket, expires: Date.now() + this.expireMs, processing: false, finish: finish! };
    this.pending = pending;
    const fail = () => {
      if (this.pending === pending && !pending.processing) {
        this.pending = undefined;
        pending.finish(unavailable());
      }
    };
    void (async () => {
      try {
        const target = await load();
        if (this.pending !== pending || Date.now() >= pending.expires) return;
        if (
          !target ||
          !target.jids.has(jid) ||
          !validHistoryKey(target.anchor.key, target.jids) ||
          !Number.isFinite(historyTimestamp(target.anchor.timestamp))
        )
          return fail();
        pending.target = target;
        // El ID que retorna el socket no tiene correlación documentada con
        // peerDataRequestSessionId. No se utiliza como autorización.
        await socket.fetchMessageHistory(50, target.anchor.key, target.anchor.timestamp);
      } catch {
        fail();
      }
    })();
    let timer: ReturnType<typeof setTimeout>;
    try {
      return await Promise.race([
        completion,
        new Promise<HistoryResult>((resolve) => {
          timer = setTimeout(() => resolve(waiting()), this.waitMs);
        }),
      ]);
    } finally {
      clearTimeout(timer!);
    }
  }

  async receive<T extends HistoryRecord>(messages: T[], socket: Socket, persist: (messages: T[]) => Promise<number>) {
    const pending = this.pending;
    if (
      !pending?.target ||
      pending.socket !== socket ||
      pending.processing ||
      Date.now() >= pending.expires ||
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 50
    )
      return;
    const { jids, anchor } = pending.target;
    const unique = new Map<string, T>();
    for (const message of messages) {
      if (
        !message ||
        !validHistoryKey(message.key, jids) ||
        !message.message ||
        typeof message.message !== 'object' ||
        !Object.keys(message.message).length ||
        !Number.isFinite(historyTimestamp(message.messageTimestamp)) ||
        historyTimestamp(message.messageTimestamp) >= anchor.timestamp ||
        message.key.id === anchor.key.id
      )
        return;
      const id = message.key.id!;
      const prior = unique.get(id);
      if (
        prior &&
        (prior.key!.fromMe !== message.key.fromMe ||
          historyTimestamp(prior.messageTimestamp) !== historyTimestamp(message.messageTimestamp) ||
          JSON.stringify(prior.message) !== JSON.stringify(message.message))
      )
        return;
      if (!prior) unique.set(id, message);
    }
    pending.processing = true;
    try {
      const count = await persist([...unique.values()]);
      pending.finish({ status: 'received', messageCount: count });
    } catch {
      pending.finish(unavailable());
    } finally {
      if (this.pending === pending) this.pending = undefined;
    }
  }
}
