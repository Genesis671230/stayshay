import { cityMetadata } from "@/lib/city";
import { ToolShell } from "@/components/tool-shell";
import { SplitRent } from "@/components/split-rent";
import { JsonLd } from "@/components/json-ld";
import { faqLd } from "@/lib/seo";

export const generateMetadata = cityMetadata({
  title: "Split rent with roommates: free fair rent calculator (Dubai, UAE)",
  description: "Split rent and bills fairly between flatmates by room size, own bathroom and balcony, or equally per person. Share the result in your flat’s WhatsApp group.",
  keywords: ["split rent calculator", "how to split rent with roommates", "rent split by room size", "roommate rent calculator Dubai", "fair rent split master bedroom", "split bills flatmates UAE"],
  alternates: { canonical: "/tools/split-rent" },
});

const FAQ: [string, string][] = [
  ["What is the fairest way to split rent with roommates?", "Split the shared space (kitchen, hall, about a third of the rent) equally per person, and the rest by room size, with a small extra for an own bathroom or balcony. That is what this calculator does."],
  ["How much more should the master bedroom pay?", "Usually 15–30% more than a standard room, depending on its size and whether it has its own bathroom."],
  ["How do we split DEWA and Wi-Fi?", "Split bills equally per person, since everyone uses the kitchen, AC and Wi-Fi. A couple in one room counts as two people."],
  ["Is it legal to share a flat in Dubai?", "Sharing needs the landlord's consent, and partitions need a Dubai Municipality permit. Ask for written consent before you move in."],
];

export default function Page() {
  return (
    <ToolShell eyebrow="Split Rent" title="Split the rent, fairly." intro="Rooms aren’t equal, so rent shouldn’t be either. Add each room, see what everyone pays, and share it in the flat group." photo="/photos/roommates.jpg" path="/tools/split-rent" tool="split-rent">
      <JsonLd data={faqLd(FAQ)} />
      <SplitRent />
    </ToolShell>
  );
}
