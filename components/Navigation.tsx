"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  
  const [user, setUser] = useState<any>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    checkUser();
  }, [supabase]);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: "📊" },
    { name: "Tasks", href: "/todos", icon: "📝" },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  // Check if we are currently on the profile page to highlight the settings button
  const isProfileActive = pathname === "/profile";

  if (!user) return null;

  return (
    <nav className="fixed left-0 top-0 h-screen w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col p-6 z-50">
      {/* Brand */}
      <div className="mb-10 px-2 text-white">
        <h1 className="text-xl font-bold tracking-tight italic">
          DO<span className="text-emerald-500">.</span>IT
        </h1>
      </div>

      {/* Main Nav Links */}
      <div className="flex flex-col gap-2 flex-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              pathname === item.href
                ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                : "text-zinc-500 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <span>{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </div>

      {/* Bottom Section - Clean Settings */}
      <div className="mt-auto flex flex-col gap-2 border-t border-zinc-900 pt-4">
        
        {/* Expanded Sub-menu */}
        {isSettingsOpen && (
          <div className="flex flex-col gap-1 mb-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <Link 
              href="/profile"
              onClick={() => setIsSettingsOpen(false)}
              className={`flex items-center gap-3 px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                isProfileActive 
                  ? "text-emerald-500 bg-emerald-500/5" 
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              👤 Profile
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-2 text-sm font-bold text-zinc-400 hover:text-red-400 hover:bg-zinc-900 rounded-lg transition-all text-left"
            >
              🚪 Logout
            </button>
          </div>
        )}

        {/* The Toggle Button (No more avatar/name) */}
        <button 
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm font-bold transition-all border ${
            isSettingsOpen || isProfileActive
              ? "bg-zinc-900 text-white border-zinc-800" 
              : "text-zinc-500 hover:bg-zinc-900 hover:text-white border-transparent"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className={isProfileActive ? "text-emerald-500" : ""}>⚙️</span>
            <span className={isProfileActive ? "text-emerald-500" : ""}>Settings</span>
          </div>
          <span className={`text-[10px] text-zinc-600 transition-transform duration-200 ${isSettingsOpen ? "rotate-180" : ""}`}>
            ▲
          </span>
        </button>

        <div className="px-4 mt-2 opacity-30">
          <span className="text-zinc-500 text-[10px] uppercase tracking-[0.2em]">
            v1.0.4
          </span>
        </div>
      </div>
    </nav>
  );
}