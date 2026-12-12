import { Footer } from "@/components/shell/Footer";
import { NavRail, TabBar } from "@/components/shell/Nav";
import { ConnectDialog } from "@/components/wallet/ConnectDialog";
import { WalletProvider } from "@/components/wallet/WalletContext";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <WalletProvider>
    <div className="flex min-h-dvh flex-1 flex-col">
      <div className="flex flex-1">
        <NavRail />
        <div className="flex min-w-0 flex-1 flex-col pb-[76px] md:pb-0">{children}</div>
      </div>
      <Footer />
      <TabBar />
      <ConnectDialog />
    </div>
    </WalletProvider>
  );
}
