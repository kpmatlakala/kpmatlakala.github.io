import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Plus,
  SquarePen,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentType } from "react";

import type { PortfolioData } from "@/lib/portfolio-data";
import { HEADER_TEMPLATES, resolveHeaderTemplate } from "@/lib/header-templates";

type PathPart = string | number;

interface PortfolioContentEditorProps {
  content: PortfolioData;
  onChange: (path: PathPart[], value: unknown) => void;
}

interface ContentSection {
  group: string;
  title: string;
  description: string;
  icon?: ComponentType<{ className?: string }>;
  path: PathPart[];
  value: unknown;
}

type SiteSectionId =
  | "hero"
  | "about"
  | "skills"
  | "education"
  | "projects"
  | "services"
  | "experience"
  | "testimonials"
  | "contact"
  | "footer";

const siteSectionCatalog: Array<{
  id: SiteSectionId;
  title: string;
  description: string;
}> = [
  { id: "hero", title: "Hero", description: "The opening introduction and calls to action." },
  { id: "about", title: "About", description: "Your profile biography." },
  { id: "skills", title: "Skills", description: "Skill groups and proficiency." },
  { id: "education", title: "Education", description: "Education and training." },
  { id: "projects", title: "Projects", description: "Selected work on the main website." },
  { id: "services", title: "Services", description: "Services and offerings." },
  { id: "experience", title: "Experience", description: "Professional history." },
  { id: "testimonials", title: "Testimonials", description: "Client feedback." },
  { id: "contact", title: "Contact", description: "Contact information and links." },
  { id: "footer", title: "Footer", description: "The closing website section." },
];

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10";
const quietButtonClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30";
const heroVisibilityFields: Record<string, string> = {
  availabilityBadge: "availabilityBadgeVisible",
  availabilityText: "availabilityTextVisible",
  downloadCvLabel: "downloadCvVisible",
  viewMyWorkLabel: "viewMyWorkVisible",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function formatLabel(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function fieldName(path: PathPart[]) {
  const last = path[path.length - 1];
  return typeof last === "string" ? last : "";
}

function heroVisibilityField(path: PathPart[]) {
  if (
    path.length !== 4 ||
    path[0] !== "settings" ||
    path[1] !== "siteCopy" ||
    path[2] !== "hero"
  ) {
    return undefined;
  }

  const field = path[3];
  return typeof field === "string" ? heroVisibilityFields[field] : undefined;
}

function isHeroVisibilityField(path: PathPart[], key: string) {
  return (
    path.length === 3 &&
    path[0] === "settings" &&
    path[1] === "siteCopy" &&
    path[2] === "hero" &&
    Object.values(heroVisibilityFields).includes(key)
  );
}

function getItemTitle(value: unknown, index: number) {
  if (isRecord(value)) {
    for (const key of ["title", "name", "category", "company", "position", "institution", "label"]) {
      if (typeof value[key] === "string" && value[key].trim()) {
        return value[key];
      }
    }
    if (typeof value.id === "number") {
      return `Item ${value.id}`;
    }
  }
  return `Item ${index + 1}`;
}

function createBlankValue(value: unknown, key = ""): unknown {
  if (typeof value === "string") {
    return "";
  }
  if (typeof value === "number") {
    return 0;
  }
  if (typeof value === "boolean") {
    return key === "visible";
  }
  if (Array.isArray(value)) {
    return [];
  }
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        createBlankValue(childValue, childKey),
      ])
    );
  }
  return value;
}

function cloneValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(cloneValue);
  }
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, childValue]) => [
        key,
        cloneValue(childValue),
      ])
    );
  }
  return value;
}

function defaultArrayItem(path: PathPart[], nextId: number): unknown {
  const key = fieldName(path);
  const isRootSkills = key === "skills" && path.length === 1;

  if (isRootSkills) {
    return { category: "", skills: [] };
  }
  if (key === "projects") {
    return {
      id: nextId,
      title: "",
      category: "",
      description: "",
      image: "",
      year: "",
      tech: [],
      status: "In Progress",
      liveUrl: null,
      githubUrl: null,
      featured: false,
    };
  }
  if (key === "skills") {
    return { name: "", level: 0, tools: [] };
  }
  if (key === "education") {
    return {
      id: nextId,
      degree: "",
      institution: "",
      duration: "",
      location: "",
      description: "",
    };
  }
  if (key === "experience") {
    return {
      id: nextId,
      company: "",
      location: "",
      position: "",
      duration: "",
      type: "",
      description: "",
      achievements: [],
    };
  }
  if (key === "testimonials") {
    return { id: nextId, name: "", role: "", image: "", quote: "" };
  }
  if (key === "services") {
    return { id: nextId, title: "", description: "", features: [] };
  }
  if (key === "navItems") {
    return { label: "", href: "#", visible: true };
  }
  if (key === "stats") {
    return { label: "", value: "" };
  }
  if (key === "socialLinks") {
    return { platform: "", url: "", label: "" };
  }
  if (key === "customSections") {
    return { id: createCustomSectionId(), title: "", body: "" };
  }
  if (key === "tools" || key === "tech" || key === "achievements" || key === "features") {
    return "";
  }

  return "";
}

function nextItemId(items: unknown[]) {
  const ids = items
    .filter(isRecord)
    .map((item) => item.id)
    .filter((id): id is number => typeof id === "number");
  return Math.max(0, ...ids) + 1;
}

function createCustomSectionId() {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function addItemToArray(items: unknown[], path: PathPart[]) {
  const nextId = nextItemId(items);
  const template = items[0];
  let newItem =
    template === undefined
      ? defaultArrayItem(path, nextId)
      : createBlankValue(template);

  if (isRecord(newItem) && "id" in newItem) {
    newItem = {
      ...newItem,
      id:
        fieldName(path) === "customSections"
          ? createCustomSectionId()
          : nextId,
    };
  }
  if (isRecord(newItem) && !("visible" in newItem)) {
    newItem = { ...newItem, visible: true };
  }
  return [...items, newItem];
}

function duplicateItemInArray(items: unknown[], index: number) {
  const copy = cloneValue(items[index]);

  if (isRecord(copy) && "id" in copy && typeof copy.id === "number") {
    copy.id = nextItemId(items);
  } else if (
    isRecord(copy) &&
    "id" in copy &&
    typeof copy.id === "string" &&
    copy.id.startsWith("custom-")
  ) {
    copy.id = createCustomSectionId();
  }

  return [...items.slice(0, index + 1), copy, ...items.slice(index + 1)];
}

function moveItemInArray<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const nextIndex = index + direction;
  if (nextIndex < 0 || nextIndex >= items.length) {
    return items;
  }

  const next = [...items];
  [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
  return next;
}

function getSections(content: PortfolioData): ContentSection[] {
  const copy = content.settings.siteCopy;
  return [
    {
      group: "Site basics",
      title: "Profile",
      description: "Your identity, contact details, social links, and statistics.",
      icon: UserRound,
      path: ["profile"],
      value: content.profile,
    },
    {
      group: "Site basics",
      title: "Header & navigation",
      description: "Header template, logo, navigation links, and quick-access menu labels.",
      path: ["settings", "siteCopy", "header"],
      value: copy.header,
    },
    {
      group: "Site basics",
      title: "Hero",
      description: "The greeting, availability, and calls to action at the top of the site.",
      path: ["settings", "siteCopy", "hero"],
      value: copy.hero,
    },
    {
      group: "Site basics",
      title: "About",
      description: "Section headings and the content shown alongside your profile.",
      path: ["settings", "siteCopy", "about"],
      value: copy.about,
    },
    {
      group: "Portfolio",
      title: "Skills",
      description: "Skill groups, proficiency levels, and tools.",
      path: ["skills"],
      value: content.skills,
    },
    {
      group: "Portfolio",
      title: "Education",
      description: "Education and training shown on your site.",
      path: ["education"],
      value: content.education,
    },
    {
      group: "Portfolio",
      title: "Projects",
      description: "Project descriptions, images, links, and featured status.",
      path: ["projects"],
      value: content.projects,
    },
    {
      group: "Portfolio",
      title: "Experience",
      description: "Roles, descriptions, and achievements in your professional journey.",
      path: ["experience"],
      value: content.experience,
    },
    {
      group: "Portfolio",
      title: "Services",
      description: "Services and the features included with each offering.",
      path: ["services"],
      value: content.services,
    },
    {
      group: "Portfolio",
      title: "Testimonials",
      description: "Client names, roles, profile images, and quotes.",
      path: ["testimonials"],
      value: content.testimonials,
    },
    {
      group: "More pages",
      title: "Contact",
      description: "Contact section headings, description, and button labels.",
      path: ["settings", "siteCopy", "contact"],
      value: copy.contact,
    },
    {
      group: "More pages",
      title: "Projects & writing page",
      description: "The public projects and articles page labels and introduction.",
      path: ["settings", "siteCopy", "workAndWriting"],
      value: copy.workAndWriting,
    },
    {
      group: "More pages",
      title: "Project placement",
      description: "Choose which public site displays the projects section.",
      path: ["settings", "projectLocations"],
      value: content.settings.projectLocations,
    },
    {
      group: "More pages",
      title: "Footer",
      description: "Closing message and copyright text.",
      path: ["settings", "siteCopy", "footer"],
      value: copy.footer,
    },
    {
      group: "More pages",
      title: "Custom sections",
      description: "Create additional text sections for the main website.",
      path: ["settings", "customSections"],
      value: content.settings.customSections,
    },
  ];
}

export function PortfolioContentEditor({
  content,
  onChange,
}: PortfolioContentEditorProps) {
  const [selectedSectionTitle, setSelectedSectionTitle] = useState<
    string | null
  >(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sections = getSections(content);
  const selectedSection = sections.find(
    (section) => section.title === selectedSectionTitle
  );
  const sectionGroups = Array.from(new Set(sections.map(({ group }) => group)));
  const sectionOrder = content.settings.sectionOrder;
  const hiddenSections = content.settings.hiddenSections;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (selectedSectionTitle && !dialog.open) {
      dialog.showModal();
    } else if (!selectedSectionTitle && dialog.open) {
      dialog.close();
    }
  }, [selectedSectionTitle]);

  return (
    <>
      <WebsiteSectionManager
        content={content}
        sectionOrder={sectionOrder}
        hiddenSections={hiddenSections}
        onChange={onChange}
        onEdit={(title) => setSelectedSectionTitle(title)}
      />
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => setSelectedSectionTitle("Profile")}
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition hover:opacity-90"
        >
          <SquarePen className="h-4 w-4" />
          Open content editor
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;
          const itemCount = Array.isArray(section.value)
            ? section.value.length
            : null;

          return (
            <div
              key={section.title}
              className="group flex min-h-28 items-start gap-3 rounded-xl border border-border bg-card p-4 transition hover:border-foreground/30 hover:bg-accent/30"
            >
              <button
                type="button"
                onClick={() => setSelectedSectionTitle(section.title)}
                className="flex min-w-0 flex-1 items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-muted-foreground">
                  {Icon ? (
                    <Icon className="h-4 w-4" />
                  ) : (
                    <span className="text-sm font-semibold">›</span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">
                    {section.title}
                    {itemCount !== null && (
                      <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        {itemCount}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                    {section.description}
                  </span>
                </span>
                <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedSectionTitle(section.title)}
                className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                Edit
              </button>
            </div>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="content-section-dialog-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current.close();
          }
        }}
        onClose={() => setSelectedSectionTitle(null)}
        className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none overflow-hidden rounded-none border-0 bg-card p-0 text-foreground shadow-none backdrop:bg-black/50"
      >
        {selectedSection && (
          <div className="flex h-full max-h-full flex-col">
            <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {selectedSection.group}
                </p>
                <h3
                  id="content-section-dialog-title"
                  className="mt-1 text-lg font-semibold"
                >
                  {selectedSection.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selectedSection.description}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Close ${selectedSection.title} editor`}
                onClick={() => dialogRef.current?.close()}
                className={quietButtonClass}
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="grid min-h-0 flex-1 md:grid-cols-[220px_minmax(0,1fr)]">
              <nav
                aria-label="Website content sections"
                className="flex gap-2 overflow-x-auto border-b border-border p-3 md:block md:space-y-5 md:overflow-y-auto md:border-b-0 md:border-r md:p-4"
              >
                {sectionGroups.map((group) => (
                  <div key={group} className="shrink-0 md:shrink">
                    <p className="hidden px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:block">
                      {group}
                    </p>
                    <div className="flex gap-1 md:block">
                      {sections
                        .filter((section) => section.group === group)
                        .map((section) => {
                          const itemCount = Array.isArray(section.value)
                            ? section.value.length
                            : null;
                          const isSelected =
                            section.title === selectedSection.title;

                          return (
                            <button
                              key={section.title}
                              type="button"
                              aria-current={isSelected ? "page" : undefined}
                              onClick={() =>
                                setSelectedSectionTitle(section.title)
                              }
                              className={`flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition md:whitespace-normal ${
                                isSelected
                                  ? "bg-accent font-semibold text-foreground"
                                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                              }`}
                            >
                              <span>{section.title}</span>
                              {itemCount !== null && (
                                <span className="text-xs text-muted-foreground">
                                  {itemCount}
                                </span>
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </nav>
              <section className="min-h-0 overflow-y-auto p-5 sm:p-6">
                {selectedSection.title === "Header & navigation" && (
                  <div className="mb-6 space-y-2 rounded-lg border border-border bg-background p-4">
                    <label htmlFor="header-template" className="text-sm font-semibold">
                      Header template
                    </label>
                    <select
                      id="header-template"
                      value={resolveHeaderTemplate(content.settings.headerTemplate)}
                      onChange={(event) => onChange(
                        ["settings", "headerTemplate"],
                        resolveHeaderTemplate(event.target.value)
                      )}
                      className={fieldClass}
                    >
                      {HEADER_TEMPLATES.map((template) => (
                        <option key={template.id} value={template.id}>{template.label}</option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground">
                      {HEADER_TEMPLATES.find((template) =>
                        template.id === resolveHeaderTemplate(content.settings.headerTemplate)
                      )?.description}
                    </p>
                  </div>
                )}
                <ContentValueEditor
                  label={selectedSection.title}
                  path={selectedSection.path}
                  value={selectedSection.value}
                  onChange={onChange}
                />
              </section>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function WebsiteSectionManager({
  content,
  sectionOrder,
  hiddenSections,
  onChange,
  onEdit,
}: {
  content: PortfolioData;
  sectionOrder: string[];
  hiddenSections: string[];
  onChange: (path: PathPart[], value: unknown) => void;
  onEdit: (title: string) => void;
}) {
  const availableSections = [
    ...siteSectionCatalog.filter(({ id }) => !sectionOrder.includes(id)),
    ...content.settings.customSections
      .filter(({ id }) => !sectionOrder.includes(id))
      .map(({ id, title }) => ({
        id,
        title: title.trim() || "Untitled custom section",
        description: "Custom section",
      })),
  ];

  const updateOrder = (nextOrder: string[]) =>
    onChange(["settings", "sectionOrder"], nextOrder);

  const updateVisibility = (id: string, visible: boolean) => {
    if (id === "projects") {
      onChange(["settings", "projectLocations", "main"], visible);
      return;
    }

    if (id.startsWith("custom-")) {
      const nextHiddenSections = visible
        ? hiddenSections.filter((hiddenId) => hiddenId !== id)
        : hiddenSections.includes(id)
          ? hiddenSections
          : [...hiddenSections, id];
      onChange(["settings"], {
        ...content.settings,
        customSections: content.settings.customSections.map((section) =>
          section.id === id ? { ...section, visible } : section
        ),
        hiddenSections: nextHiddenSections,
      });
      return;
    }

    onChange(
      ["settings", "hiddenSections"],
      visible
        ? hiddenSections.filter((hiddenId) => hiddenId !== id)
        : hiddenSections.includes(id)
        ? hiddenSections
        : [...hiddenSections, id]
    );
  };

  return (
    <section
      aria-labelledby="website-section-layout-heading"
      className="mb-6 rounded-xl border border-border bg-background p-4 sm:p-5"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h3 id="website-section-layout-heading" className="font-semibold">
            Website section layout
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Control what appears on your main website and in what order. Removed
            sections keep their content and can be added back at any time.
          </p>
        </div>
        {availableSections.length > 0 && (
          <label className="flex shrink-0 items-center gap-2 text-sm font-medium">
            <span className="sr-only">Add a website section</span>
            <Plus className="h-4 w-4" />
            <select
              value=""
              onChange={(event) => {
                const id = event.target.value;
                if (availableSections.some((section) => section.id === id)) {
                  updateOrder([...sectionOrder, id]);
                }
                event.target.value = "";
              }}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="" disabled>
                Add section…
              </option>
              {availableSections.map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-border px-3 py-3">
        <div>
          <p className="text-sm font-medium">Need a section of your own?</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Add a custom heading and text section alongside the templates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const id = createCustomSectionId();
            onChange(["settings"], {
              ...content.settings,
              customSections: [
                ...content.settings.customSections,
                { id, title: "", body: "" },
              ],
              sectionOrder: [...sectionOrder, id],
            });
            onEdit("Custom sections");
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium transition hover:bg-accent"
        >
          <Plus className="h-4 w-4" />
          Create custom section
        </button>
      </div>

      <div className="mt-4 rounded-lg border border-border bg-card px-3 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Site-wide content</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              These settings don’t occupy a position in the page layout.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { title: "Profile", description: "Identity, contact details, and social links." },
              { title: "Header & navigation", description: "Template, logo, navigation, and menu labels." },
              { title: "Projects & writing page", description: "Copy and labels for the separate projects and articles page." },
              { title: "Project placement", description: "Choose whether projects appear on the main website or blogs page." },
            ].map(({ title, description }) => (
              <div
                key={title}
                className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-2"
              >
                <span className="text-xs font-medium">{title}</span>
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  Locked
                </span>
                <button
                  type="button"
                  onClick={() => onEdit(title)}
                  aria-label={`Edit ${title}`}
                  title={description}
                  className="rounded-md p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <SquarePen className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {sectionOrder.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          No sections are on the main website yet. Add one above.
        </p>
      ) : (
        <ol className="mt-4 space-y-2">
          {sectionOrder.map((id, index) => {
            const section =
              siteSectionCatalog.find((item) => item.id === id) ??
              content.settings.customSections
                .filter((item) => item.id === id)
                .map((item) => ({
                  id: item.id,
                  title: item.title.trim() || "Untitled custom section",
                  description: "Custom section",
                }))[0];
            if (!section) {
              return null;
            }
            const visible =
              id === "projects"
                ? content.settings.projectLocations.main
                : id.startsWith("custom-")
                  ? !hiddenSections.includes(id) &&
                    content.settings.customSections.find(
                      (customSection) => customSection.id === id
                    )?.visible !== false
                  : !hiddenSections.includes(id);

            return (
              <li
                key={id}
                className={`flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2.5 ${
                  visible ? "bg-card" : "bg-muted/40 text-muted-foreground"
                }`}
              >
                <span className="w-6 shrink-0 text-xs tabular-nums text-muted-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {section.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {section.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onEdit(id.startsWith("custom-") ? "Custom sections" : section.title)
                  }
                  aria-label={`Edit ${section.title}`}
                  className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <SquarePen className="h-3.5 w-3.5" />
                  Edit
                </button>
                <VisibilityButton
                  visible={visible}
                  label={section.title}
                  onClick={() => updateVisibility(id, !visible)}
                />
                <button
                  type="button"
                  aria-label={`Promote ${section.title}`}
                  title="Move earlier"
                  disabled={index === 0}
                  onClick={() =>
                    updateOrder(moveItemInArray(sectionOrder, index, -1))
                  }
                  className={quietButtonClass}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Demote ${section.title}`}
                  title="Move later"
                  disabled={index === sectionOrder.length - 1}
                  onClick={() =>
                    updateOrder(moveItemInArray(sectionOrder, index, 1))
                  }
                  className={quietButtonClass}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${section.title} from the main website`}
                  title="Remove from website"
                  onClick={() =>
                    updateOrder(sectionOrder.filter((sectionId) => sectionId !== id))
                  }
                  className={`${quietButtonClass} hover:bg-destructive/10 hover:text-destructive`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

interface ContentValueEditorProps {
  label: string;
  path: PathPart[];
  value: unknown;
  onChange: (path: PathPart[], value: unknown) => void;
  isVisible?: boolean;
  onVisibilityChange?: () => void;
}

function VisibilityButton({
  visible,
  label,
  onClick,
}: {
  visible: boolean;
  label: string;
  onClick: () => void;
}) {
  const Icon = visible ? Eye : EyeOff;

  return (
    <button
      type="button"
      aria-label={`${visible ? "Hide" : "Show"} ${label} on the website`}
      aria-pressed={visible}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition ${
        visible
          ? "text-muted-foreground hover:bg-accent hover:text-foreground"
          : "bg-accent text-foreground"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {visible ? "Visible" : "Hidden"}
    </button>
  );
}

function ContentValueEditor({
  label,
  path,
  value,
  onChange,
  isVisible,
  onVisibilityChange,
}: ContentValueEditorProps) {
  if (Array.isArray(value)) {
    const arrayKey = fieldName(path);
    const addLabel =
      arrayKey === "skills" && path.length === 1
        ? "Add skill category"
        : `Add ${arrayKey.replace(/ies$/, "y").replace(/s$/, "")}`;

    return (
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold">{label}</h4>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {value.length} {value.length === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(path, addItemToArray(value, path))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium transition hover:bg-accent"
          >
            <Plus className="h-4 w-4" />
            {addLabel}
          </button>
        </div>

        {value.length === 0 && (
          <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
            Nothing here yet. Use “{addLabel}” to add the first item.
          </p>
        )}

        {value.map((item, index) => {
          const itemPath = [...path, index];

          if (isRecord(item) || Array.isArray(item)) {
            const itemVisible = !isRecord(item) || item.visible !== false;
            return (
              <div
                key={`${path.join(".")}-${index}`}
                className={`flex items-start gap-2 rounded-lg border border-border bg-background p-3 transition sm:p-4 ${
                  itemVisible ? "" : "opacity-60"
                }`}
              >
                <details className="min-w-0 flex-1">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <span className="block truncate text-sm font-medium">
                      {getItemTitle(item, index)}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      Item {index + 1} of {value.length} · Edit details
                    </span>
                  </summary>
                  <div className="mt-4 border-t border-border pt-4">
                    <ContentValueEditor
                      label={getItemTitle(item, index)}
                      path={itemPath}
                      value={item}
                      onChange={onChange}
                    />
                  </div>
                </details>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                  {isRecord(item) && (
                    <VisibilityButton
                      visible={itemVisible}
                      label={getItemTitle(item, index)}
                      onClick={() =>
                        onChange([...itemPath, "visible"], !itemVisible)
                      }
                    />
                  )}
                  <button
                    type="button"
                    aria-label={`Promote ${getItemTitle(item, index)} (move earlier)`}
                    title="Promote (move earlier)"
                    disabled={index === 0}
                    onClick={() => onChange(path, moveItemInArray(value, index, -1))}
                    className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                    <span className="hidden sm:inline">Promote</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Demote ${getItemTitle(item, index)} (move later)`}
                    title="Demote (move later)"
                    disabled={index === value.length - 1}
                    onClick={() => onChange(path, moveItemInArray(value, index, 1))}
                    className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                    <span className="hidden sm:inline">Demote</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Duplicate ${getItemTitle(item, index)}`}
                    title="Duplicate"
                    onClick={() =>
                      onChange(path, duplicateItemInArray(value, index))
                    }
                    className={quietButtonClass}
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${getItemTitle(item, index)}`}
                    title="Delete"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Remove "${getItemTitle(item, index)}" from ${label}?`
                        )
                      ) {
                        onChange(
                          path,
                          value.filter((_, itemIndex) => itemIndex !== index)
                        );
                      }
                    }}
                    className={`${quietButtonClass} hover:bg-destructive/10 hover:text-destructive`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={`${path.join(".")}-${index}`}
              className="flex items-center gap-2"
            >
              <label className="min-w-0 flex-1">
                <span className="sr-only">
                  {label} item {index + 1}
                </span>
                <input
                  value={typeof item === "string" ? item : String(item ?? "")}
                  onChange={(event) => {
                    const next = [...value];
                    next[index] = event.target.value;
                    onChange(path, next);
                  }}
                  className={fieldClass}
                />
              </label>
              <button
                type="button"
                aria-label={`Promote ${label} item ${index + 1} (move earlier)`}
                title="Promote (move earlier)"
                disabled={index === 0}
                onClick={() => onChange(path, moveItemInArray(value, index, -1))}
                className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
                <span className="hidden sm:inline">Promote</span>
              </button>
              <button
                type="button"
                aria-label={`Demote ${label} item ${index + 1} (move later)`}
                title="Demote (move later)"
                disabled={index === value.length - 1}
                onClick={() => onChange(path, moveItemInArray(value, index, 1))}
                className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
                <span className="hidden sm:inline">Demote</span>
              </button>
              <button
                type="button"
                aria-label={`Remove ${label} item ${index + 1}`}
                title="Remove item"
                onClick={() =>
                  onChange(
                    path,
                    value.filter((_, itemIndex) => itemIndex !== index)
                  )
                }
                className={`${quietButtonClass} hover:bg-destructive/10 hover:text-destructive`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </section>
    );
  }

  if (isRecord(value)) {
    const entries = Object.entries(value).filter(
      ([key]) =>
        key !== "id" &&
        key !== "visible" &&
        !isHeroVisibilityField(path, key)
    );
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {entries.map(([key, childValue]) => (
          <div
            key={key}
            className={
              isRecord(childValue) || Array.isArray(childValue)
                ? "md:col-span-2"
                : ""
            }
          >
            <ContentValueEditor
              label={formatLabel(key)}
              path={[...path, key]}
              value={childValue}
              onChange={onChange}
              isVisible={
                heroVisibilityField([...path, key])
                  ? value[heroVisibilityField([...path, key])!] !== false
                  : undefined
              }
              onVisibilityChange={
                heroVisibilityField([...path, key])
                  ? () => {
                      const visibilityField = heroVisibilityField([
                        ...path,
                        key,
                      ]);
                      if (visibilityField) {
                        onChange(
                          [...path, visibilityField],
                          value[visibilityField] === false
                        );
                      }
                    }
                  : undefined
              }
            />
          </div>
        ))}
      </div>
    );
  }

  const name = fieldName(path);
  const labelText = formatLabel(name || label);
  if (typeof value === "boolean") {
    return (
      <label className="flex min-h-11 items-center gap-3 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-medium">
        <input
          type="checkbox"
          checked={value}
          onChange={(event) => onChange(path, event.target.checked)}
          className="h-4 w-4 accent-foreground"
        />
        {labelText}
      </label>
    );
  }

  if (typeof value === "number" && name === "level") {
    return (
      <label className="block text-sm font-medium">
        <span className="flex items-center justify-between">
          {labelText}
          <span className="text-xs text-muted-foreground">{value}%</span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(event) => onChange(path, Number(event.target.value))}
          className="mt-3 w-full accent-foreground"
        />
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="block text-sm font-medium">
        {labelText}
        <input
          type="number"
          value={value}
          onChange={(event) => onChange(path, Number(event.target.value))}
          className={fieldClass}
        />
      </label>
    );
  }

  const stringValue = typeof value === "string" ? value : "";
  const lowerName = name.toLowerCase();
  const isLongText =
    lowerName.includes("bio") ||
    lowerName.includes("description") ||
    lowerName.includes("quote") ||
    lowerName.includes("introduction") ||
    lowerName === "body";

  return (
    <div>
      <label className="block text-sm font-medium">
        {labelText}
        {isLongText ? (
          <textarea
            rows={4}
            value={stringValue}
            onChange={(event) => onChange(path, event.target.value)}
            className={`${fieldClass} resize-y leading-relaxed`}
          />
        ) : (
          <input
            value={stringValue}
            onChange={(event) => onChange(path, event.target.value)}
            className={fieldClass}
          />
        )}
      </label>
      {onVisibilityChange && (
        <div className="mt-1 flex justify-end">
          <VisibilityButton
            visible={isVisible !== false}
            label={labelText}
            onClick={onVisibilityChange}
          />
        </div>
      )}
    </div>
  );
}
