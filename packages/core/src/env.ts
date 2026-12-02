import { isHex, type Hex } from "viem";
import { NETWORKS, parseNetwork, type NetworkSettings } from "./config";

type Env = Record<string, string | undefined>;

export function requireEnv(name: string, env: Env = process.env): string {
  const value = env[name]?.trim();
  if (!value) throw new Error(`Missing required env var ${name}`);
  return value;
}

/** Never includes the value in the error. */
export function requirePrivateKey(name: string, env: Env = process.env): Hex {
  const value = requireEnv(name, env);
  if (!isHex(value) || value.length !== 66) throw new Error(`${name} is not a 32-byte 0x hex key`);
  return value;
}

export function loadSettings(env: Env = process.env): NetworkSettings & { rpcUrl: string } {
  const settings = NETWORKS[parseNetwork(env.NETWORK)];
  const rpcUrl = env[settings.rpcEnvVar]?.trim() || settings.defaultRpcUrl;
  if (!rpcUrl) throw new Error(`Missing required env var ${settings.rpcEnvVar}`);
  return { ...settings, rpcUrl };
}
