import { describe, expect, it } from "vitest";
import type { OpenClawConfig } from "../config/config.ts";
import { loadModelCatalog } from "./model-catalog.ts";
import {
  installModelCatalogTestHooks,
  mockCatalogImportFailThenRecover,
} from "./model-catalog.test-harness.ts";

describe("loadModelCatalog e2e smoke", () => {
  installModelCatalogTestHooks();

  it("recovers after an import failure on the next load", async () => {
    mockCatalogImportFailThenRecover();

    const cfg = {} as OpenClawConfig;
    expect(await loadModelCatalog({ config: cfg })).toEqual([]);
    expect(await loadModelCatalog({ config: cfg })).toEqual([
      { id: "gpt-4.1", name: "GPT-4.1", provider: "openai" },
    ]);
  });
});
