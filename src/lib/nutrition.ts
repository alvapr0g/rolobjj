import { NutritionDay } from '../types';

export const MEALS = 4;
export const GOALS = { protein: 4, veg: 4, water: 8 } as const;
export type Habit = keyof typeof GOALS;
export const HABITS: { key: Habit; label: string; unit: string; max: number }[] = [
  { key: 'protein', label: 'Comidas con proteína', unit: 'comidas', max: 8 },
  { key: 'veg', label: 'Verduras y fruta', unit: 'porciones', max: 10 },
  { key: 'water', label: 'Agua', unit: 'vasos', max: 16 },
];

/** Referencia diaria: 1,6 g/kg, dentro del rango 1,4–2,0 g/kg de la ISSN para personas que entrenan. */
export const PROTEIN_PER_KG = 1.6;

export function proteinTarget(weightKg: number): { day: number; meal: number } | null {
  if (!(weightKg > 0)) return null;
  const day = Math.round((weightKg * PROTEIN_PER_KG) / 5) * 5;
  return { day, meal: Math.round(day / MEALS) };
}

export const emptyDay = (date: string): NutritionDay => ({ date, protein: 0, veg: 0, water: 0, sleep: 0 });

/** Cuántos de los tres hábitos se cumplieron. */
export const habitsMet = (d: NutritionDay | undefined): number =>
  d ? HABITS.filter((h) => d[h.key] >= GOALS[h.key]).length : 0;
