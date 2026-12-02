// Creates .env with fresh TESTNET-ONLY keys. Never overwrites an existing .env or prints a key.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

if (existsSync(".env")) {
  console.error(".env already exists; not touching it.");
  process.exit(1);
}

const keys = {
  ENTRY_WALLET: generatePrivateKey(),
  AGENT_OPERATOR: generatePrivateKey(),
  OWNER: generatePrivateKey(),
  TEST_RECIPIENT: generatePrivateKey(),
};

const values: Record<string, string> = {
  ENTRY_WALLET_PRIVATE_KEY: keys.ENTRY_WALLET,
  AGENT_OPERATOR_PRIVATE_KEY: keys.AGENT_OPERATOR,
  OWNER_PRIVATE_KEY_TESTNET: keys.OWNER,
  TEST_RECIPIENT_PRIVATE_KEY: keys.TEST_RECIPIENT,
  TEST_RECIPIENT_ADDRESS: privateKeyToAccount(keys.TEST_RECIPIENT).address,
  SESSION_KEY_ENCRYPTION_SECRET: randomBytes(32).toString("hex"),
};

const body = readFileSync(".env.example", "utf8").replace(
  /^([A-Z0-9_]+)=[ \t]*(#.*)?$/gm,
  (line, name: string, comment?: string) =>
    name in values ? `${name}=${values[name]}${comment ? `   ${comment}` : ""}` : line,
);
writeFileSync(".env", `# TESTNET-ONLY keys. Never send mainnet funds to these addresses.\n${body}`, { flag: "wx" });

console.log("Wrote .env (testnet-only keys). Addresses:");
for (const [role, key] of Object.entries(keys)) console.log(`  ${role.padEnd(15)} ${privateKeyToAccount(key).address}`);
