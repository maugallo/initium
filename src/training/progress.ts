import type { Exercise, Program, Session } from "../programs/types";

type Movement = Exercise["movement"];
export type Entry = { kg: number | null; amount: number; movement?: Movement };
export type Rest = { source: string; endsAt: number };
export type Log = {
  sessionId: string;
  started?: number;
  focus: string;
  sets: Record<string, Entry>;
  choices?: Record<string, Movement>;
  rest?: Rest;
};
// Los registros anteriores a la opción de saltear siempre son sesiones completadas.
export type SessionRecord = Log & { finished: number; skipped?: true };
export type Settings = {
  autoRest: boolean;
  duration: "min" | "mid" | "max";
  haptics: boolean;
};
export const defaults: Settings = { autoRest: true, duration: "mid", haptics: true };
export type Progress = {
  version: 1;
  cycle?: number;
  settings?: Settings;
  active: Log | null;
  history: SessionRecord[];
  reopened?: SessionRecord[];
  preferences?: Partial<Record<Movement, Movement>>;
  notes?: Partial<Record<Movement, string>>;
};

export function updateNote(progress: Progress, movement: Movement, value: string): Progress {
  const notes = { ...progress.notes };
  const text = value.trim();
  if (text) notes[movement] = text;
  else delete notes[movement];
  return { ...progress, notes };
}

export function schedule(program: Program) {
  return program.weeks.flatMap(week => week.sessions.map(session => ({ week, session })));
}

// El historial sigue en orden cronológico. El ciclo solo avanza por decisión del usuario.
export function cycleHistory(progress: Progress, length: number) {
  return progress.history.slice(((progress.cycle ?? 1) - 1) * length);
}

// Una sesión recuperada puede estar antes de otras que ya se completaron.
export function pendingSessions(progress: Progress, plan: ReturnType<typeof schedule>) {
  const recorded = new Set(cycleHistory(progress, plan.length).map(log => log.sessionId));
  const pending = plan.filter(({ session }) => !recorded.has(session.id));
  const active = pending.findIndex(({ session }) => session.id === progress.active?.sessionId);
  if (active > 0) pending.unshift(...pending.splice(active, 1));
  return pending;
}

export function undoSkip(progress: Progress, program: Program, record: SessionRecord): Progress {
  if (!record.skipped || !cycleHistory(progress, schedule(program).length).includes(record)) return progress;
  return {
    ...progress,
    history: progress.history.filter(log => log !== record),
    reopened: [...(progress.reopened ?? []), record],
  };
}

export function sessionStatus(records: SessionRecord[], sessionId: string) {
  const record = records.find(log => log.sessionId === sessionId);
  return record ? record.skipped ? "Omitido" : "Completado" : null;
}

export function nextCycle(progress: Progress, program: Program): Progress {
  const length = schedule(program).length;
  if (!length || progress.active || cycleHistory(progress, length).length !== length) return progress;
  return { ...progress, cycle: (progress.cycle ?? 1) + 1 };
}

export function updateSettings(progress: Progress, settings: Settings): Progress {
  const active = progress.active;
  return {
    ...progress,
    settings,
    active: active && !settings.autoRest ? { ...active, rest: undefined } : active,
  };
}

export function sessionStats(log: SessionRecord, session: Session) {
  const sets = Object.values(log.sets);
  return {
    exercises: session.exercises.filter(e => series(log, e).some(Boolean)).length,
    sets: sets.length,
    reps: sets.reduce((sum, entry) => sum + (entry.kg === null ? 0 : entry.amount), 0),
    seconds: sets.reduce((sum, entry) => sum + (entry.kg === null ? entry.amount : 0), 0),
    minutes: log.started === undefined || log.finished < log.started
      ? null : Math.floor((log.finished - log.started) / 60000),
  };
}

export function parseEntry(weight: string, amount: string, timed = false): Entry | null {
  const kg = timed ? null : Number(weight.replace(",", "."));
  if (!timed && (!/^\d+([.,]\d+)?$/.test(weight) || !Number.isFinite(kg))) return null;
  if (!/^\d+$/.test(amount) || !Number.isSafeInteger(Number(amount)) || Number(amount) < 1) return null;
  return { kg, amount: Number(amount) };
}

export function describe(entry: Entry) {
  return entry.kg === null ? `${entry.amount} s` : `${String(entry.kg).replace(".", ",")} kg × ${entry.amount}`;
}

function key(exercise: Exercise, index: number) {
  return `${exercise.id}:${index}`;
}

export function series(log: Log, exercise: Exercise): (Entry | undefined)[] {
  return exercise.rir.map((_, i) => log.sets[key(exercise, i)]);
}

export function selected(log: Log, exercise: Exercise): Movement {
  return log.choices?.[exercise.id] ?? exercise.movement;
}

function allowed(exercise: Exercise, movement: Movement) {
  return exercise.movement === movement || exercise.alternatives.includes(movement);
}

export function swap(log: Log, exercise: Exercise, movement: Movement): Log {
  if (!allowed(exercise, movement)) return log;
  return { ...log, choices: { ...log.choices, [exercise.id]: movement } };
}

export function preferred(progress: Progress, exercise: Exercise): Movement {
  const choice = progress.preferences?.[exercise.movement];
  return choice && allowed(exercise, choice) ? choice : exercise.movement;
}

function takeReopened(progress: Progress, session: Session, now: number) {
  const record = progress.reopened?.find(item => item.sessionId === session.id);
  if (!record) return progress;
  const reopened = progress.reopened?.filter(item => item !== record);
  // Conservamos el tiempo entrenado sin contar el intervalo en que estuvo omitida.
  const active = record.started !== undefined || record.choices || Object.keys(record.sets).length
    ? {
        sessionId: record.sessionId, sets: record.sets, focus: record.focus, choices: record.choices,
        started: now - Math.max(0, record.finished - (record.started ?? record.finished)),
      }
    : null;
  return { ...progress, active, reopened: reopened?.length ? reopened : undefined };
}

export function begin(progress: Progress, session: Session, started = Date.now()): Progress {
  if (progress.active) return progress;
  const next = takeReopened(progress, session, started);
  if (next.active) return next;
  const choices: Record<string, Movement> = {};
  for (const exercise of session.exercises) {
    const movement = preferred(progress, exercise);
    if (movement !== exercise.movement) choices[exercise.id] = movement;
  }
  return {
    ...next,
    active: { sessionId: session.id, started, focus: session.exercises[0].id, sets: {}, choices },
  };
}

export function restart(progress: Progress, session: Session, now = Date.now()): Progress {
  if (progress.active?.sessionId !== session.id) return progress;
  return begin({ ...progress, active: null }, session, now);
}

export function skipSession(progress: Progress, program: Program, session: Session, now = Date.now()): Progress {
  const plan = schedule(program);
  const [current] = pendingSessions(progress, plan);
  if (current?.session.id !== session.id || (progress.active && progress.active.sessionId !== session.id)) {
    return progress;
  }
  const next = takeReopened(progress, session, now);
  const log = next.active ?? { sessionId: session.id, focus: session.exercises[0].id, sets: {} };
  const record: SessionRecord = { ...log, skipped: true, finished: now };
  delete record.rest;
  return { ...next, active: null, history: [...progress.history, record] };
}

export function changeMovement(progress: Progress, exercise: Exercise, movement: Movement, remember: boolean): Progress {
  if (!progress.active || !allowed(exercise, movement)) return progress;
  const active = swap(progress.active, exercise, movement);
  if (!remember) return { ...progress, active };
  const preferences = { ...progress.preferences };
  if (movement === exercise.movement) delete preferences[exercise.movement];
  else preferences[exercise.movement] = movement;
  return { ...progress, active, preferences };
}

export function movementHistory(history: SessionRecord[], program: Program) {
  const plan = schedule(program);
  const byId = new Map(plan.map(item => [item.session.id, item]));
  const groups = new Map<Movement, { cycle: number; week: number; finished: number; entries: Entry[] }[]>();
  for (let i = history.length - 1; i >= 0; i--) {
    const log = history[i];
    const { session, week } = byId.get(log.sessionId)!;
    const rows = new Map<Movement, Entry[]>();
    for (const exercise of session.exercises) {
      for (const entry of series(log, exercise)) {
        if (!entry) continue;
        const id = entry.movement ?? exercise.movement;
        const entries = rows.get(id) ?? [];
        entries.push(entry);
        rows.set(id, entries);
      }
    }
    for (const [movement, entries] of rows) {
      const records = groups.get(movement) ?? [];
      records.push({ cycle: Math.floor(i / plan.length) + 1, week: week.number, finished: log.finished, entries });
      groups.set(movement, records);
    }
  }
  return groups;
}

export function previous(history: SessionRecord[], program: Program, exercise: Exercise, movement = exercise.movement) {
  const sessions = schedule(program);
  for (let i = history.length - 1; i >= 0; i--) {
    const log = history[i];
    const session = sessions.find(item => item.session.id === log.sessionId)?.session;
    for (const match of session?.exercises ?? []) {
      const entries = series(log, match).map(entry =>
        (entry?.movement ?? match.movement) === movement ? entry : undefined);
      if (entries.some(Boolean)) return entries;
    }
  }
  return [];
}

export function restSeconds(range: string, duration: Settings["duration"] = "mid") {
  const [low, high = low] = range.replace(/\s*min$/, "").split(/[-–]/).map(Number);
  if (duration === "min") return low * 60;
  if (duration === "max") return high * 60;
  return Math.round((low + high) * 30);
}

export function remaining(rest: Rest, now: number) {
  return Math.max(0, Math.ceil((rest.endsAt - now) / 1000));
}

export function adjustRest(log: Log, seconds: number, now: number): Log {
  if (!log.rest) return log;
  const endsAt = log.rest.endsAt + seconds * 1000;
  return { ...log, rest: seconds && endsAt > now ? { ...log.rest, endsAt } : undefined };
}

export function editSet(log: Log, exercise: Exercise, index: number, value: Entry | null, now = Date.now(), settings = defaults): Log {
  const sets = { ...log.sets };
  const source = key(exercise, index);
  const saved = sets[source];
  let rest = log.rest;
  if (value) {
    // Los registros anteriores a las sustituciones corresponden siempre al principal.
    const movement = saved ? saved.movement ?? exercise.movement : selected(log, exercise);
    sets[source] = { ...value, movement };
    if (!saved) rest = settings.autoRest
      ? { source, endsAt: now + restSeconds(exercise.rest, settings.duration) * 1000 }
      : undefined;
  } else {
    delete sets[source];
    if (rest?.source === source) rest = undefined;
  }
  return { ...log, sets, rest };
}

export function canFinish(session: Session, log: Log) {
  return session.id === log.sessionId && session.exercises.every(exercise => {
    const entries = series(log, exercise);
    return entries.every(Boolean) || (exercise.optional && !entries.some(Boolean));
  });
}

export function finish(progress: Progress, session: Session, finished: number): Progress {
  if (!progress.active || !canFinish(session, progress.active)) return progress;
  return {
    ...progress,
    active: null,
    history: [...progress.history, { ...progress.active, rest: undefined, finished }],
  };
}

// Un formato desconocido o una sesión incompatible no debe reemplazarse por datos vacíos.
export function restore(raw: string | null, program: Program): Progress {
  if (raw === null) return { version: 1, active: null, history: [] };
  const data: Progress = JSON.parse(raw);
  const plan = schedule(program);
  const offset = ((data.cycle ?? 1) - 1) * plan.length;
  const byId = new Map(plan.map(({ session }) => [session.id, session]));
  function valid(log: Log, session?: Session) {
    if (!session || log.sessionId !== session.id || !session.exercises.some(e => e.id === log.focus)) return false;
    if (log.started !== undefined && !Number.isFinite(log.started)) return false;
    if (!log.sets || typeof log.sets !== "object" || Array.isArray(log.sets)) return false;
    if (log.rest !== undefined && (!Number.isSafeInteger(log.rest.endsAt) || typeof log.rest.source !== "string"
      || !Object.prototype.hasOwnProperty.call(log.sets, log.rest.source))) return false;
    if (log.choices !== undefined && (!log.choices || typeof log.choices !== "object" || Array.isArray(log.choices)
      || !Object.entries(log.choices).every(([id, movement]) =>
        session.exercises.some(e => e.id === id && allowed(e, movement))))) return false;
    return Object.entries(log.sets).every(([id, entry]) =>
      session.exercises.some(e => e.rir.some((_, i) => key(e, i) === id)
        && (entry.movement === undefined || allowed(e, entry.movement))
        && (e.timed ? entry.kg === null : entry.kg !== null && Number.isFinite(entry.kg) && entry.kg >= 0)
        && Number.isSafeInteger(entry.amount) && entry.amount > 0));
  }
  function validRecord(log: SessionRecord) {
    const session = byId.get(log.sessionId);
    return !!session && valid(log, session) && Number.isFinite(log.finished)
      && Number.isFinite(new Date(log.finished).getTime()) && log.rest === undefined
      && (log.skipped === true || (log.skipped === undefined && canFinish(session, log)));
  }

  // Cada día aparece una sola vez por ciclo, aunque se haya entrenado fuera de orden.
  function validOrder() {
    const seen = new Set<string>();
    for (let i = 0; i < data.history.length; i++) {
      const id = data.history[i].sessionId;
      if (seen.has(id)) return false;
      seen.add(id);
      if (i < offset && seen.size === plan.length) seen.clear();
    }
    const pending = [...(data.reopened ?? []), ...(data.active ? [data.active] : [])];
    for (const log of pending) {
      if (seen.has(log.sessionId)) return false;
      seen.add(log.sessionId);
    }
    return plan.slice(0, seen.size).every(({ session }) => seen.has(session.id));
  }

  if (data.version !== 1 || !Array.isArray(data.history)
    || (data.cycle !== undefined && !Number.isSafeInteger(data.cycle))
    || offset < 0 || offset > data.history.length || data.history.length > offset + plan.length
    || (data.settings !== undefined && (!data.settings || typeof data.settings.haptics !== "boolean"
      || typeof data.settings.autoRest !== "boolean" || !["min", "mid", "max"].includes(data.settings.duration)))
    || (data.notes !== undefined && (!data.notes || typeof data.notes !== "object"
      || Array.isArray(data.notes) || !Object.values(data.notes).every(note => typeof note === "string")))
    || (data.preferences !== undefined && (!data.preferences || typeof data.preferences !== "object"
      || Array.isArray(data.preferences) || !Object.entries(data.preferences).every(([id, choice]) =>
        plan.some(({ session }) => session.exercises.some(e => e.movement === id && allowed(e, choice))))))
    || !data.history.every(validRecord)
    || (data.reopened !== undefined && (!Array.isArray(data.reopened)
      || !data.reopened.every(log => log.skipped === true && validRecord(log))))
    || (data.active !== null && ("skipped" in data.active || "finished" in data.active
      || !valid(data.active, byId.get(data.active.sessionId))))
    || !validOrder()) {
    throw new Error("Registro incompatible");
  }
  return data;
}

export function createBackup(progress: Progress, program: Program, exportedAt = Date.now()) {
  return JSON.stringify({ format: "initium", version: 1, programId: program.id, exportedAt, progress });
}

export function readBackup(raw: string, program: Program) {
  const copy: { format?: unknown; version?: unknown; programId?: unknown; exportedAt?: unknown; progress?: unknown } = JSON.parse(raw);
  if (copy?.format !== "initium" || copy.version !== 1 || copy.programId !== program.id
    || typeof copy.exportedAt !== "number" || !Number.isSafeInteger(copy.exportedAt) || !Number.isFinite(new Date(copy.exportedAt).getTime())
    || !copy.progress || typeof copy.progress !== "object") {
    throw new Error("Copia incompatible");
  }
  const progress = restore(JSON.stringify(copy.progress), program);
  return { progress, exportedAt: copy.exportedAt };
}
