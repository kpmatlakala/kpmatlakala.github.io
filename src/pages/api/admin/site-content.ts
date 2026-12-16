import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getPortfolioData, savePortfolioData } from "@/lib/content-store";
import { isPortfolioData } from "@/lib/portfolio-validation";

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
      return response.status(200).json({ content: await getPortfolioData() });
    } catch (error) {
      console.error("Failed to load portfolio content", error);
      return response.status(500).json({ error: "Unable to load site content" });
    }
  }

  if (request.method === "PUT") {
    if (!isPortfolioData(request.body)) {
      return response.status(400).json({ error: "Invalid portfolio content" });
    }

    try {
      const content = await savePortfolioData(request.body);
      return response.status(200).json({ success: true, content });
    } catch (error) {
      console.error("Failed to save portfolio content", error);
      return response.status(500).json({ error: "Unable to save site content" });
    }
  }

  response.setHeader("Allow", ["GET", "PUT"]);
  return response.status(405).json({ error: "Method not allowed" });
}
