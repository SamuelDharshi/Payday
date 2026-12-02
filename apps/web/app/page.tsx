import { AgentsTeaser } from "../components/AgentsTeaser";
import { Footer } from "../components/Footer";
import { Hero } from "../components/Hero";
import { HowItWorks } from "../components/HowItWorks";
import { SceneLoader } from "../components/scene/SceneLoader";
import { appSettings, getAgents } from "../lib/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const chainId = appSettings().chain.id;
  // The landing page must load even when the RPC is slow, so a failed read shows no cards.
  const agents = await getAgents().catch(() => []);
  const featured = [...agents.filter((agent) => agent.viaPayday), ...agents.filter((agent) => !agent.viaPayday)].slice(0, 3);

  return (
    <>
      <SceneLoader endTrigger="#teaser" />
      <main>
        <Hero />
        <HowItWorks />
        <AgentsTeaser agents={featured} chainId={chainId} />
      </main>
      <Footer />
    </>
  );
}
