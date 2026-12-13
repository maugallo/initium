import test from "node:test";
import assert from "node:assert/strict";
import { minMax } from "../src/programs/min-max.ts";
import { movements, perDumbbell } from "../src/programs/movements.ts";
import {
  canFinish, editSet, finish, parseEntry, previous, restore, schedule, series,
  selected, swap, adjustRest, remaining, restSeconds,
  begin, changeMovement, preferred, movementHistory,
  cycleHistory, nextCycle, sessionStats, defaults, updateSettings, updateNote,
  createBackup, readBackup, restart, skipSession, sessionStatus, undoSkip, pendingSessions,
} from "../src/training/progress.ts";
import { techniques } from "../src/training/techniques.ts";
import { rowScrollTarget } from "../src/training/row-scroll.ts";
import { warmupCount, drops, warmupRows, workingWeight } from "../src/training/loads.ts";

const plan = schedule(minMax);
const first = plan[0].session;

test("deshacer una omisión conserva el avance y excluye la pausa del tiempo entrenado", () => {
  const exercise = first.exercises[0];
  const variant = exercise.alternatives[0];
  const initial = begin(restore(null, minMax), first, 1000);
  const partial = changeMovement(initial, exercise, variant, false);
  partial.active = editSet(partial.active, exercise, 0, { kg: 25, amount: 7 }, 2000);
  partial.active.focus = first.exercises[1].id;
  const skipped = skipSession(partial, minMax, first, 4000);
  const undone = undoSkip(skipped, minMax, skipped.history[0]);
  assert.equal(undone.history.length, 0);
  assert.equal(sessionStatus(undone.history, first.id), null);
  assert.equal(undoSkip(undone, minMax, skipped.history[0]), undone);
  const { progress } = readBackup(createBackup(undone, minMax), minMax);
  const resumed = begin(progress, first, 100000);
  assert.equal(resumed.active.started, 97000);
  assert.equal(resumed.active.focus, partial.active.focus);
  assert.equal(resumed.active.rest, undefined);
  assert.equal(selected(resumed.active, exercise), variant);
  assert.deepEqual(resumed.active.sets, partial.active.sets);
  assert.equal(resumed.reopened, undefined);
  const again = skipSession(progress, minMax, first, 100000);
  assert.deepEqual(again.history[0].sets, partial.active.sets);
  assert.equal(again.reopened, undefined);
});

test("recuperar un día anterior respeta la sesión en curso y las completadas después", () => {
  const second = plan[1].session;
  const skipped = skipSession(restore(null, minMax), minMax, first);
  const working = begin(skipped, second);
  for (const exercise of second.exercises) {
    if (exercise.optional) continue;
    for (const i of exercise.rir.keys()) {
      working.active = editSet(working.active, exercise, i, { kg: exercise.timed ? null : 25, amount: 8 });
    }
  }
  const undone = undoSkip(working, minMax, working.history[0]);
  assert.equal(undone.active, working.active);
  const reloaded = restore(JSON.stringify(undone), minMax);
  assert.deepEqual(pendingSessions(reloaded, plan).slice(0, 2), [plan[1], plan[0]]);
  const finished = finish(reloaded, second, Date.now());
  const next = restore(JSON.stringify(finished), minMax);
  assert.equal(undoSkip(next, minMax, next.history[0]), next);
  assert.equal(sessionStatus(next.history, second.id), "Completado");
  assert.equal(movementHistory(next.history, minMax).get(second.exercises[0].movement)[0].entries[0].kg, 25);
  assert.deepEqual(pendingSessions(next, plan).slice(0, 2), [plan[0], plan[2]]);
  const reskipped = skipSession(next, minMax, first);
  assert.equal(pendingSessions(restore(JSON.stringify(reskipped), minMax), plan)[0], plan[2]);
  assert.throws(() => restore(JSON.stringify({ ...next, reopened: [...next.reopened, ...next.reopened] }), minMax));
  assert.throws(() => restore(JSON.stringify({ ...next, history: [...next.history, ...next.history] }), minMax));
});

test("deshacer cruza semanas, reabre el cierre del ciclo y respeta ciclos anteriores", () => {
  let end = restore(null, minMax);
  for (const { session } of plan) end = skipSession(end, minMax, session);
  const last = end.history.at(-1);
  const reopened = undoSkip(end, minMax, last);
  assert.equal(pendingSessions(reopened, plan)[0], plan.at(-1));
  assert.equal(nextCycle(reopened, minMax), reopened);
  const earlier = undoSkip(reopened, minMax, reopened.history[3]);
  const loaded = restore(JSON.stringify(earlier), minMax);
  assert.deepEqual(pendingSessions(loaded, plan), [plan[3], plan.at(-1)]);
  assert.equal(movementHistory(loaded.history, minMax).size, 0);
  const next = skipSession(nextCycle(end, minMax), minMax, first);
  assert.equal(undoSkip(next, minMax, end.history[0]), next);
  const current = undoSkip(next, minMax, next.history.at(-1));
  assert.deepEqual(current.history, end.history);
  assert.equal(pendingSessions(restore(JSON.stringify(current), minMax), plan)[0], plan[0]);
});

test("reiniciar afecta solo la sesión abierta y recupera las preferencias desde ahora", () => {
  const before = skipSession(restore(null, minMax), minMax, first, 100);
  const session = plan[1].session;
  const exercise = session.exercises.find(item => item.alternatives.length);
  const variant = exercise.alternatives[0];
  let progress = begin(before, session, 200);
  progress = updateNote(progress, variant, "Altura 4");
  progress = changeMovement(progress, exercise, variant, true);
  progress = changeMovement(progress, exercise, exercise.movement, false);
  progress.active = editSet({ ...progress.active, focus: session.exercises[2].id }, exercise, 0, { kg: 25, amount: 8 }, 300);
  const fresh = restart(progress, session, 400);
  assert.equal(fresh.active.started, 400);
  assert.equal(fresh.active.focus, session.exercises[0].id);
  assert.deepEqual(fresh.active.sets, {});
  assert.equal(fresh.active.rest, undefined);
  assert.equal(selected(fresh.active, exercise), variant);
  assert.equal(fresh.notes[variant], "Altura 4");
  assert.deepEqual(fresh.history, before.history);
  assert.equal(restart(before, first), before);
  assert.equal(restart(progress, first), progress);
  assert.ok(progress.active.rest);
  assert.deepEqual(restore(JSON.stringify(fresh), minMax), fresh);
});

test("omitir avanza solo el día previsto y conserva las series reales con su variante", () => {
  const blank = restore(null, minMax);
  const exercise = first.exercises[0];
  const variant = exercise.alternatives[0];
  const current = changeMovement(begin(blank, first, 100), exercise, variant, false);
  current.active = editSet(current.active, exercise, 0, { kg: 20, amount: 10 }, 200);
  assert.equal(skipSession(current, minMax, plan[1].session), current);
  const next = skipSession(current, minMax, first, 300);
  assert.equal(next.active, null);
  assert.equal(next.history[0].finished, 300);
  assert.equal(next.history[0].rest, undefined);
  assert.equal(sessionStatus(next.history, first.id), "Omitido");
  assert.equal(sessionStatus(next.history, plan[1].session.id), null);
  assert.equal(previous(next.history, minMax, exercise, variant)[0].kg, 20);
  assert.equal(movementHistory(next.history, minMax).get(variant)[0].week, 1);
  assert.equal(skipSession(next, minMax, first), next);
  assert.throws(() => restore(JSON.stringify({ ...next, history: [{ ...next.history[0], skipped: "true" }] }), minMax));
  assert.throws(() => restore(JSON.stringify({ ...next, history: [{ ...next.history[0], skipped: undefined }] }), minMax));
});

test("completar después de omitir mantiene la semana y el día correctos al recuperar una copia", () => {
  const second = plan[1].session;
  const before = skipSession(restore(null, minMax), minMax, first);
  const inProgress = begin(before, second);
  for (const exercise of second.exercises) {
    if (exercise.optional) continue;
    for (const i of exercise.rir.keys()) {
      inProgress.active = editSet(inProgress.active, exercise, i, { kg: exercise.timed ? null : 20, amount: 8 });
    }
  }
  const saved = finish(inProgress, second, Date.now());
  const { progress } = readBackup(createBackup(saved, minMax), minMax);
  const records = cycleHistory(progress, plan.length);
  assert.equal(sessionStatus(records, first.id), "Omitido");
  assert.equal(sessionStatus(records, second.id), "Completado");
  assert.equal(plan[records.length].session, plan[2].session);
  assert.equal(movementHistory(progress.history, minMax).get(second.exercises[0].movement)[0].week, 1);
});

test("el último día omitido cambia de semana y el último del ciclo permite empezar otro", () => {
  let progress = restore(null, minMax);
  for (const { session } of plan) {
    progress = skipSession(progress, minMax, session);
    if (progress.history.length === 4) assert.equal(plan[cycleHistory(progress, plan.length).length].week.number, 2);
  }
  const end = restore(JSON.stringify(progress), minMax);
  assert.equal(end.history.length, 48);
  assert.equal(end.history.filter(record => !record.skipped).length, 0);
  assert.equal(movementHistory(end.history, minMax).size, 0);
  assert.equal(skipSession(end, minMax, first), end);
  const fresh = nextCycle(end, minMax);
  assert.equal(fresh.cycle, 2);
  assert.equal(cycleHistory(fresh, plan.length).length, 0);
  assert.equal(skipSession(fresh, minMax, first).history.length, 49);
});

test("la copia incluye la sesión activa y rechaza archivos ajenos o inconsistentes", () => {
  const previousDay = skipSession(restore(null, minMax), minMax, first, 100);
  const session = plan[1].session;
  const exercise = session.exercises.find(item => item.alternatives.length);
  const variant = exercise.alternatives[0];
  let progress = changeMovement(begin(previousDay, session, 200), exercise, variant, true);
  progress = updateNote(progress, variant, "Altura 4 · posición cómoda");
  progress = updateSettings(progress, { ...defaults, duration: "max" });
  progress.active = editSet(progress.active, exercise, 0, { kg: 22.5, amount: 7 }, 300);
  const raw = createBackup(progress, minMax, 400);
  const copy = JSON.parse(raw);
  assert.deepEqual(readBackup(raw, minMax), { progress: JSON.parse(JSON.stringify(progress)), exportedAt: 400 });
  for (const bad of [null, {}, { ...copy, programId: "otra" }, { ...copy, version: 2 }, { ...copy, progress: null },
    { ...copy, progress: { ...progress, active: { ...progress.active, sessionId: first.id } } },
    { ...copy, progress: { ...progress, active: { ...progress.active, skipped: true } } },
    { ...copy, progress: { ...progress, history: [] } }]) {
    assert.throws(() => readBackup(JSON.stringify(bad), minMax));
  }
  assert.throws(() => readBackup(raw.slice(0, -1), minMax));
});

test("el teclado deja visible la fila y pasar a reps no vuelve a desplazarla", () => {
  assert.equal(rowScrollTarget(0, 690, 510, 72), 0);
  const scrolled = rowScrollTarget(0, 350, 510, 72);
  assert.equal(scrolled, 256);
  assert.equal(rowScrollTarget(scrolled, 350, 510, 72), scrolled);
  assert.equal(rowScrollTarget(scrolled, 245, 510, 72), 361);
  assert.equal(rowScrollTarget(361, 350, 510, 72), 361);
});

test("el scroll recupera el calentamiento y reduce el margen si hay poco espacio", () => {
  assert.equal(rowScrollTarget(330, 320, 210, 48), 186);
  assert.equal(rowScrollTarget(220, 320, 10, 48), 0);
  assert.equal(rowScrollTarget(0, 80, 310, 72), 306);
  assert.equal(rowScrollTarget(0, 0, 310, 72), 0);
});

test("la nota se guarda por variante sin cambiar la sesión ni las notas anteriores", () => {
  const exercise = first.exercises.find(e => e.alternatives.length);
  const main = exercise.movement;
  const variant = exercise.alternatives[0];
  const original = begin(restore(null, minMax), first);
  const noted = updateNote(original, main, "  Asiento en 4  ");
  assert.equal(original.notes, undefined);
  assert.equal(noted.active, original.active);
  const changed = changeMovement(noted, exercise, variant, true);
  assert.equal(changed.notes[variant], undefined);
  const saved = updateNote(changed, variant, "Agarre neutro");
  const loaded = restore(JSON.stringify(saved), minMax);
  assert.equal(loaded.notes[selected(loaded.active, exercise)], "Agarre neutro");
  const today = changeMovement(loaded, exercise, main, false);
  assert.equal(today.notes[selected(today.active, exercise)], "Asiento en 4");
  const edited = updateNote(today, main, "Asiento en 5");
  assert.equal(edited.notes[main], "Asiento en 5");
  assert.deepEqual(updateNote(edited, main, " \n ").notes, { [variant]: "Agarre neutro" });
  assert.equal(edited.notes[main], "Asiento en 5");
  assert.throws(() => restore(JSON.stringify({ ...loaded, notes: { [main]: 42 } }), minMax));
});

test("el glosario cubre todas las técnicas de intensidad del programa", () => {
  for (const { session } of plan) {
    for (const { technique } of session.exercises) {
      if (technique) assert.ok(techniques[technique]?.trim(), technique);
    }
  }
});

function start(session) {
  return { sessionId: session.id, focus: session.exercises[0].id, sets: {} };
}

test("el resumen distingue segundos, repeticiones y series opcionales omitidas", () => {
  const session = plan[3].session;
  const log = { ...start(session), started: 1000, finished: 2710000,
    sets: { "D4.1:0": { kg: 20, amount: 8 }, "D4.1:1": { kg: 20, amount: 6 },
      "D4.9:0": { kg: null, amount: 30 }, "D4.9:1": { kg: null, amount: 20 } } };
  assert.deepEqual(sessionStats(log, session), { minutes: 45, exercises: 2, sets: 4, reps: 14, seconds: 50 });
  const old = { ...log, started: undefined, sets: { "D4.1:0": log.sets["D4.1:0"] } };
  assert.deepEqual(sessionStats(old, session), { minutes: null, exercises: 1, sets: 1, reps: 8, seconds: 0 });
});

test("los ajustes del reloj se conservan y desactivarlo cancela el descanso pendiente", () => {
  const initial = begin(restore(null, minMax), first, 1000);
  const entry = parseEntry("20", "8");
  const exercise = first.exercises[0];
  for (const [duration, seconds] of [["min", 60], ["mid", 90], ["max", 120]]) {
    const log = editSet(initial.active, exercise, 0, entry, 2000, { ...defaults, duration });
    assert.equal(remaining(log.rest, 2000), seconds);
  }
  const active = editSet(initial.active, exercise, 0, entry);
  const off = updateSettings({ ...initial, active }, { autoRest: false, haptics: false, duration: "max" });
  const restored = restore(JSON.stringify(off), minMax);
  assert.deepEqual(restored.settings, off.settings);
  assert.equal(restored.active.rest, undefined);
  assert.deepEqual(restored.active.sets, active.sets);
  assert.equal(editSet(restored.active, exercise, 1, entry, 3000, restored.settings).rest, undefined);
});

test("solo un ciclo completo habilita el siguiente y conserva el historial y las cargas", () => {
  let progress = restore(null, minMax);
  const exercise = first.exercises[0];
  const variant = exercise.alternatives[0];
  assert.equal(nextCycle(progress, minMax), progress);
  for (let cycle = 1; cycle <= 2; cycle++) {
    for (const [index, { session }] of plan.entries()) {
      progress = begin(progress, session, 1000);
      if (!index && cycle === 1) {
        progress = changeMovement(progress, exercise, variant, true);
        progress = updateSettings(progress, { ...defaults, haptics: false });
      }
      assert.equal(nextCycle(progress, minMax), progress);
      for (const item of session.exercises) {
        if (item.optional) continue;
        for (const i of item.rir.keys()) {
          progress.active = editSet(progress.active, item, i, { kg: 20 * cycle, amount: 8 });
        }
      }
      progress = finish(progress, session, 9000);
    }
    assert.equal(cycleHistory(progress, plan.length).length, 48);
    const completed = restore(JSON.stringify(progress), minMax);
    const next = restore(JSON.stringify(nextCycle(completed, minMax)), minMax);
    assert.equal(next.cycle, cycle + 1);
    assert.equal(next.settings.haptics, false);
    assert.equal(nextCycle(next, minMax), next);
    assert.equal(cycleHistory(next, plan.length).length, 0);
    assert.deepEqual(next.history, completed.history);
    assert.equal(selected(begin(next, first).active, exercise), variant);
    assert.equal(previous(next.history, minMax, exercise, variant)[0].kg, cycle * 20);
    const records = movementHistory(next.history, minMax).get(variant);
    assert.equal(records[0].cycle, cycle);
    assert.equal(records.at(-1).cycle, 1);
    progress = next;
  }
  assert.throws(() => restore(JSON.stringify({ ...progress, cycle: 4 }), minMax));
});

test("el calentamiento usa la tabla del programa y el peso de trabajo", () => {
  assert.equal(warmupCount("0-1"), 1);
  assert.equal(warmupCount("1-2"), 2);
  assert.equal(warmupCount("2-3"), 3);
  assert.equal(warmupCount("2–4"), 4);
  assert.equal(warmupCount("1"), 1);
  assert.equal(warmupCount("0"), 0);
  assert.deepEqual(warmupRows(0, "40"), []);
  assert.deepEqual(warmupRows(1, "12,5"), [{ percent: 60, kg: 7.5, reps: "6–10" }]);
  assert.deepEqual(warmupRows(2, "40"), [
    { percent: 50, kg: 20, reps: "6–10" },
    { percent: 70, kg: 28, reps: "4–6" },
  ]);
  assert.deepEqual(warmupRows(3, "40").map(row => row.kg), [18, 26, 34]);
  assert.deepEqual(warmupRows(4, "40").map(row => row.kg), [18, 24, 30, 34]);
  for (const text of ["", "0", "-10", "4,2,5"]) assert.equal(warmupRows(1, text)[0].kg, null);
  assert.equal(workingWeight([], [undefined, { kg: 40 }]), "40");
  assert.equal(workingWeight([{ kg: 32.5 }], [{ kg: 40 }]), "32,5");
  assert.deepEqual(drops("40"), [30, 22.5]);
  assert.deepEqual(drops(""), [null, null]);
});

test("Solo hoy conserva la elección de Desde ahora incluso después de reabrir", () => {
  const exercise = first.exercises[0];
  const [second, third] = exercise.alternatives;
  const initial = begin(restore(null, minMax), first);
  const permanent = changeMovement(initial, exercise, third, true);
  assert.equal(selected(permanent.active, exercise), third);
  assert.equal(preferred(permanent, exercise), third);
  const once = changeMovement(permanent, exercise, second, false);
  const restored = restore(JSON.stringify(once), minMax);
  assert.equal(selected(restored.active, exercise), second);
  assert.equal(preferred(restored, exercise), third);
  const next = begin({ ...restored, active: null }, plan[4].session);
  assert.equal(selected(next.active, plan[4].session.exercises[0]), third);
});

test("una variante preferida se aplica en otro día por movimiento y se puede quitar", () => {
  const calves = first.exercises[5];
  const lower = plan[2].session;
  const later = lower.exercises[4];
  const alternative = calves.alternatives[0];
  const initial = begin(restore(null, minMax), first);
  const changed = changeMovement(initial, calves, alternative, true);
  const stored = restore(JSON.stringify(changed), minMax);
  assert.equal(preferred(stored, later), alternative);
  assert.equal(selected(begin({ ...stored, active: null }, lower).active, later), alternative);
  const today = changeMovement(stored, calves, calves.movement, false);
  assert.equal(selected(today.active, calves), calves.movement);
  assert.equal(preferred(today, later), alternative);
  const cleared = changeMovement(today, calves, calves.movement, true);
  assert.equal(preferred(cleared, later), later.movement);
  assert.equal(preferred(initial, calves), calves.movement);
  assert.equal(changeMovement(initial, calves, "dead-hang", true), initial);
  assert.throws(() => restore(JSON.stringify({ ...stored, preferences: { [calves.movement]: "dead-hang" } }), minMax));
});

test("el historial agrupa por movimiento real, incluso con series mixtas y registros antiguos", () => {
  const history = [
    { ...start(first), finished: 1, sets: {
      "D1.1:0": { kg: 40, amount: 8 }, "D1.1:1": { movement: "seated-leg-curl", kg: 30, amount: 6 },
      "D1.6:0": { kg: 20, amount: 8 },
    } },
    { ...start(plan[1].session), finished: 2 },
    { ...start(plan[2].session), finished: 3, sets: { "D3.5:0": { kg: 25, amount: 10 } } },
  ];
  const records = movementHistory(history, minMax);
  assert.equal(records.get("lying-leg-curl")[0].entries.length, 1);
  assert.equal(records.get("seated-leg-curl")[0].entries[0].kg, 30);
  assert.deepEqual(records.get("standing-calf-raise").map(r => r.entries[0].kg), [25, 20]);
});

test("48 sesiones y 324 prescripciones con fichas y RIR", () => {
  assert.equal(plan.length, 48);
  assert.equal(new Set(plan.map(item => item.session.id)).size, 48);
  assert.equal(plan.flatMap(item => item.session.exercises).length, 324);
  for (const { week, session } of plan) {
    for (const item of session.exercises) {
      for (const id of [item.movement, ...item.alternatives]) {
        assert.ok(movements[id].name && movements[id].original);
        assert.match(movements[id].video, /^https:\/\/youtu\.be\/[\w-]{11}$/);
      }
      assert.ok(item.rir.length === 1 || item.rir.length === 2);
      assert.ok(restSeconds(item.rest) > 0);
      if (week.number < 8) assert.equal(item.technique, undefined);
    }
  }
  assert.deepEqual(plan[24].session.exercises, first.exercises);
  assert.equal(plan[29].session.exercises[3].technique, "Isométrico 30 s");
});

test("las sustituciones separan cargas por serie y no modifican el plan", () => {
  const press = first.exercises[2];
  const db = "db-incline-press";
  const initial = start(first);
  assert.equal(swap(initial, press, "dead-hang"), initial);
  const bar = editSet(initial, press, 0, parseEntry("50", "8"));
  const changed = swap(bar, press, db);
  const mixed = editSet(changed, press, 1, parseEntry("20", "7"));
  const edited = editSet(mixed, press, 0, parseEntry("55", "7"));
  const progress = { ...restore(null, minMax), active: edited };
  const restored = restore(JSON.stringify(progress), minMax).active;
  assert.equal(selected(restored, press), db);
  assert.equal(selected(initial, press), "barbell-incline-press");
  assert.ok(perDumbbell(db));
  assert.equal(perDumbbell(press.movement), false);
  assert.deepEqual(series(restored, press).map(s => s.movement), [press.movement, db]);
  const history = [{ ...restored, finished: 1 }];
  assert.deepEqual(previous(history, minMax, press).map(s => s?.kg), [55, undefined]);
  assert.deepEqual(previous(history, minMax, press, db).map(s => s?.kg), [undefined, 20]);
  assert.deepEqual(previous(history, minMax, press, press.alternatives[0]), []);
  assert.throws(() => restore(JSON.stringify({ ...progress, active: { ...edited, choices: { [press.id]: "dead-hang" } } }), minMax));
});

test("una serie previa a las sustituciones conserva su ejercicio al editarla", () => {
  const exercise = first.exercises[0];
  const before = { ...start(first), sets: { "D1.1:0": { kg: 25, amount: 8 } } };
  const restored = restore(JSON.stringify({ version: 1, active: before, history: [] }), minMax);
  const changed = swap(restored.active, exercise, exercise.alternatives[0]);
  const edited = editSet(changed, exercise, 0, parseEntry("30", "8"));
  assert.equal(series(edited, exercise)[0].movement, exercise.movement);
  assert.equal(edited.rest, undefined);
});

test("el descanso se recupera por hora de fin, se ajusta y se puede omitir", () => {
  assert.deepEqual(["1-2 min", "2-3 min", "3-5 min"].map(restSeconds), [90, 150, 240]);
  const exercise = first.exercises[0];
  const saved = editSet(start(first), exercise, 0, parseEntry("30", "8"), 1000);
  const restored = restore(JSON.stringify({ version: 1, active: saved, history: [] }), minMax).active;
  assert.equal(remaining(restored.rest, 11000), 80);
  const plus = adjustRest(restored, 15, 11000);
  assert.equal(remaining(plus.rest, 11000), 95);
  assert.equal(remaining(adjustRest(plus, -15, 11000).rest, 11000), 80);
  assert.equal(remaining(plus.rest, 120000), 0);
  assert.equal(adjustRest(plus, 0, 11000).rest, undefined);
  const edited = editSet(plus, exercise, 0, parseEntry("35", "8"), 20000);
  assert.deepEqual(edited.rest, plus.rest);
  assert.equal(editSet(edited, exercise, 0, null).rest, undefined);
  const second = editSet(edited, exercise, 1, parseEntry("40", "8"), 30000);
  assert.equal(remaining(second.rest, 30000), 90);
  assert.deepEqual(editSet(second, exercise, 0, null).rest, second.rest);
});

test("carga por mancuerna, decimales, peso corporal y segundos", () => {
  assert.deepEqual(parseEntry("20", "8"), { kg: 20, amount: 8 });
  assert.deepEqual(parseEntry("12,5", "9"), parseEntry("12.5", "9"));
  assert.deepEqual(parseEntry("0", "5"), { kg: 0, amount: 5 });
  assert.deepEqual(parseEntry("", "30", true), { kg: null, amount: 30 });
  for (const pair of [["", "4"], ["-1", "3"], ["0", "0"], ["20", "2.5"], ["1,2,3", "4"]]) {
    assert.equal(parseEntry(...pair), null);
  }
});

test("saltar, editar, deshacer y restaurar sin mezclar ejercicios", () => {
  const [a, b] = first.exercises;
  const initial = start(first);
  const value = parseEntry("20", "8");
  const log = editSet(initial, b, 1, value);
  assert.deepEqual(initial.sets, {});
  assert.equal(series(log, a)[1], undefined);
  const edited = editSet(log, b, 1, parseEntry("22", "6"));
  const progress = { ...restore(null, minMax), active: { ...edited, focus: b.id } };
  assert.deepEqual(restore(JSON.stringify(progress), minMax), progress);
  assert.equal(series(edited, b)[1].kg, 22);
  assert.equal(series(editSet(edited, b, 1, null), b)[1], undefined);
  assert.equal(finish(progress, first, 1), progress);
  assert.throws(() => restore("{}", minMax));
  assert.throws(() => restore('{"version":2,"active":null,"history":[]}', minMax));
});

test("avance completo, ejercicio opcional y última carga por movimiento", () => {
  let progress = restore(null, minMax);
  for (const [index, { session }] of plan.entries()) {
    let log = start(session);
    for (const exercise of session.exercises) {
      if (exercise.optional) continue;
      for (const i of exercise.rir.keys()) {
        log = editSet(log, exercise, i, { kg: 20 + index, amount: 8 });
      }
    }
    assert.ok(canFinish(session, log));
    progress = finish({ ...progress, active: log }, session, index);
    if (index === 2) {
      assert.equal(previous(progress.history, minMax, first.exercises[5])[0].kg, 22);
      assert.equal(previous(progress.history, minMax, first.exercises[0])[0].kg, 20);
    }
    assert.equal(restore(JSON.stringify(progress), minMax).history.length, index + 1);
  }
  assert.equal(progress.active, null);
  assert.equal(progress.history.length, 48);
});
