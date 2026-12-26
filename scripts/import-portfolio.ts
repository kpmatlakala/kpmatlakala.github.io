import { config } from "dotenv";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { getDatabase } from "@/lib/database";
import { savePortfolioData } from "@/lib/content-store";
import { isPortfolioData } from "@/lib/portfolio-validation";

async function main() {
  if (!process.argv.includes("--confirm-import")) {
    throw new Error(
      "Import requires explicit confirmation: npm run portfolio:import -- --confirm-import"
    );
  }

  config({ path: [".env.local", ".env"] });
  const sourcePath = resolve(process.cwd(), ".local-data", "portfolio.json");
  const source = JSON.parse(await readFile(sourcePath, "utf8")) as unknown;
  if (!isPortfolioData(source)) {
    throw new Error("The local portfolio file does not match the portfolio schema");
  }

  const db = getDatabase();
  try {
    const existing = await db.portfolioSiteContent.findUnique({ where: { id: 1 } });
    if (existing) {
      throw new Error(
        "Portfolio content already exists in the database; import was not applied"
      );
    }

    const result = await savePortfolioData(source, null);
    if (!result) {
      throw new Error("Portfolio content was created concurrently; import was not applied");
    }

    console.log("Validated local portfolio imported as database version 1.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
