export type ViewState = 'hoy' | 'repaso' | 'cuaderno' | 'mapa' | 'comida' | 'camino' | 'perfil' | 'profesor' | 'academias';

export type Belt = 'Blanco' | 'Azul' | 'Morado' | 'Marrón' | 'Negro';

export type Role = 'alumno' | 'profesor';

export type Position = 'De pie' | 'Pases' | 'Guardia' | 'Control' | 'Leg locks';

export type TechniqueKind = 'Derribo' | 'Pase' | 'Raspada' | 'Finalización' | 'Escape' | 'Transición';

export type Technique = {
  id: string;
  name: string;
  position: Position;
  kind: TechniqueKind;
  tags: string[];
  /** Cinturón en el que se espera dominar la técnica (cuenta para el checklist de ascenso). */
  level: Belt;
  /** Cinturón mínimo para ver la técnica (p. ej. heel hooks). Si no existe, es visible para todos. */
  minBelt?: Belt;
  description: string;
  /** Tres claves para reconstruir la técnica de memoria. */
  keys?: string[];
};

export type UserProfile = {
  uid: string;
  name: string;
  belt: Belt;
  degree: number;
  avatar: string;
  role: Role;
  /** Fecha (YYYY-MM-DD) en la que el alumno recibió su cinturón actual. */
  beltSince: string;
  /** Clases hechas en este cinturón antes de empezar a usar ROLO. */
  priorSessions: number;
  /** Falso hasta que la persona confirma su cinturón, fecha y clases previas en Perfil. */
  beltConfirmed: boolean;
  email?: string;
};

export type Student = Pick<UserProfile, 'uid' | 'name' | 'belt' | 'avatar'>;

export type SessionType = 'Drilling' | 'Rolling' | 'Clase';

export type TrainingSession = {
  id: string;
  type: SessionType;
  /** YYYY-MM-DD en hora local. */
  date: string;
  duration: number;
  rpe: number;
  techniques: string[];
  notes: string;
  /** Lo único que quiero llevarme a la próxima clase. */
  focus: string;
};

/** 0 = la vi en clase, 1 = la estoy practicando, 2 = me sale en rolling. */
export type TechLevel = 0 | 1 | 2;

export type Tip = { date: string; text: string };

/** Ficha personal de una técnica: tips y estado del repaso espaciado. */
export type TechNote = {
  id: string;
  name: string;
  position: Position;
  custom: boolean;
  tips: Tip[];
  level: TechLevel;
  /** Posición en la escalera de repasos (ver lib/review.ts). */
  step: number;
  /** Próximo repaso (YYYY-MM-DD). */
  due: string;
  lastSeen: string;
};

export type NutritionDay = {
  date: string;
  /** Comidas con proteína. */
  protein: number;
  /** Porciones de verdura o fruta. */
  veg: number;
  /** Vasos de agua. */
  water: number;
  /** Horas de sueño; 0 = sin anotar. */
  sleep: number;
};

export type Settings = {
  /** Días en los que entreno: 0 = lunes … 6 = domingo. */
  trainDays: number[];
  /** Peso en kg; 0 = sin indicar. */
  weightKg: number;
};

export type AlertLog = {
  id: string;
  date: string;
  studentName: string;
  message: string;
};
