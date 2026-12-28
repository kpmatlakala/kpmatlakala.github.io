export const HEADER_TEMPLATE_IDS = ["floating", "standard"] as const;
export type HeaderTemplateId = (typeof HEADER_TEMPLATE_IDS)[number];
export const DEFAULT_HEADER_TEMPLATE: HeaderTemplateId = "floating";

export const HEADER_TEMPLATES: ReadonlyArray<{
  id: HeaderTemplateId;
  label: string;
  description: string;
}> = [
  {
    id: "floating",
    label: "Floating",
    description: "Stays visible at the top while visitors scroll.",
  },
  {
    id: "standard",
    label: "Standard",
    description: "Keeps the standard navigation floating at the top while visitors scroll.",
  },
];

export function resolveHeaderTemplate(value: unknown): HeaderTemplateId {
  return value === "standard" || value === "floating"
    ? value
    : DEFAULT_HEADER_TEMPLATE;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Older stored documents may omit the setting or contain an unknown value.
// Normalize that field before validating the rest of the stored document.
export function normalizeStoredHeaderTemplate(content: unknown): unknown {
  if (!isRecord(content) || !isRecord(content.settings)) return content;
  const settings = content.settings;
  if (!("headerTemplate" in settings)) return content;
  return {
    ...content,
    settings: { ...settings, headerTemplate: resolveHeaderTemplate(settings.headerTemplate) },
  };
}
