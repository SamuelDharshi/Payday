import type { Address, Chain } from "viem";
import { celo, celoSepolia } from "viem/chains";
import { CELO, CELO_SEPOLIA, type NetworkConfig as AltanaNetwork } from "@altananetwork/sdk";

export type Network = "testnet" | "mainnet";

export type TokenSymbol = "USDT" | "cNGN";

export type NetworkSettings = {
  network: Network;
  chain: Chain;
  altana: AltanaNetwork;
  rpcEnvVar: "CELO_RPC_URL_TESTNET" | "CELO_RPC_URL_MAINNET";
  /** Used when the env var is empty. Mainnet has none on purpose. */
  defaultRpcUrl?: string;
  explorer: string;
  tokens: Partial<Record<TokenSymbol, Address>>;
  /** Undefined where Textile has no deployment. */
  textileReactor?: Address;
};

export const NETWORKS: Record<Network, NetworkSettings> = {
  testnet: {
    network: "testnet",
    chain: celoSepolia,
    altana: CELO_SEPOLIA,
    rpcEnvVar: "CELO_RPC_URL_TESTNET",
    defaultRpcUrl: "https://forno.celo-sepolia.celo-testnet.org",
    explorer: "https://sepolia.celoscan.io",
    // Fee token listed by Altana's testnet relay. Textile has no Celo Sepolia, so no cNGN.
    tokens: { USDT: "0xd077A400968890Eacc75cdc901F0356c943e4fDb" },
  },
  mainnet: {
    network: "mainnet",
    chain: celo,
    altana: CELO,
    rpcEnvVar: "CELO_RPC_URL_MAINNET",
    explorer: "https://celoscan.io",
    tokens: {
      USDT: "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e",
      cNGN: "0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f",
    },
    textileReactor: "0xa9AA0a64769cBed4d3B1Ceb4Df01CdE915C235b3",
  },
};

export const TEXTILE_API_BASE = "https://api.textilecredit.com/v2";

export function parseNetwork(value: string | undefined): Network {
  if (value === "testnet" || value === "mainnet") return value;
  throw new Error(`NETWORK must be "testnet" or "mainnet", got ${JSON.stringify(value)}`);
}
