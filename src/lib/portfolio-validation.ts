import { z } from "zod";
import type { PortfolioData } from "@/lib/portfolio-data";

const skillSchema = z.object({
  name: z.string(),
  level: z.number().min(0).max(100),
  tools: z.array(z.string()),
  visible: z.boolean().optional(),
}).passthrough();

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
          z.object({ label: z.string(), value: z.string(), visible: z.boolean().optional() }).passthrough()
        ),
        socialLinks: z.array(
          z
            .object({
              platform: z.string(),
              url: z.string(),
              label: z.string(),
              visible: z.boolean().optional(),
            })
            .passthrough()
        ),
      })
      .passthrough(),
    skills: z.array(
      z
        .object({
          category: z.string(),
          skills: z.array(skillSchema),
          visible: z.boolean().optional(),
        })
        .passthrough()
    ),
    education: z.array(
      z
        .object({
          id: z.number(),
          degree: z.string().optional(),
          course: z.string().optional(),
          institution: z.string(),
          duration: z.string(),
          location: z.string(),
          description: z.string(),
          visible: z.boolean().optional(),
        })
        .passthrough()
    ),
    projects: z.array(
      z
        .object({
          id: z.number(),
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
        .passthrough()
    ),
    experience: z.array(
      z
        .object({
          id: z.number(),
          company: z.string(),
          location: z.string(),
          position: z.string(),
          duration: z.string(),
          type: z.string(),
          description: z.string(),
          achievements: z.array(z.string()),
          visible: z.boolean().optional(),
        })
        .passthrough()
    ),
    testimonials: z.array(
      z
        .object({
          id: z.number(),
          name: z.string(),
          role: z.string(),
          image: z.string(),
          quote: z.string(),
          visible: z.boolean().optional(),
        })
        .passthrough()
    ),
    services: z.array(
      z
        .object({
          id: z.number(),
          title: z.string(),
          description: z.string(),
          features: z.array(z.string()),
          visible: z.boolean().optional(),
        })
        .passthrough()
    ),
    settings: z
      .object({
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
              })
              .passthrough()
          )
          .optional(),
        projectLocations: z
          .object({
            main: z.boolean().optional(),
            blogs: z.boolean().optional(),
          })
          .passthrough()
          .optional(),
        siteCopy: z
          .object({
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
                      .passthrough()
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
              .passthrough()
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
              .passthrough()
              .optional(),
            about: z
              .object({
                heading: z.string().optional(),
                skillsHeading: z.string().optional(),
                educationHeading: z.string().optional(),
              })
              .passthrough()
              .optional(),
            experience: z
              .object({
                heading: z.string().optional(),
                introduction: z.string().optional(),
              })
              .passthrough()
              .optional(),
            projects: z
              .object({
                heading: z.string().optional(),
                introduction: z.string().optional(),
                showMoreLabel: z.string().optional(),
                showLessLabel: z.string().optional(),
              })
              .passthrough()
              .optional(),
            services: z
              .object({
                heading: z.string().optional(),
                introduction: z.string().optional(),
              })
              .passthrough()
              .optional(),
            contact: z
              .object({
                heading: z.string().optional(),
                body: z.string().optional(),
                primaryLabel: z.string().optional(),
                secondaryLabel: z.string().optional(),
              })
              .passthrough()
              .optional(),
            footer: z
              .object({
                heading: z.string().optional(),
                body: z.string().optional(),
                copyrightSuffix: z.string().optional(),
              })
              .passthrough()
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
              .passthrough()
              .optional(),
          })
          .passthrough()
          .optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export function isPortfolioData(value: unknown): value is PortfolioData {
  return portfolioDataSchema.safeParse(value).success;
}
