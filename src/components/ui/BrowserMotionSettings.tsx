import { useMotionPreferences } from "@/components/ui/MotionPreferenceProvider";

export function BrowserMotionSettings() {
  const { preferences, setPreference, isInitialized, storageAvailable } = useMotionPreferences();
  return (
    <section aria-labelledby="motion-settings-title">
      <h3 id="motion-settings-title" className="text-sm font-semibold">Scroll & motion</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Preferences for this browser. Changes apply immediately.</p>
      <div className="mt-3 divide-y divide-border">
        <label className="flex cursor-pointer items-start justify-between gap-3 py-4">
          <span>
            <span className="block text-sm font-medium">Enable Hero-to-About parallax</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">The Hero recedes as About scrolls over it. Both sections must be visible and adjacent.</span>
          </span>
          <input type="checkbox" checked={preferences.parallaxEnabled} disabled={!isInitialized} onChange={(event) => setPreference("parallaxEnabled", event.currentTarget.checked)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
        </label>
        <label className="flex cursor-pointer items-start justify-between gap-3 py-4">
          <span>
            <span className="block text-sm font-medium">Ignore reduced-motion preference</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">Keep this transition visible when your device requests reduced motion. Turn off to respect that preference.</span>
          </span>
          <input type="checkbox" checked={preferences.ignoreReducedMotion} disabled={!isInitialized} onChange={(event) => setPreference("ignoreReducedMotion", event.currentTarget.checked)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
        </label>
      </div>
      <p role="status" className="mt-3 rounded-md bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        {storageAvailable ? "Saved automatically on this browser. Both options default to on." : "Browser storage is unavailable. Changes apply for this visit only."}
      </p>
    </section>
  );
}
