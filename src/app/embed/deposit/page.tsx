import type { Metadata } from "next";
import { EmbedFrame } from "@/components/embed/EmbedFrame";
import { DepositPanel } from "@/components/vault/DepositPanel";

export const metadata: Metadata = {
  title: "Deposit panel",
};

export default function DepositEmbed() {
  return (
    <EmbedFrame id="deposit">
      <DepositPanel />
    </EmbedFrame>
  );
}
