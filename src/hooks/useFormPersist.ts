import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

export const useFormPersist = <T extends Record<string, unknown>>(
  key: string,
  condition = true
) => {
  const { watch, reset } = useFormContext<T>();

  useEffect(() => {
    if (!condition) return;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        reset(JSON.parse(stored));
      } catch {
        //
      }
    }
  }, [key, reset, condition]);

  useEffect(() => {
    if (!condition) return;
    const subscription = watch((value) => {
      localStorage.setItem(key, JSON.stringify(value));
    });
    return () => subscription.unsubscribe();
  }, [key, watch, condition]);
};
