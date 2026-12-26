import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import {
  getPortfolioSnapshot,
  PortfolioSaveStartTimeout,
  savePortfolioData,
} from "@/lib/content-store";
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
      return response.status(200).json(await getPortfolioSnapshot());
    } catch (error) {
      console.error("Failed to load portfolio content", error);
      return response.status(500).json({ error: "Unable to load site content" });
    }
  }

  if (request.method === "PUT") {
    const { content, version } = request.body ?? {};
    if (!isPortfolioData(content) ||
        !(version === null || (Number.isSafeInteger(version) && version > 0))) {
      return response.status(400).json({ error: "Invalid portfolio content" });
    }

    try {
      const saved = await savePortfolioData(content, version);
      if (!saved) {
        return response.status(409).json({
          error: "Content changed in another session. Reload and reconcile your edits.",
        });
      }
      return response.status(200).json({ success: true, ...saved });
    } catch (error) {
      if (error instanceof PortfolioSaveStartTimeout) {
        console.warn("Timed out starting the portfolio save transaction");
        return response.status(503).json({
          error: "The database took too long to respond. Your changes are still in the editor. Try saving again.",
        });
      }
      console.error("Failed to save portfolio content", error);
      return response.status(500).json({ error: "Unable to save site content" });
    }
  }

  response.setHeader("Allow", ["GET", "PUT"]);
  return response.status(405).json({ error: "Method not allowed" });
}
