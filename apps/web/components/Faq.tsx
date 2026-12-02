import { ChevronDown } from "lucide-react";

const ITEMS = [
  {
    q: "What is Payday?",
    a: "An agent that pays a team's contributors in local currency. It turns USD₮ into cNGN, then sends it to each person.",
  },
  {
    q: "Who holds the money?",
    a: "You do. Funds stay in your wallet. The agent gets a key with limits and nothing more.",
  },
  {
    q: "What can the agent do?",
    a: "Swap USD₮ to cNGN and pay recipients you listed, up to your monthly cap. It cannot add recipients or change its own limits.",
  },
  {
    q: "What if the agent is compromised?",
    a: "The worst it can do is spend within the cap, to people you listed. You can revoke its key in one transaction.",
  },
  {
    q: "Which chain does it run on?",
    a: "Celo. Today it runs on Celo Sepolia. Mainnet follows once the swap is proven there.",
  },
  {
    q: "Where does the exchange rate come from?",
    a: "Textile FX quotes USD₮ to cNGN. The price shown on this page is read live and is indicative until a swap is made.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-32 px-8 py-24 sm:px-12">
      <h2 className="h2 mx-auto max-w-[900px] text-center">
        What people <span className="text-accent">ask.</span>
      </h2>
      <div className="mx-auto mt-16 max-w-[960px] border-t border-line">
        {ITEMS.map((item) => (
          <details key={item.q} className="group border-b border-line">
            <summary className="flex min-h-16 items-center justify-between gap-6 py-4 text-lg font-medium">
              {item.q}
              <ChevronDown size={20} className="chevron shrink-0 text-muted transition-transform duration-200" />
            </summary>
            <p className="max-w-2xl pb-6 text-ink/75">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
