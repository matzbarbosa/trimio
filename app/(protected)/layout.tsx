import BottomNav from "@/components/bottom-nav";
import Header from "@/components/header";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1 pb-20 md:pb-24">{children}</main>
      <BottomNav />
    </div>
  );
}
