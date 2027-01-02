import { z } from "zod";
import type { PortfolioData } from "@/lib/portfolio-data";
import { HEADER_TEMPLATE_IDS } from "@/lib/header-templates";

const skillSchema = z.object({
  name: z.string(),
  level: z.number().int().min(0).max(100),
  tools: z.array(z.string()),
  visible: z.boolean().optional(),
}).strip();

const portfolioDataSchema = z
  .object({
    profile: z
      .object({
        name: z.string(),
        title: z.string(),
        shortBio: z.string(),
        bio: z.string(),
        profileImage: z.string(),
        bannerImage: z.string(),
        email: z.string(),
        phone: z.string(),
        location: z.string(),
        stats: z.array(
          z.object({ label: z.string(), value: z.string(), visible: z.boolean().optional() }).strip()
        ),
        socialLinks: z.array(
          z
            .object({
              platform: z.string(),
              url: z.string(),
              label: z.string(),
              visible: z.boolean().optional(),
            })
            .strip()
        ),
      })
      .strip(),
    skills: z.array(
      z
        .object({
          category: z.string(),
          skills: z.array(skillSchema),
          visible: z.boolean().optional(),
        })
        .strip()
    ),
    education: z.array(
      z
        .object({
          id: z.int32(),
          degree: z.string().optional(),
          course: z.string().optional(),
          institution: z.string(),
          duration: z.string(),
          location: z.string(),
          description: z.string(),
          visible: z.boolean().optional(),
        })
        .strip()
    ),
    projects: z.array(
      z
        .object({
          id: z.int32(),
          title: z.string(),
          category: z.string(),
          description: z.string(),
          image: z.string(),
          year: z.string(),
          tech: z.array(z.string()),
          status: z.string(),
          liveUrl: z.string().nullable().optional(),
          githubUrl: z.string().nullable().optional(),
          featured: z.boolean(),
          visible: z.boolean().optional(),
        })
        .strip()
    ),
    experience: z.array(
      z
        .object({
          id: z.int32(),
          company: z.string(),
          location: z.string(),
          position: z.string(),
          duration: z.string(),
          type: z.string(),
          description: z.string(),
          achievements: z.array(z.string()),
          visible: z.boolean().optional(),
        })
        .strip()
    ),
    testimonials: z.array(
      z
        .object({
          id: z.int32(),
          name: z.string(),
          role: z.string(),
          image: z.string(),
          quote: z.string(),
          visible: z.boolean().optional(),
        })
        .strip()
    ),
    services: z.array(
      z
        .object({
          id: z.int32(),
          title: z.string(),
          description: z.string(),
          features: z.array(z.string()),
          visible: z.boolean().optional(),
        })
        .strip()
    ),
    settings: z
      .object({
        headerTemplate: z.enum(HEADER_TEMPLATE_IDS).optional(),
        sectionOrder: z.array(z.string().min(1)).optional(),
        hiddenSections: z
          .array(z.string())
          .optional(),
        customSections: z
          .array(
            z
              .object({
                id: z.string().min(1),
                title: z.string(),
                body: z.string(),
                visible: z.boolean().optional(),
              })
              .strip()
          )
          .optional(),
        projectLocations: z
          .object({
            main: z.boolean().optional(),
            blogs: z.boolean().optional(),
          })
          .strip()
          .optional(),
        siteCopy: z
          .object({
            effects: z
              .object({
                heroAboutParallax: z.boolean().optional(),
                ignoreReducedMotion: z.boolean().optional(),
              })
              .strip()
              .optional(),
            header: z
              .object({
                logoText: z.string().optional(),
                resumeHref: z.string().optional(),
                termsHref: z.string().optional(),
                feedbackHref: z.string().optional(),
                navItems: z
                  .array(
                    z
                      .object({
                        label: z.string(),
                        href: z.string(),
                        visible: z.boolean(),
                      })
                      .strip()
                  )
                  .optional(),
                menuHeading: z.string().optional(),
                themeLabel: z.string().optional(),
                threeDLabel: z.string().optional(),
                settingsLabel: z.string().optional(),
                resumeLabel: z.string().optional(),
                termsLabel: z.string().optional(),
                feedbackLabel: z.string().optional(),
              })
              .strip()
              .optional(),
            hero: z
              .object({
                greeting: z.string().optional(),
                namePrefix: z.string().optional(),
                studyPeriod: z.string().optional(),
                availabilityBadge: z.string().optional(),
                availabilityBadgeVisible: z.boolean().optional(),
                availabilityText: z.string().optional(),
                availabilityTextVisible: z.boolean().optional(),
                downloadCvLabel: z.string().optional(),
                downloadCvVisible: z.boolean().optional(),
                viewMyWorkLabel: z.string().optional(),
                viewMyWorkVisible: z.boolean().optional(),
              })
              .strip()
              .optional(),
            about: z
              .object({
                heading: z.string().optional(),
                skillsHeading: z.string().optional(),
                educationHeading: z.string().optional(),
              })
              .strip()
              .optional(),
            experience: z
              .object({
                heading: z.string().optional(),
                introduction: z.string().optional(),
              })
              .strip()
              .optional(),
            projects: z
              .object({
                heading: z.string().optional(),
                introduction: z.string().optional(),
                showMoreLabel: z.string().optional(),
                showLessLabel: z.string().optional(),
              })
              .strip()
              .optional(),
            services: z
              .object({
                heading: z.string().optional(),
                introduction: z.string().optional(),
              })
              .strip()
              .optional(),
            contact: z
              .object({
                heading: z.string().optional(),
                body: z.string().optional(),
                primaryLabel: z.string().optional(),
                secondaryLabel: z.string().optional(),
              })
              .strip()
              .optional(),
            footer: z
              .object({
                heading: z.string().optional(),
                body: z.string().optional(),
                copyrightSuffix: z.string().optional(),
              })
              .strip()
              .optional(),
            workAndWriting: z
              .object({
                eyebrow: z.string().optional(),
                metaDescription: z.string().optional(),
                heading: z.string().optional(),
                introduction: z.string().optional(),
                projectsNavLabel: z.string().optional(),
                articlesNavLabel: z.string().optional(),
                portfolioNavLabel: z.string().optional(),
                projectsHeading: z.string().optional(),
                articlesHeading: z.string().optional(),
                emptyArticlesHeading: z.string().optional(),
                emptyArticlesBody: z.string().optional(),
                readArticleLabel: z.string().optional(),
                backToWorkLabel: z.string().optional(),
              })
              .strip()
              .optional(),
          })
          .strip()
          .optional(),
      })
      .strip()
      .optional(),
  })
  .strip()
  .superRefine((data, context) => {
    const unique = (values: (number | string)[], path: string[]) => {
      if (new Set(values).size !== values.length) {
        context.addIssue({ code: "custom", path, message: "Duplicate portfolio identifier" });
      }
    };
    for (const key of ["education", "projects", "experience", "testimonials", "services"] as const) {
      unique(data[key].map((item) => item.id), [key]);
    }
    const settings = data.settings;
    unique(settings?.sectionOrder ?? [], ["settings", "sectionOrder"]);
    unique(settings?.hiddenSections ?? [], ["settings", "hiddenSections"]);
    unique(settings?.customSections?.map((item) => item.id) ?? [], ["settings", "customSections"]);
  });

export function isPortfolioData(value: unknown): value is PortfolioData {
  return portfolioDataSchema.safeParse(value).success;
}

// The editor may retain extra fields. Only known fields can leave the server.
export function stripUnknownPortfolioFields(value: PortfolioData): PortfolioData {
  return portfolioDataSchema.parse(value) as PortfolioData;
}
