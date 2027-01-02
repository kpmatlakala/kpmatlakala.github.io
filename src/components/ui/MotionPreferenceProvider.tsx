"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  DEFAULT_MOTION_PREFERENCES,
  MOTION_STORAGE_KEY,
  parseMotionPreferences,
  type MotionPreferences,
} from "@/lib/motion-preferences";

interface MotionPreferenceContextValue {
  preferences: MotionPreferences;
  isInitialized: boolean;
  storageAvailable: boolean;
  setPreference: (key: keyof MotionPreferences, value: boolean) => void;
}

const MotionPreferenceContext = createContext<MotionPreferenceContextValue | null>(null);

export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(DEFAULT_MOTION_PREFERENCES);
  const preferencesRef = useRef(preferences);
  const [isInitialized, setIsInitialized] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    try {
      const stored = parseMotionPreferences(window.localStorage.getItem(MOTION_STORAGE_KEY));
      preferencesRef.current = stored;
      setPreferences(stored);
    } catch {
      setStorageAvailable(false);
    }
    setIsInitialized(true);

    const syncPreference = (event: StorageEvent) => {
      if (event.key === MOTION_STORAGE_KEY || event.key === null) {
        const stored = parseMotionPreferences(event.newValue);
        preferencesRef.current = stored;
        setPreferences(stored);
      }
    };
    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  const setPreference = (key: keyof MotionPreferences, value: boolean) => {
    const next = { ...preferencesRef.current, [key]: value };
    preferencesRef.current = next;
    setPreferences(next);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, JSON.stringify(next));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  };

  return (
    <MotionPreferenceContext.Provider value={{ preferences, isInitialized, storageAvailable, setPreference }}>
      {children}
    </MotionPreferenceContext.Provider>
  );
}

export function useMotionPreferences() {
  const context = useContext(MotionPreferenceContext);
  if (!context) throw new Error("useMotionPreferences requires MotionPreferenceProvider");
  return context;
}
