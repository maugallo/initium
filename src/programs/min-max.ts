import type { Exercise, Program } from "./types";

type Prescription = Omit<Exercise, "rir"> & {
  introductory: number[];
  regular: number[];
};

const days: { name: string; title: string; exercises: Prescription[] }[] = [
  {
    name: "Full Body",
    title: "Cuerpo completo",
    exercises: [
      {
        id: "D1.1", movement: "lying-leg-curl", alternatives: ["seated-leg-curl","nordic-ham-curl"],
        warmup: "1-2", reps: "6-8", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0], technique: "Parciales",
        note: "Ajustá la máquina para estirar bien los isquios abajo. Mantené la cadera apoyada al flexionar.",
      },
      {
        id: "D1.2", movement: "squat",
        alternatives: ["barbell-squat", "front-squat", "pendulum-squat", "hack-squat", "belt-squat", "smith-machine-squat"],
        warmup: "2-4", reps: "6-8", rest: "3-5 min",
        introductory: [3, 2], regular: [1, 0],
        note: "Elegí una variante de sentadilla. Opciones con barra trasera o frontal, pendular, hack, con cinturón o en Smith.",
      },
      {
        id: "D1.3", movement: "barbell-incline-press", alternatives: ["smith-machine-incline-press","db-incline-press"],
        warmup: "2-4", reps: "6-8", rest: "3-5 min",
        introductory: [2, 1], regular: [1, 0],
        note: "Banco a 30° o 45°. Pausá 1 s abajo manteniendo la tensión en el pecho.",
      },
      {
        id: "D1.4", movement: "incline-db-y-raise", alternatives: ["cable-y-raise","machine-lateral-raise"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [0], regular: [0],
        note: "Espalda contra el banco a 30°. Elevá las mancuernas hacia arriba y afuera formando una Y.",
      },
      {
        id: "D1.5", movement: "pull-up-wide-grip", alternatives: ["lat-pulldown-wide-grip","1-arm-cable-pulldown"],
        warmup: "1-2", reps: "6-8", rest: "2-3 min",
        introductory: [2, 1], regular: [1, 0], technique: "Parciales",
        note: "Controlá la bajada y sentí cómo se estiran los dorsales. Usá el recorrido completo.",
      },
      {
        id: "D1.6", movement: "standing-calf-raise", alternatives: ["leg-press-calf-press","donkey-calf-raise"],
        warmup: "0-1", reps: "6-8", rest: "1-2 min",
        introductory: [0], regular: [0], technique: "Parciales",
        note: "Pausá 1–2 s abajo y movilizá el tobillo sobre el antepié durante el recorrido.",
      },
    ],
  },
  {
    name: "Upper",
    title: "Tren superior",
    exercises: [
      {
        id: "D2.1", movement: "close-grip-lat-pulldown", alternatives: ["close-grip-pull-up","1-arm-cable-pulldown"],
        warmup: "2-3", reps: "8-10", rest: "2-3 min",
        introductory: [2, 1], regular: [1, 0], technique: "Parciales",
        note: "Inclinate unos 15° hacia atrás. Llevá los codos hacia abajo y juntá las escápulas para involucrar dorsales y trapecio medio.",
      },
      {
        id: "D2.2", movement: "chest-supported-t-bar-row", alternatives: ["chest-supported-machine-row","chest-supported-db-row"],
        warmup: "2-3", reps: "8-10", rest: "2-3 min",
        introductory: [2, 1], regular: [1, 0], technique: "2 drops",
        note: "Abrí los codos unos 45° y juntá bien las escápulas al final de cada repetición.",
      },
      {
        id: "D2.3", movement: "machine-shrug", alternatives: ["barbell-shrug","cable-shrug-in"],
        warmup: "1-2", reps: "6-8", rest: "1-2 min",
        introductory: [1], regular: [0],
        note: "Elevá los hombros hacia las orejas. Usá correas de agarre si podés.",
      },
      {
        id: "D2.4", movement: "machine-chest-press", alternatives: ["smith-machine-bench-press","db-bench-press"],
        warmup: "2-4", reps: "8-10", rest: "3-5 min",
        introductory: [2, 1], regular: [1, 0], technique: "Isométrico 30 s",
        note: "Pausá 1 s abajo sin perder tensión en el pecho.",
      },
      {
        id: "D2.5", movement: "high-cable-lateral-raise", alternatives: ["db-lateral-raise","machine-lateral-raise"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0],
        note: "Polea a la altura de la cadera. Al bajar, cruzá apenas la línea media del cuerpo para estirar el deltoides lateral.",
      },
      {
        id: "D2.6", movement: "1-arm-reverse-pec-deck", alternatives: ["lying-reverse-db-flye","reverse-cable-crossover"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [0], regular: [0],
        note: "Abrí el brazo trazando el semicírculo más amplio posible.",
      },
      {
        id: "D2.7", movement: "cable-crunch", alternatives: ["weighted-crunch","machine-crunch"],
        warmup: "0-1", reps: "6-8", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0],
        note: "Redondeá la zona lumbar al contraer el abdomen y concentrate en el recto abdominal.",
      },
    ],
  },
  {
    name: "Lower",
    title: "Tren inferior",
    exercises: [
      {
        id: "D3.1", movement: "leg-extension", alternatives: ["reverse-nordic","sissy-squat"],
        warmup: "1-2", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0], technique: "Parciales",
        note: "Llevá el respaldo hacia atrás hasta donde sea cómodo. Tirando de las manijas, mantené la cadera contra el asiento. Las correas pueden ayudar.",
      },
      {
        id: "D3.2", movement: "barbell-rdl", alternatives: ["db-rdl","seated-cable-deadlift"],
        warmup: "2-3", reps: "6-8", rest: "2-3 min",
        introductory: [3, 2], regular: [2, 1],
        note: "Llevá la cadera hacia atrás y bajá la barra verticalmente sobre el medio del pie. Buscá estiramiento sin redondear la espalda.",
      },
      {
        id: "D3.3", movement: "machine-hip-thrust", alternatives: ["barbell-hip-thrust","45-hyperextension"],
        warmup: "2-4", reps: "6-8", rest: "2-3 min",
        introductory: [2, 1], regular: [1, 0],
        note: "Contraé fuerte los glúteos arriba y controlá el descenso.",
      },
      {
        id: "D3.4", movement: "leg-press", alternatives: ["smith-machine-squat","barbell-squat"],
        warmup: "2-4", reps: "6-8", rest: "2-3 min",
        introductory: [1], regular: [0],
        note: "Pies más bajos para enfatizar cuádriceps. Bajá hasta donde puedas sin redondear excesivamente la espalda.",
      },
      {
        id: "D3.5", movement: "standing-calf-raise", alternatives: ["leg-press-calf-press","donkey-calf-raise"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0], technique: "Parciales",
        note: "Pausá 1–2 s abajo y movilizá el tobillo sobre el antepié durante el recorrido.",
      },
    ],
  },
  {
    name: "Arms & Delts",
    title: "Brazos y deltoides",
    exercises: [
      {
        id: "D4.1", movement: "bayesian-cable-curl", alternatives: ["incline-db-curl","standing-db-curl"],
        warmup: "0-1", reps: "6-8", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0],
        note: "Podés inclinarte hacia adelante para que el cable no toque la muñeca arriba. Controlá la bajada y estirá bien abajo.",
      },
      {
        id: "D4.2", movement: "overhead-cable-triceps-extension", alternatives: ["overhead-db-triceps-extension","skull-crusher"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0],
        note: "Buscá un estiramiento profundo del tríceps en toda la fase de descenso.",
      },
      {
        id: "D4.3", movement: "modified-zottman-curl", alternatives: ["db-hammer-curl","preacher-hammer-curl"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [0], regular: [0],
        note: "Subí con agarre martillo y bajá con las palmas hacia arriba.",
      },
      {
        id: "D4.4", movement: "cable-triceps-kickback", alternatives: ["seated-dip-machine","close-grip-dip"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0], technique: "2 drops",
        note: "Mantené la parte superior del brazo detrás del torso en todo el recorrido.",
      },
      {
        id: "D4.5", movement: "db-wrist-curl", alternatives: ["cable-wrist-curl"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0],
        note: "Hacé repeticiones fluidas y controladas.",
      },
      {
        id: "D4.6", movement: "db-wrist-extension", alternatives: ["cable-wrist-extension"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0],
        note: "Hacé repeticiones fluidas y controladas.",
      },
      {
        id: "D4.7", movement: "alternating-db-curl", alternatives: ["barbell-curl","ez-bar-curl"],
        warmup: "0-1", reps: "6-8", rest: "1-2 min",
        introductory: [0], regular: [0], technique: "2 drops",
        note: "Hacé repeticiones lentas y controladas.",
      },
      {
        id: "D4.8", movement: "machine-lateral-raise", alternatives: ["high-cable-lateral-raise","db-lateral-raise"],
        warmup: "0-1", reps: "8-10", rest: "1-2 min",
        introductory: [1, 0], regular: [0, 0], technique: "Myo-reps",
        note: "Concentrate en contraer el deltoides lateral al elevar los brazos.",
      },
      {
        id: "D4.9", movement: "dead-hang", alternatives: [],
        warmup: "0-1", reps: "tiempo máximo", rest: "1-2 min",
        introductory: [0, 0], regular: [0, 0], timed: true, optional: true,
        note: "Opcional. Colgate de la barra y tratá de sumar unos segundos cada semana.",
      },
    ],
  },
];

const phases = {
  intro: { phase: "Introducción", guidance: "Practicá la técnica y ajustá las cargas según el RIR de cada serie." },
  regular: { phase: "Entrenamiento", guidance: "Progresá en carga o repeticiones según tu rendimiento. Sin técnicas adicionales." },
  recovery: { phase: "Descarga", guidance: "Se mantienen series y rangos. Volvé a los RIR de introducción sin aplicar una reducción fija de peso." },
  intense: { phase: "Entrenamiento intenso", guidance: "Progresá en carga o repeticiones según tu rendimiento. Aplicá las técnicas finales únicamente en las filas marcadas." },
};

export const minMax: Program = {
  id: "min-max-4x",
  name: "Min-Max 4X",
  weeks: Array.from({ length: 12 }, (_, i) => {
    const number = i + 1;
    const phase = number === 1 ? "intro" : number <= 6 ? "regular" : number === 7 ? "recovery" : "intense";
    return {
      number,
      block: number <= 6 ? 1 : 2,
      ...phases[phase],
      sessions: days.map(({ name, title, exercises }, day) => ({
        id: `S${String(number).padStart(2, "0")}-D${String(day + 1).padStart(2, "0")}`,
        name,
        title,
        minutes: 45,
        exercises: exercises.map(({ introductory, regular, technique, ...exercise }) => ({
          ...exercise,
          rir: phase === "intro" || phase === "recovery" ? introductory : regular,
          technique: phase === "intense" ? technique : undefined,
        })),
      })),
    };
  }),
};
