import { describe, expect, it } from "vitest";
import { fromDataSuffix } from "@celo/attribution-tags";
import { createWalletClient, custom, parseTransaction, type Hex } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { celoSepolia } from "viem/chains";
import { PAYOUT_SIGNATURE, sessionPermissions } from "../src/altana";
import { attributionCode, hasSuffix, withSuffix } from "../src/attribution";
import { loadSettings, requirePrivateKey } from "../src/env";
import { parseRegistration } from "../src/agents";
import { buildRegistration, toDataUri } from "../src/erc8004";
import { buildAndSendTx, sendExpectingRevert } from "../src/tx";

const CODE = "celo_unit_test";
const TO = "0x000000000000000000000000000000000000dEaD";

/** Test helper: a node stub that records the signed bytes leaving the wallet client. */
function recordingDeps() {
  const sent: Hex[] = [];
  const walletClient = createWalletClient({
    account: privateKeyToAccount(generatePrivateKey()),
    chain: celoSepolia,
    transport: custom({
      request: async ({ method, params }: { method: string; params?: unknown[] }) => {
        if (method === "eth_chainId") return "0xaa044c";
        if (method === "eth_getTransactionCount") return "0x0";
        if (method === "eth_estimateGas") return "0x186a0";
        if (method === "eth_maxPriorityFeePerGas") return "0x1";
        if (method === "eth_getBlockByNumber") return { baseFeePerGas: "0x1" };
        if (method === "eth_sendRawTransaction") {
          sent.push(params![0] as Hex);
          return `0x${"11".repeat(32)}`;
        }
        throw new Error(`unexpected ${method}`);
      },
    }),
  });
  const publicClient = {
    call: async () => ({}),
    waitForTransactionReceipt: async () => ({ status: "success" }),
  } as never;
  return { sent, deps: { walletClient, publicClient, attributionCode: CODE } };
}

describe("attribution", () => {
  it.each([
    ["contract call", { to: TO, data: "0x12345678" }],
    ["plain value transfer", { to: TO, value: 1n }],
    ["contract deployment", { data: "0x6000" }],
  ] as const)("every outbound tx carries the suffix: %s", async (_name, request) => {
    const { sent, deps } = recordingDeps();
    await buildAndSendTx(deps, request);
    expect(sent).toHaveLength(1);
    const data = parseTransaction(sent[0]!).data!;
    expect(hasSuffix(data, CODE)).toBe(true);
    expect(fromDataSuffix(data)?.codes).toEqual([CODE]);
  });

  it("tags a deliberately reverting tx and will not send one that would succeed", async () => {
    const { sent, deps } = recordingDeps();
    await expect(sendExpectingRevert(deps, { to: TO })).rejects.toThrow(/nothing was sent/);
    expect(sent).toHaveLength(0);

    const reverting = {
      call: async () => {
        throw new Error("execution reverted");
      },
      waitForTransactionReceipt: async () => ({ status: "reverted" }),
    } as never;
    await sendExpectingRevert({ ...deps, publicClient: reverting }, { to: TO, data: "0x12345678" });
    expect(hasSuffix(parseTransaction(sent[0]!).data!, CODE)).toBe(true);
  });

  it("does not append twice", () => {
    const once = withSuffix("0xabcdef", CODE);
    expect(withSuffix(once, CODE)).toBe(once);
  });

  it("refuses mainnet without an issued tag", () => {
    expect(() => attributionCode("mainnet", "")).toThrow(/ATTRIBUTION_TAG/);
    expect(attributionCode("testnet", "")).toBe("payday_testnet");
  });
});

describe("config", () => {
  it("keeps networks apart", () => {
    expect(loadSettings({ NETWORK: "testnet" }).chain.id).toBe(11142220);
    expect(() => loadSettings({ NETWORK: "mainnet" })).toThrow(/CELO_RPC_URL_MAINNET/);
    expect(() => loadSettings({})).toThrow(/NETWORK/);
  });

  it("does not echo a bad key", () => {
    expect(() => requirePrivateKey("K", { K: "super-secret" })).toThrow(/^K is not/);
  });
});

describe("erc-8004 registration file", () => {
  it("omits localhost endpoints and names the registry", () => {
    const file = buildRegistration({ chainId: 11142220, agentId: 7n, appUrl: "http://localhost:3000" });
    expect(file.services).toEqual([]);
    expect(file.registrations).toEqual([
      { agentId: 7, agentRegistry: "eip155:11142220:0x8004A818BFB912233c491871b3d84c89A494BD9e" },
    ]);
    const decoded = Buffer.from(toDataUri(file).split(",")[1]!, "base64").toString();
    expect(JSON.parse(decoded)).toEqual(file);
  });
});

describe("session permissions", () => {
  it("allows only payout and the swap target, never token transfer or approve", () => {
    const permissions = sessionPermissions({
      payoutRouter: TO,
      swapTarget: "0x000000000000000000000000000000000000bEEF",
      tokenCaps: [{ token: "0x000000000000000000000000000000000000cafE", limit: 5n }],
      nativeFeeCapPerDay: 1n,
    });
    expect(permissions.calls).toEqual([
      { to: TO, signature: PAYOUT_SIGNATURE },
      { to: "0x000000000000000000000000000000000000bEEF" },
    ]);
    expect(permissions.spend).toHaveLength(2);
  });
});

describe("parseRegistration", () => {
  const encode = (value: unknown) => `data:application/json;base64,${Buffer.from(JSON.stringify(value)).toString("base64")}`;

  it("reads an inline registration and keeps only https services", () => {
    const parsed = parseRegistration(
      encode({
        name: "  Scout  ",
        description: "Finds things",
        services: [
          { name: "web", endpoint: "https://scout.example" },
          { name: "bad", endpoint: "javascript:alert(1)" },
        ],
      }),
    );
    expect(parsed).toMatchObject({ name: "Scout", source: "inline", active: true });
    expect(parsed.services).toEqual([{ name: "web", endpoint: "https://scout.example" }]);
  });

  it("never treats a remote URI as readable", () => {
    expect(parseRegistration("https://internal.example/agent.json")).toMatchObject({
      name: "Unnamed agent",
      source: "external",
    });
  });

  it("survives malformed data", () => {
    expect(parseRegistration("data:application/json;base64,!!!").source).toBe("external");
  });

  it("round-trips what the registration builder produces", () => {
    const uri = toDataUri(buildRegistration({ chainId: 11142220, name: "Kobo", description: "Pays in naira" }));
    expect(parseRegistration(uri)).toMatchObject({ name: "Kobo", description: "Pays in naira" });
  });
});
