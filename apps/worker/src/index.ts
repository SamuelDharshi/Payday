import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { assertChain, loadSettings } from "../../../packages/core/src";

const envFile = resolve(import.meta.dirname, "../../../.env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const settings = loadSettings();
await assertChain(settings);
console.log(`worker connected to ${settings.network} (chain ${settings.chain.id}); no jobs yet`);
