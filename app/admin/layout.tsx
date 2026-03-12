"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, PlusCircle, TrendingUp, Settings, Eye, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/artworks", label: "Artworks", icon: Package },
  { href: "/admin/artworks/new", label: "Add Artwork", icon: PlusCircle },
  { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.push("/auth/signin"); return; }
    if (!(session.user as any)?.isAdmin) { router.push("/"); return; }
  }, [session, status, router]);

  if (status === "loading" || !session || !(session.user as any)?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-[#c9a96e] font-serif text-2xl animate-pulse">Verifying access...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] flex">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-[#0d0d0d] border-r border-[#1a1a1a] flex flex-col">
        {/* Logo */}
        <div className="p-8 border-b border-[#1a1a1a]">
          <Link href="/" className="block">
            <span className="font-serif text-2xl tracking-[0.3em] text-[#c9a96e]">ARTYX</span>
          </Link>
          <p className="text-[#3a3530] text-[9px] tracking-[0.3em] uppercase mt-1">Admin Console</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-sm text-xs tracking-widest uppercase transition-all ${
                pathname === href
                  ? "bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/20"
                  : "text-[#6b6355] hover:text-[#c9a96e] hover:bg-[#1a1a1a]"
              }`}
            >
              <Icon size={14} strokeWidth={1.5} />
              {label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#1a1a1a] space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-4 py-2 text-[#6b6355] hover:text-[#c9a96e] text-xs tracking-widest uppercase transition-colors"
          >
            <Eye size={14} strokeWidth={1.5} />
            View Site
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-3 px-4 py-2 text-[#6b6355] hover:text-[#c0392b] text-xs tracking-widest uppercase transition-colors w-full"
          >
            <LogOut size={14} strokeWidth={1.5} />
            Sign Out
          </button>
          <div className="px-4 pt-2 border-t border-[#1a1a1a]">
            <p className="text-[#3a3530] text-[9px]">{session.user?.email}</p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
