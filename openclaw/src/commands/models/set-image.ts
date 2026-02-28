import { logConfigUpdated } from "../../config/logging.ts";
import type { RuntimeEnv } from "../../runtime.ts";
import { applyDefaultModelPrimaryUpdate, updateConfig } from "./shared.ts";

export async function modelsSetImageCommand(modelRaw: string, runtime: RuntimeEnv) {
  const updated = await updateConfig((cfg) => {
    return applyDefaultModelPrimaryUpdate({ cfg, modelRaw, field: "imageModel" });
  });

  logConfigUpdated(runtime);
  runtime.log(`Image model: ${updated.agents?.defaults?.imageModel?.primary ?? modelRaw}`);
}
