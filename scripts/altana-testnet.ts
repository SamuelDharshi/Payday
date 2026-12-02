// Phase 4 on Celo Sepolia. Every step is a real transaction or a real refusal.
// Needs CELO on AGENT_OPERATOR and OWNER.
//   1. owner sets recipient, router cap and allowance; grants the session key
//   2. session pays; our attribution code is checked in the mined transaction
//   3. the relay refuses disallowed session calls (error data recorded)
//   4. two mined, reverted payout txs sent directly by the wallet's owner key
//   5. revoke, then the session fails
//   6. probe: does Altana's spend cap count tokens pulled by a third party?
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createPrivateKeySigner, parseAttribution, signerFromPrivateKey, type Call, type Session } from "@altananetwork/sdk";
import { fromDataSuffix, verifyTx } from "@celo/attribution-tags";
import {
  BaseError, ContractFunctionRevertedError, encodeFunctionData, erc20Abi, formatEther, getAddress, parseAbi,
  parseEther, parseUnits, type Address, type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import {
  altanaClientFor, assertChain, attributionCode, buildAndSendTx, loadSettings, publicClientFor, requireEnv,
  requirePrivateKey, sendExpectingRevert, sessionPermissions, walletClientFor,
} from "../packages/core/src";
import { loadDotEnv } from "./env";

loadDotEnv();
const settings = loadSettings();
if (settings.network !== "testnet") throw new Error("This script runs on testnet only");
await assertChain(settings);

const code = attributionCode(settings.network, process.env.ATTRIBUTION_TAG);
const publicClient = publicClientFor(settings);
const operator = walletClientFor(settings, requirePrivateKey("AGENT_OPERATOR_PRIVATE_KEY"));
const ownerKey = requirePrivateKey("OWNER_PRIVATE_KEY_TESTNET");
const owner = walletClientFor(settings, ownerKey);
const ownerSigner = signerFromPrivateKey(ownerKey);
const ownerAddress = owner.account.address;
const recipient = getAddress(requireEnv("TEST_RECIPIENT_ADDRESS"));
const stranger = privateKeyToAccount(requirePrivateKey("ENTRY_WALLET_PRIVATE_KEY")).address;

for (const [label, address] of [["AGENT_OPERATOR", operator.account.address], ["OWNER", ownerAddress]] as const) {
  const balance = await publicClient.getBalance({ address });
  if (balance < parseEther("0.5")) {
    throw new Error(`${label} ${address} has ${formatEther(balance)} CELO; fund it from the Celo Sepolia faucet`);
  }
}

const routerAbi = parseAbi([
  "function setAllowed(address recipient, bool isAllowed)",
  "function setCap(address token, uint256 limit, uint256 period)",
  "function payout(address token, address recipient, uint256 amount)",
  "function allowed(address wallet, address recipient) view returns (bool)",
  "function available(address wallet, address token) view returns (uint256)",
  "error RecipientNotAllowed(address wallet, address recipient)",
  "error CapExceeded(address token, uint256 requested, uint256 available)",
]);
const tokenAbi = parseAbi(["function mint(address to, uint256 value)"]);
const unit = (v: string) => parseUnits(v, 6);
const MONTH = 30n * 24n * 3600n;

type Proof = { step: string; outcome: string; tx?: string; tagCodes?: string[]; detail?: string };
const proof: Proof[] = [];
function record(entry: Proof) {
  proof.push(entry);
  const link = entry.tx ? ` ${settings.explorer}/tx/${entry.tx}` : "";
  const detail = entry.detail ? `\n    ${entry.detail.slice(0, 600)}` : "";
  console.log(`[${entry.outcome}] ${entry.step}${link}${detail}`);
  mkdirSync("deployments", { recursive: true });
  writeFileSync("deployments/altana-testnet.json", JSON.stringify(proof, null, 2));
  if (["NOT ENFORCED", "UNTAGGED"].includes(entry.outcome)) process.exitCode = 1;
}

/** Records a mined tx and whether our code is in it, read from the chain. */
async function recordTx(step: string, hash: Hex | undefined, outcome = "ok", sdkCannotTag = false) {
  if (!hash) return record({ step, outcome, detail: "no transaction hash returned" });
  await publicClient.waitForTransactionReceipt({ hash });
  const { input } = await publicClient.getTransaction({ hash });
  // Direct txs end with the suffix; relayed ones carry it inside an intent.
  const direct = fromDataSuffix(input)?.codes;
  const relayed = direct ? undefined : (await verifyTx({ client: publicClient, hash }))?.codes;
  const codes = direct ?? relayed;
  record({ step, outcome, tx: hash, tagCodes: codes });
  if (!codes?.includes(code)) {
    record({
      step: `attribution code missing: ${step}`,
      outcome: sdkCannotTag ? "untagged (SDK limit)" : "UNTAGGED",
      tx: hash,
      detail: `expected ${code}; Celo decoder: ${JSON.stringify(codes ?? null)}; ` +
        `raw marker scan: ${JSON.stringify(parseAttribution(input)?.codes ?? null)}`,
    });
  }
}

const operatorDeps = { publicClient, walletClient: operator, attributionCode: code };
const ownerDeps = { publicClient, walletClient: owner, attributionCode: code };

async function deploy(artifact: string): Promise<Address> {
  const { bytecode } = JSON.parse(readFileSync(artifact, "utf8")) as { bytecode: { object: Hex } };
  const { hash, receipt } = await buildAndSendTx(operatorDeps, { data: bytecode.object });
  await recordTx(`deploy ${artifact.split("/").pop()} at ${receipt.contractAddress}`, hash);
  return receipt.contractAddress!;
}

const router = await deploy("contracts/out/PayoutRouter.sol/PayoutRouter.json");
const token = await deploy("contracts/out/TestToken.sol/TestToken.json");

const mint = await buildAndSendTx(operatorDeps, {
  to: token,
  data: encodeFunctionData({ abi: tokenAbi, functionName: "mint", args: [ownerAddress, unit("1000")] }),
});
await recordTx("mint test token to wallet", mint.hash);

const altana = altanaClientFor(settings, code);
const wallet = await altana.createWallet({ signer: ownerSigner });

const setup = await altana.execute({
  wallet,
  signer: ownerSigner,
  calls: [
    { to: router, data: encodeFunctionData({ abi: routerAbi, functionName: "setAllowed", args: [recipient, true] }) },
    { to: router, data: encodeFunctionData({ abi: routerAbi, functionName: "setCap", args: [token, unit("100"), MONTH] }) },
    { to: token, data: encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [router, unit("500")] }) },
  ],
});
if (setup.status !== "CONFIRMED") throw new Error(`Owner setup ${setup.status}`);
await recordTx("owner sets recipient, router cap 100 per 30 days, allowance 500", setup.transactionHash);

async function grant(label: string, altanaCap: string): Promise<Session> {
  const session = await altana.grantSession({
    wallet,
    signer: ownerSigner,
    sessionSigner: createPrivateKeySigner(),
    expiry: Math.floor(Date.now() / 1000) + 3600,
    permissions: sessionPermissions({
      payoutRouter: router,
      tokenCaps: [{ token, limit: unit(altanaCap) }],
      nativeFeeCapPerDay: parseEther("1"),
    }),
  });
  if (session.status !== "granted") {
    const legs = JSON.stringify(session.legs, (_k, v) => (typeof v === "bigint" ? v.toString() : v));
    throw new Error(`Grant failed: ${legs}`);
  }
  await recordTx(label, session.transactionHash, "ok", true);
  return session;
}

// Altana cap (1000) sits above the router cap (100), so refusals here come from the router.
const session = await grant("grant session key", "1000");

const routerCall = (
  functionName: "payout" | "setAllowed" | "setCap",
  args: readonly unknown[],
): Call => ({ to: router, data: encodeFunctionData({ abi: routerAbi, functionName, args } as never) });
const payout = (to: Address, amount: string) => routerCall("payout", [token, to, unit(amount)]);
const balanceOf = (who: Address) =>
  publicClient.readContract({ address: token, abi: erc20Abi, functionName: "balanceOf", args: [who] });

async function mustPay(step: string, amount: string) {
  const before = await balanceOf(recipient);
  const result = await altana.execute({ session, calls: payout(recipient, amount) });
  if (result.status !== "CONFIRMED") throw new Error(`${step}: ${result.status}`);
  await recordTx(step, result.transactionHash);
  if ((await balanceOf(recipient)) - before !== unit(amount)) throw new Error(`${step}: balance did not move`);
}

/** Everything the SDK error carries, so the refusal data is on record. */
function errorData(error: unknown): string {
  const parts: string[] = [];
  for (let e = error as Record<string, unknown> | undefined; e; e = e.cause as typeof e) {
    parts.push(JSON.stringify({ message: e.message, details: e.details, data: e.data, code: e.code }));
  }
  return parts.join(" <- ");
}

/** Refused means: not confirmed or pending, and the watched balance did not move. */
async function mustRefuse(step: string, using: Session, call: Call, watch: Address) {
  const before = await balanceOf(watch);
  let state = "threw";
  let detail: string;
  let tx: string | undefined;
  try {
    const result = await altana.execute({ session: using, calls: call });
    state = result.status;
    tx = result.transactionHash;
    detail = JSON.stringify(result);
  } catch (error) {
    detail = errorData(error);
  }
  const moved = (await balanceOf(watch)) !== before;
  const refused = state !== "CONFIRMED" && state !== "PENDING" && !moved;
  record({ step, outcome: refused ? "refused" : "NOT ENFORCED", tx, detail });
}

await mustPay("session payout of 10", "10");
await mustRefuse("session: over router cap (150, 90 left)", session, payout(recipient, "150"), recipient);
await mustRefuse("session: unlisted recipient", session, payout(stranger, "1"), stranger);
await mustRefuse("session: add a recipient", session, routerCall("setAllowed", [stranger, true]), stranger);
await mustRefuse("session: raise the router cap", session, routerCall("setCap", [token, unit("9999"), MONTH]), recipient);
await mustRefuse(
  "session: direct token transfer",
  session,
  { to: token, data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [stranger, unit("1")] }) },
  stranger,
);

const read = { address: router, abi: routerAbi } as const;
const strangerAllowed = await publicClient.readContract({ ...read, functionName: "allowed", args: [ownerAddress, stranger] });
const left = await publicClient.readContract({ ...read, functionName: "available", args: [ownerAddress, token] });
if (strangerAllowed || left !== unit("90")) {
  record({ step: "router settings unchanged by session", outcome: "NOT ENFORCED", detail: `${strangerAllowed} ${left}` });
}
// Control: the session still works, so the refusals above were not an outage.
await mustPay("control: session payout of 1 after the refusals", "1");

/** Sent by the owner key from the wallet itself: the relay never mines a refused session call. */
async function mineRefusal(step: string, to: Address, amount: string, expected: string) {
  const args = [token, to, unit(amount)] as const;
  const reason = await publicClient
    .simulateContract({ ...read, account: ownerAddress, functionName: "payout", args })
    .then(
      () => "none",
      (e: unknown) => {
        const revert = e instanceof BaseError ? e.walk((x) => x instanceof ContractFunctionRevertedError) : null;
        return revert instanceof ContractFunctionRevertedError ? (revert.data?.errorName ?? "unknown") : String(e);
      },
    );
  if (reason !== expected) throw new Error(`${step}: expected ${expected}, simulation gave ${reason}`);
  const { hash } = await sendExpectingRevert(ownerDeps, { to: router, data: payout(to, amount).data });
  await recordTx(`mined revert (${expected}), sent by owner key: ${step}`, hash, "reverted");
}

await mineRefusal("payout to unlisted recipient", stranger, "1", "RecipientNotAllowed");
await mineRefusal("payout over the period cap", recipient, "150", "CapExceeded");

async function revoke(label: string, target: Session) {
  const revoked = await altana.revokeSession({ wallet, signer: ownerSigner, session: target });
  if (revoked.status !== "revoked") throw new Error(`${label} failed`);
  // Altana SDK 1.2.0 passes no attribution to grantSession or revokeSession.
  await recordTx(label, revoked.transactionHash, "ok", true);
}

await revoke("revoke session", session);
await mustRefuse("session: payout after revoke", session, payout(recipient, "1"), recipient);

// Informational. The Textile swap leg also moves USDT by a third party's transferFrom.
const probe = await grant("grant probe session (Altana cap 5)", "5");
const probed = await altana.execute({ session: probe, calls: payout(recipient, "10") }).then(
  (r) => ({ status: r.status, detail: JSON.stringify(r) }),
  (e: unknown) => ({ status: "FAILED", detail: errorData(e) }),
);
record({
  step: "probe: 10 pulled by the router under an Altana cap of 5",
  outcome: probed.status === "CONFIRMED" ? "CAP DID NOT COUNT IT" : "refused (check the reason)",
  detail: probed.detail,
});
await revoke("revoke probe session", probe);
