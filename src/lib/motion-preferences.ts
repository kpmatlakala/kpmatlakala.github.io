export interface MotionPreferences {
  parallaxEnabled: boolean;
  ignoreReducedMotion: boolean;
}

export const MOTION_STORAGE_KEY = "portfolio-motion-preferences:v1";
export const DEFAULT_MOTION_PREFERENCES: MotionPreferences = {
  parallaxEnabled: true,
  ignoreReducedMotion: true,
};

export function parseMotionPreferences(stored: string | null): MotionPreferences {
  try {
    const value: unknown = stored ? JSON.parse(stored) : null;
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { ...DEFAULT_MOTION_PREFERENCES };
    }
    const fields = value as Record<string, unknown>;
    return {
      parallaxEnabled: typeof fields.parallaxEnabled === "boolean"
        ? fields.parallaxEnabled : DEFAULT_MOTION_PREFERENCES.parallaxEnabled,
      ignoreReducedMotion: typeof fields.ignoreReducedMotion === "boolean"
        ? fields.ignoreReducedMotion : DEFAULT_MOTION_PREFERENCES.ignoreReducedMotion,
    };
  } catch {
    return { ...DEFAULT_MOTION_PREFERENCES };
  }
}
