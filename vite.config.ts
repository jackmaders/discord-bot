import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";
import type { UserConfig } from "vite-plus";
import type { OxlintOverride } from "vite-plus/lint";

const FULL_CHECK = process.env["FULL_CHECK"] === "1",
  VITEST = process.env["VITEST"] === "true",
  CI = Boolean(process.env["CI"]);

process.env["WRANGLER_LOG"] ??= "error";

const fmtConfig = {
  fmt: {
    ignorePatterns: [".agents/**", "drizzle/**", "worker-configuration.d.ts"],
    jsdoc: {
      descriptionWithDot: true,
      separateTagGroups: true,
    },
    overrides: [
      {
        files: ["wrangler.jsonc"],
        options: {
          trailingComma: "none",
        },
      },
    ],
    sortImports: {
      internalPattern: ["@/", "@test/"],
    },
    sortPackageJson: {
      sortScripts: true,
    },
  },
} satisfies UserConfig;

function relativeEscapePattern(depth: number) {
  return {
    message: "Leave the current slice or segment through an `@/` import.",
    regex: String.raw`^(\.\./){${String(depth)}}`,
  };
}

function restrictImports(
  patterns: { message: string; regex: string }[],
): NonNullable<OxlintOverride["rules"]> {
  return {
    "eslint/no-restricted-imports": ["error", { patterns }],
  };
}

function botLayerOverrides(): OxlintOverride[] {
  const botSrc = "src",
    sliceRootDepth = 1,
    segmentDepth = 2,
    noAppImport = {
      message: "Only `app/` composes the bot; lower layers must not import it.",
      regex: "^@/app(/|$)",
    },
    noCommandImport = {
      message: "Command slices are isolated. Move shared code to `@/shared`.",
      regex: "^@/commands(/|$)",
    },
    noDeepSliceImport = {
      message: "Import a command slice through its public `index.ts` only.",
      regex: "^@/commands/[^/]+/(?!index\\.ts$)",
    };

  return [
    {
      files: [`${botSrc}/app/*.ts`],
      rules: restrictImports([relativeEscapePattern(sliceRootDepth), noDeepSliceImport]),
    },
    {
      files: [`${botSrc}/commands/*/*.ts`],
      rules: restrictImports([relativeEscapePattern(sliceRootDepth), noAppImport, noCommandImport]),
    },
    {
      files: [`${botSrc}/commands/*/*/*.ts`, `${botSrc}/shared/*/*.ts`],
      rules: restrictImports([relativeEscapePattern(segmentDepth), noAppImport, noCommandImport]),
    },
  ];
}

const lintConfig = {
  lint: {
    categories: {
      correctness: "error",
      suspicious: "error",
    },
    ignorePatterns: ["drizzle/**", "worker-configuration.d.ts"],
    jsPlugins: ["vite-plus/oxlint-plugin"],
    options: {
      denyWarnings: FULL_CHECK,
      reportUnusedDisableDirectives: "error",
      typeAware: FULL_CHECK,
      typeCheck: FULL_CHECK,
    },
    overrides: [
      ...botLayerOverrides(),
      {
        files: ["src/**/*.ts"],
        rules: {
          "eslint/no-console": "error",
          "import/no-nodejs-modules": "error",
        },
      },
      {
        env: {
          node: true,
        },
        files: ["scripts/**/*.ts", "*.config.ts"],
        rules: {
          "import/no-nodejs-modules": "off",
        },
      },
      {
        files: ["src/**/__tests__/**/*.ts", "tests/**/*.ts"],
        rules: {
          "eslint/max-lines-per-function": "off",
          "eslint/no-magic-numbers": "off",
          "typescript/no-unsafe-type-assertion": "off",
          "vitest/no-conditional-in-test": "error",
        },
      },
    ],
    plugins: [
      "eslint",
      "typescript",
      "unicorn",
      "oxc",
      "import",
      "jsdoc",
      "promise",
      "node",
      "vitest",
    ],
  },
} satisfies UserConfig;

async function testConfig() {
  const migrations = await readD1Migrations({
    migrationsDir: "drizzle",
    migrationsPattern: "drizzle/*/migration.sql",
    projectPath: process.cwd(),
  });

  return {
    test: {
      coverage: {
        exclude: ["src/shared/db/schema/**"],
        include: ["src/**/*.ts"],
        provider: "v8",
        thresholds: {
          100: true,
          perFile: true,
        },
      },
      globals: true,
      projects: [
        {
          extends: true,
          plugins: [
            cloudflareTest({
              miniflare: {
                bindings: {
                  DISCORD_BOT_TOKEN: "test-bot-token",
                  TEST_MIGRATIONS: migrations,
                },
              },
              wrangler: {
                configPath: "wrangler.jsonc",
              },
            }),
          ],
          test: {
            include: ["src/**/__tests__/workers/**/*.spec.ts"],
            name: "workers",
            setupFiles: ["tests/vitest/setup/workers.ts"],
          },
        },
      ],
      reporters: [CI ? "default" : "dot"],
    },
  } satisfies UserConfig;
}

export default defineConfig(async () => ({
  ...fmtConfig,
  ...lintConfig,
  ...(VITEST ? await testConfig() : {}),
  resolve: {
    tsconfigPaths: true,
  },
  run: {
    tasks: {
      "check:full": {
        cache: {
          env: ["FULL_CHECK"],
          output: [],
        },
        command: "FULL_CHECK=1 vp check",
      },
    },
  },
  staged: {
    "*": "vp check --fix",
  },
}));
