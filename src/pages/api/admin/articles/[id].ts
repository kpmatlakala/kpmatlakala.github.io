import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { deleteArticle } from "@/lib/content-store";

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse
) {
  const session = await getServerSession(request, response, authOptions);
  if (!session) {
    return response.status(401).json({ error: "Authentication required" });
  }

  if (request.method !== "DELETE") {
    response.setHeader("Allow", ["DELETE"]);
    return response.status(405).json({ error: "Method not allowed" });
  }

  const id = request.query.id;
  if (typeof id !== "string" || !z.string().uuid().safeParse(id).success) {
    return response.status(400).json({ error: "Invalid article ID" });
  }

  try {
    await deleteArticle(id);
    response.status(204).end();
    return;
  } catch (error) {
    console.error("Failed to delete article", error);
    return response.status(500).json({ error: "Unable to delete article" });
  }
}
