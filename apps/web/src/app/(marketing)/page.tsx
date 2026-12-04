import type { Metadata } from "next";
import { MarketingHome } from "@/screens/marketing/home";

export const metadata: Metadata = {
  title: { absolute: "DesignProof · Standards-led hardware design review" },
  description:
    "Design each product against the standards it must meet. Review schematic, PCB and enclosure findings against their clauses, approve parts on evidence, and plan the evaluations you need.",
};

export default function HomePage() {
  return <MarketingHome />;
}
