import { access, cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

export function sites() {
  let root = process.cwd();

  return {
    name: "sites",
    apply: "build",
    configResolved(config) {
      root = config.root;
    },
    async closeBundle() {
      const buildDirectory = resolve(root, "dist");
      const outputDirectory = resolve(root, "dist", ".openai");
      const hostingConfig = resolve(root, ".openai", "hosting.json");

      // Wrangler may emit local-only environment files during a production
      // bundle. They must never become part of a Sites archive.
      await Promise.all([
        rm(resolve(buildDirectory, ".dev.vars"), { force: true }),
        rm(resolve(buildDirectory, "server", ".dev.vars"), { force: true }),
        rm(resolve(buildDirectory, "velikovskoe", ".dev.vars"), { force: true }),
        rm(resolve(buildDirectory, "favicon-candidates"), { recursive: true, force: true }),
        rm(resolve(buildDirectory, "logo-candidates"), { recursive: true, force: true }),
        rm(resolve(buildDirectory, "client", "favicon-candidates"), { recursive: true, force: true }),
        rm(resolve(buildDirectory, "client", "logo-candidates"), { recursive: true, force: true }),
      ]);

      await rm(outputDirectory, { recursive: true, force: true });
      await mkdir(outputDirectory, { recursive: true });
      if (await exists(hostingConfig)) {
        await cp(hostingConfig, resolve(outputDirectory, "hosting.json"));
      }
    },
  };
}
