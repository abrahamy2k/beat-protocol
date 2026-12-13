import type { Metadata } from "next";
import { EmbedFrame } from "@/components/embed/EmbedFrame";
import { StakeProvider } from "@/components/staking/StakeContext";
import { StakePanel } from "@/components/staking/StakePanel";

export const metadata: Metadata = {
  title: "Stake panel",
};

export default function StakeEmbed() {
  return (
    <EmbedFrame id="stake">
      <StakeProvider>
        <StakePanel />
      </StakeProvider>
    </EmbedFrame>
  );
}
