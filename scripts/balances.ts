import { erc20Abi, formatEther, formatUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { assertChain, loadSettings, publicClientFor, requirePrivateKey } from "../packages/core/src";
import { loadDotEnv } from "./env";

loadDotEnv();
const settings = loadSettings();
await assertChain(settings);
const client = publicClientFor(settings);

const roles = ["ENTRY_WALLET_PRIVATE_KEY", "AGENT_OPERATOR_PRIVATE_KEY"];
if (settings.network === "testnet") roles.push("OWNER_PRIVATE_KEY_TESTNET");

console.log(`${settings.network} (chain ${settings.chain.id})`);
for (const name of roles) {
  const { address } = privateKeyToAccount(requirePrivateKey(name));
  const celo = formatEther(await client.getBalance({ address }));
  const usdt = await client.readContract({
    address: settings.tokens.USDT!,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [address],
  });
  const role = name.replace(/_PRIVATE_KEY.*/, "").padEnd(15);
  console.log(`  ${role} ${address}  CELO ${celo}  USDT ${formatUnits(usdt, 6)}`);
}
