import { Footer } from "@/components/shell/Footer";
import { NavRail, TabBar } from "@/components/shell/Nav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <div className="flex flex-1">
        <NavRail />
        <div className="flex min-w-0 flex-1 flex-col pb-[76px] md:pb-0">{children}</div>
      </div>
      <Footer />
      <TabBar />
    </div>
  );
}
