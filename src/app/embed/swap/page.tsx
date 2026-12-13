import type { Metadata } from "next";
import { EmbedFrame } from "@/components/embed/EmbedFrame";
import { SwapPanel } from "@/components/swap/SwapPanel";

export const metadata: Metadata = {
  title: "Swap panel",
};

export default function SwapEmbed() {
  return (
    <EmbedFrame id="swap">
      <SwapPanel />
    </EmbedFrame>
  );
}
