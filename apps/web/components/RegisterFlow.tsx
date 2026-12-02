"use client";

import { Check, FileText, Loader2, PenLine, Wallet } from "lucide-react";
import { buildRegistration, identityRegistryAbi, IDENTITY_REGISTRY, toDataUri } from "@payday/core/erc8004";
import { buildAndSendTx } from "@payday/core/tx";
import Link from "next/link";
import { useState } from "react";
import {
  createPublicClient,
  createWalletClient,
  custom,
  encodeFunctionData,
  getAddress,
  parseEventLogs,
  type Address,
  type EIP1193Provider,
} from "viem";
import { celo, celoSepolia } from "viem/chains";
import { CHAIN_NAMES } from "../lib/explorer";
import { ExplorerLink } from "./ExplorerLink";

type Props = { chainId: number; attributionCode: string };
type Step = 0 | 1 | 2 | 3;
type Form = { name: string; description: string; website: string };
type Errors = Partial<Record<keyof Form, string>>;

const STEPS = [
  { label: "Wallet", icon: Wallet },
  { label: "Details", icon: FileText },
  { label: "Sign", icon: PenLine },
  { label: "Done", icon: Check },
];

const CHAINS = { [celo.id]: celo, [celoSepolia.id]: celoSepolia } as const;

function provider(): EIP1193Provider | undefined {
  return (window as unknown as { ethereum?: EIP1193Provider }).ethereum;
}

function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Give the agent a name.";
  else if (form.name.trim().length > 60) errors.name = "60 characters at most.";
  if (form.description.length > 280) errors.description = "280 characters at most.";
  if (form.website && !/^https:\/\/[^\s]+$/.test(form.website)) errors.website = "Use a full https:// address.";
  return errors;
}

const inputClass =
  "h-12 w-full rounded-xl border border-line bg-bg px-3 text-ink placeholder:text-muted focus:border-accent focus:outline-none";

export function RegisterFlow({ chainId, attributionCode }: Props) {
  const chain = CHAINS[chainId as keyof typeof CHAINS];
  const [step, setStep] = useState<Step>(0);
  const [account, setAccount] = useState<Address>();
  const [form, setForm] = useState<Form>({ name: "", description: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [result, setResult] = useState<{ agentId: string; hash: string }>();

  async function connect() {
    const ethereum = provider();
    if (!ethereum) return setMessage("No wallet found. Install MetaMask or another browser wallet.");
    setBusy(true);
    setMessage(undefined);
    try {
      const [address] = (await ethereum.request({ method: "eth_requestAccounts" })) as Address[];
      try {
        await ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: `0x${chainId.toString(16)}` }] });
      } catch {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: `0x${chainId.toString(16)}`,
              chainName: chain.name,
              nativeCurrency: chain.nativeCurrency,
              rpcUrls: [chain.rpcUrls.default.http[0]!],
              blockExplorerUrls: [chain.blockExplorers.default.url],
            },
          ],
        });
      }
      setAccount(getAddress(address!));
      setStep(1);
    } catch (error) {
      setMessage((error instanceof Error ? error.message.split("\n")[0] : undefined) ?? "Could not connect.");
    } finally {
      setBusy(false);
    }
  }

  function next() {
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(2);
  }

  async function sign() {
    const ethereum = provider();
    if (!ethereum || !account) return;
    setBusy(true);
    setMessage(undefined);
    try {
      const registration = buildRegistration({
        chainId,
        name: form.name,
        description: form.description,
        appUrl: form.website || undefined,
      });
      const transport = custom(ethereum);
      const { hash, receipt } = await buildAndSendTx(
        {
          publicClient: createPublicClient({ chain, transport }),
          walletClient: createWalletClient({ account, chain, transport }),
          attributionCode,
        },
        {
          to: IDENTITY_REGISTRY[chainId]!,
          data: encodeFunctionData({
            abi: identityRegistryAbi,
            functionName: "register",
            args: [toDataUri(registration)],
          }),
        },
      );
      const [event] = parseEventLogs({ abi: identityRegistryAbi, eventName: "Registered", logs: receipt.logs });
      setResult({ agentId: event ? event.args.agentId.toString() : "?", hash });
      setStep(3);
    } catch (error) {
      const text = (error instanceof Error ? error.message.split("\n")[0] : undefined) ?? "The transaction failed.";
      setMessage(/rejected|denied/i.test(text) ? "You rejected the request in your wallet." : text);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <ol className="flex items-center gap-2" aria-label="Progress">
        {STEPS.map((item, index) => {
          const Icon = item.icon;
          const done = index < step;
          const current = index === step;
          return (
            <li key={item.label} className="flex flex-1 items-center gap-2" aria-current={current ? "step" : undefined}>
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 ${
                  current ? "bg-accent text-accent-ink" : done ? "bg-ok/20 text-ok" : "bg-surface-2 text-muted"
                }`}
              >
                {done ? <Check size={16} /> : <Icon size={16} />}
              </span>
              <span className={`hidden text-sm sm:block ${current ? "text-ink" : "text-muted"}`}>{item.label}</span>
              {index < STEPS.length - 1 && <span className="h-px flex-1 bg-line" />}
            </li>
          );
        })}
      </ol>

      <div className="enter mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8" key={step}>
        {step === 0 && (
          <div className="grid gap-5">
            <h2 className="font-sub text-xl font-medium">Connect a wallet</h2>
            <p className="text-sm text-muted">
              The wallet you connect owns the agent. Network: {CHAIN_NAMES[chainId]}.
            </p>
            <button
              type="button"
              onClick={connect}
              disabled={busy}
              className="inline-flex h-12 w-fit items-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-ink transition-transform hover:-translate-y-px disabled:opacity-60"
            >
              {busy && <Loader2 size={16} className="animate-spin" />}
              Connect wallet
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-5">
            <h2 className="font-sub text-xl font-medium">Agent details</h2>
            <label className="grid gap-2 text-sm">
              Name
              <input
                className={inputClass}
                value={form.name}
                maxLength={60}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <span className="text-danger">{errors.name}</span>}
            </label>
            <label className="grid gap-2 text-sm">
              What it does
              <textarea
                className={`${inputClass} h-28 resize-none py-3`}
                value={form.description}
                maxLength={280}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
              {errors.description && <span className="text-danger">{errors.description}</span>}
            </label>
            <label className="grid gap-2 text-sm">
              Website (optional)
              <input
                className={inputClass}
                value={form.website}
                placeholder="https://"
                onChange={(event) => setForm({ ...form, website: event.target.value })}
                aria-invalid={Boolean(errors.website)}
              />
              {errors.website && <span className="text-danger">{errors.website}</span>}
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={next}
                className="inline-flex h-12 items-center rounded-lg bg-accent px-5 font-medium text-accent-ink transition-transform hover:-translate-y-px"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5">
            <h2 className="font-sub text-xl font-medium">Review and sign</h2>
            <dl className="grid gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Name</dt>
                <dd className="text-right">{form.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Owner</dt>
                <dd>{account && <ExplorerLink chainId={chainId} kind="address" value={account} />}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Registry</dt>
                <dd>
                  <ExplorerLink chainId={chainId} kind="address" value={IDENTITY_REGISTRY[chainId]!} />
                </dd>
              </div>
            </dl>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={busy}
                className="inline-flex h-12 items-center rounded-lg border border-line-strong px-5 transition-colors hover:border-accent disabled:opacity-60"
              >
                Back
              </button>
              <button
                type="button"
                onClick={sign}
                disabled={busy}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-ink transition-transform hover:-translate-y-px disabled:opacity-60"
              >
                {busy && <Loader2 size={16} className="animate-spin" />}
                {busy ? "Waiting for your wallet" : "Sign and register"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && result && (
          <div className="grid gap-5">
            <span className="flex size-12 items-center justify-center rounded-full bg-ok/20 text-ok">
              <Check size={22} />
            </span>
            <h2 className="font-sub text-xl font-medium">
              Registered as agent <span className="tabular">#{result.agentId}</span>
            </h2>
            <p className="text-sm text-muted">
              Transaction <ExplorerLink chainId={chainId} kind="tx" value={result.hash} />
            </p>
            <Link
              href="/agents"
              className="inline-flex h-12 w-fit items-center rounded-lg bg-accent px-5 font-medium text-accent-ink transition-transform hover:-translate-y-px"
            >
              See it in Agents
            </Link>
          </div>
        )}

        {message && (
          <p role="alert" className="mt-5 text-sm text-danger">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
