import { BuiltOnStrip } from "../components/BuiltOnStrip";
import { Cta } from "../components/Cta";
import { Faq } from "../components/Faq";
import { Features } from "../components/Features";
import { Footer } from "../components/Footer";
import { Hero } from "../components/Hero";
import { Intro } from "../components/Intro";
import { Protection } from "../components/Protection";
import { getProof } from "../lib/proof";
import { appSettings, getAgents } from "../lib/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const chainId = appSettings().chain.id;
  // The page must load even when an RPC or API is slow, so each read fails to an empty state.
  const agents = await getAgents().catch(() => []);
  const featured = [...agents.filter((agent) => agent.viaPayday), ...agents.filter((agent) => !agent.viaPayday)].slice(0, 3);
  const proof = getProof();

  return (
    <>
      <Intro />
      <main>
        <Hero proof={proof} />
        <BuiltOnStrip />
        <Features agents={featured} chainId={chainId} />
        <Protection proof={proof} />
        <Faq />
        <div className="glow-bottom">
          <Cta />
          <Footer />
        </div>
      </main>
    </>
  );
}
