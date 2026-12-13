import type { Metadata } from "next";
import { ConnectDialog } from "@/components/wallet/ConnectDialog";
import { WalletProvider } from "@/components/wallet/WalletContext";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Panels on their own, to show inside an iframe. Same wallet state as the app, none of its chrome. */
export default function EmbedLayout({ children }: LayoutProps<"/embed">) {
  return (
    <WalletProvider>
      {children}
      <ConnectDialog />
    </WalletProvider>
  );
}
