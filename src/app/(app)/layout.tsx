import { Footer } from "@/components/shell/Footer";
import { NavRail, TabBar } from "@/components/shell/Nav";
import { ConnectDialog } from "@/components/wallet/ConnectDialog";
import { WalletProvider } from "@/components/wallet/WalletContext";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <WalletProvider>
    <div className="flex min-h-dvh flex-1 flex-col">
      {/* A low lime glow in the bottom right corner. It sits behind every surface. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ background: "radial-gradient(58% 62% at 100% 100%, rgb(181 234 91 / 0.15), transparent 72%)" }}
      />
      <div className="relative flex flex-1">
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
