import type { movements } from "./movements";

export type Exercise = {
  readonly id: string;
  readonly movement: keyof typeof movements;
  readonly alternatives: readonly (keyof typeof movements)[];
  readonly note: string;
  readonly warmup: string;
  readonly reps: string;
  readonly rir: readonly number[];
  readonly rest: string;
  readonly technique?: string;
  readonly timed?: boolean;
  readonly optional?: boolean;
};

export type Session = {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly minutes: number;
  readonly exercises: readonly Exercise[];
};

export type ProgramWeek = {
  readonly number: number;
  readonly block: number;
  readonly phase: string;
  readonly guidance: string;
  readonly sessions: readonly Session[];
};

export type Program = {
  readonly id: string;
  readonly name: string;
  readonly weeks: readonly ProgramWeek[];
};
