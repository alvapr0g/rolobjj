import { useEffect, useState } from 'react';

/** Estado que sobrevive si se cierra la app a mitad de camino. */
export function useDraft<T>(key: string, initial: T, worthKeeping: (v: T) => boolean): [T, (v: T) => void, () => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });
  const [cleared, setCleared] = useState(false);
  useEffect(() => {
    try {
      if (cleared || !worthKeeping(value)) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch { /* sin almacenamiento: el borrador vive en memoria */ }
  }, [key, value, cleared]);
  return [value, (v) => { setCleared(false); setValue(v); }, () => setCleared(true)];
}
