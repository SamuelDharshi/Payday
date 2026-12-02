// Registers Payday on ERC-8004 from the entry wallet. Testnet only until GO MAINNET.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { encodeFunctionData, formatEther, parseEventLogs } from "viem";
import {
  assertChain, attributionCode, buildAndSendTx, buildRegistration, IDENTITY_REGISTRY, identityRegistryAbi,
  loadSettings, publicClientFor, requirePrivateKey, toDataUri, walletClientFor,
} from "../packages/core/src";
import { loadDotEnv } from "./env";

loadDotEnv();
const settings = loadSettings();
if (settings.network !== "testnet") throw new Error("Mainnet registration waits for GO MAINNET");
await assertChain(settings);

const record = `deployments/erc8004-${settings.network}.json`;
type Proof = { agentId: string; owner: string; registry: string; registerTx: string; setUriTx: string };
// A record without setUriTx means an earlier run stopped halfway: finish it, never register twice.
const previous = existsSync(record) ? (JSON.parse(readFileSync(record, "utf8")) as Proof) : undefined;
if (previous?.setUriTx) throw new Error(`${record} exists: already registered. Not registering twice.`);

const publicClient = publicClientFor(settings);
const walletClient = walletClientFor(settings, requirePrivateKey("ENTRY_WALLET_PRIVATE_KEY"));
const { address } = walletClient.account;
const balance = await publicClient.getBalance({ address });
if (balance === 0n) throw new Error(`ENTRY_WALLET ${address} has ${formatEther(balance)} CELO; fund it first`);

const deps = {
  publicClient,
  walletClient,
  attributionCode: attributionCode(settings.network, process.env.ATTRIBUTION_TAG),
};
const registry = IDENTITY_REGISTRY[settings.chain.id]!;
const chainId = settings.chain.id;
const appUrl = process.env.NEXT_PUBLIC_APP_URL;

async function register(): Promise<Proof> {
  const registered = await buildAndSendTx(deps, {
    to: registry,
    data: encodeFunctionData({
      abi: identityRegistryAbi,
      functionName: "register",
      args: [toDataUri(buildRegistration({ chainId, appUrl }))],
    }),
  });
  // Read the id from the event: the simulated return value can be stale.
  const [event] = parseEventLogs({ abi: identityRegistryAbi, eventName: "Registered", logs: registered.receipt.logs });
  if (!event) throw new Error(`No Registered event in ${registered.hash}`);
  const agentId = event.args.agentId.toString();
  return { agentId, owner: address, registry, registerTx: registered.hash, setUriTx: "" };
}

const proof = previous ?? (await register());
const agentId = BigInt(proof.agentId);
mkdirSync("deployments", { recursive: true });
writeFileSync(record, JSON.stringify(proof, null, 2));

const setUri = {
  to: registry,
  data: encodeFunctionData({
    abi: identityRegistryAbi,
    functionName: "setAgentURI",
    args: [agentId, toDataUri(buildRegistration({ chainId, agentId, appUrl }))],
  }),
};
// Public RPCs are load balanced: a node may not have seen the registration yet.
for (let attempt = 1; ; attempt++) {
  try {
    await publicClient.call({ account: walletClient.account, ...setUri });
    break;
  } catch (error) {
    if (attempt === 10) throw error;
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}

const updated = await buildAndSendTx(deps, setUri);
proof.setUriTx = updated.hash;
writeFileSync(record, JSON.stringify(proof, null, 2));

console.log(`agent ${agentId} registered by ${address}`);
for (const tx of [proof.registerTx, proof.setUriTx]) console.log(`  ${settings.explorer}/tx/${tx}`);
console.log(`Set ERC8004_AGENT_ID=${agentId} in .env`);
