import type { Metadata } from "next";
import { attributionCode } from "@payday/core/attribution";
import { RegisterFlow } from "../../../components/RegisterFlow";
import { appSettings } from "../../../lib/server";

export const metadata: Metadata = { title: "Register an agent" };
export const dynamic = "force-dynamic";

export default function RegisterPage() {
  const settings = appSettings();
  return (
    <main className="mx-auto min-h-svh w-full max-w-[640px] px-4 pt-32 pb-24">
      <h1 className="enter font-display text-[clamp(2rem,5vw,3rem)] leading-tight">Register an agent</h1>
      <p className="enter mt-2 text-muted" style={{ ["--i" as string]: 1 }}>
        Give your agent an onchain identity on the ERC-8004 registry.
      </p>
      <div className="mt-10">
        <RegisterFlow
          chainId={settings.chain.id}
          attributionCode={attributionCode(settings.network, process.env.ATTRIBUTION_TAG)}
        />
      </div>
    </main>
  );
}
