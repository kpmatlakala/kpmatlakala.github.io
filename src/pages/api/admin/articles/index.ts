import { randomUUID } from "node:crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { getAllArticles, saveArticle } from "@/lib/content-store";

const articleInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(180),
  excerpt: z.string().max(500),
  body: z.string().trim().min(1),
  status: z.enum(["draft", "published"]),
});

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse
) {
  const session = await getServerSession(request, response, authOptions);
  if (!session) {
    return response.status(401).json({ error: "Authentication required" });
  }

  if (request.method === "GET") {
    try {
      return response.status(200).json({ articles: await getAllArticles() });
    } catch (error) {
      console.error("Failed to load admin articles", error);
      return response.status(500).json({ error: "Unable to load articles" });
    }
  }

  if (request.method === "POST") {
    const parsed = articleInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return response.status(400).json({
        error: "Invalid article",
        details: parsed.error.flatten(),
      });
    }

    try {
      const article = {
        ...parsed.data,
        id: parsed.data.id ?? randomUUID(),
      };
      const saved = await saveArticle(article);
      if (!saved) {
        return response.status(409).json({ error: "That article slug is taken" });
      }
      return response.status(200).json({ article: saved });
    } catch (error) {
      console.error("Failed to save article", error);
      return response.status(500).json({ error: "Unable to save article" });
    }
  }

  response.setHeader("Allow", ["GET", "POST"]);
  return response.status(405).json({ error: "Method not allowed" });
}
