"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import AvatarUpload from "@/components/AvatarUpload"; // Ensure this path is correct

export default function ProfilePage() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("full_name, avatar_url")
          .eq("id", user.id)
          .single();
        
        if (data) {
          setFullName(data.full_name || "");
          setAvatarUrl(data.avatar_url || null);
        }
      }
      setLoading(false);
    }
    getProfile();
  }, [supabase]);

  const updateProfile = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.from("profiles").upsert({
      id: user?.id,
      full_name: fullName,
      avatar_url: avatarUrl, // Saves the new image URL
      updated_at: new Date().toISOString(),
    });
    
    if (error) {
      alert(error.message);
    } else {
      alert("Profile updated successfully!");
      router.refresh(); // Refresh to update the sidebar icon
    }
    setLoading(false);
  };

  const updatePassword = async () => {
    if (!newPassword) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) alert(error.message);
    else {
      alert("Password changed successfully!");
      setNewPassword("");
    }
  };

  return (
    <div className="min-h-screen bg-black py-16 px-10 text-white">
      <div className="max-w-2xl mx-auto space-y-12">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Profile Settings</h1>
            <p className="text-zinc-500">Update your personal information</p>
          </div>
        </header>

        {/* --- UPLOAD SECTION --- */}
        <section className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl flex flex-col items-center">
          <h2 className="text-lg font-semibold mb-6">Profile Picture</h2>
          <AvatarUpload 
            url={avatarUrl} 
            onUpload={async (url) => {
                // 1. Update the local UI state
                setAvatarUrl(url);
                
                // 2. Update the Database IMMEDIATELY
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                const { error } = await supabase.from("profiles").upsert({
                    id: user.id,
                    avatar_url: url, // This is the public URL from the storage
                    updated_at: new Date().toISOString(),
                });

                if (error) {
                    console.error("Error updating profile table:", error.message);
                } else {
                    // 3. Force a refresh so Navigation.tsx sees the change
                    router.refresh();
                }
                }
            }} 
          />
          <p className="text-zinc-500 text-xs mt-4 italic text-center">
            Click "Change Photo" to upload to Supabase Storage
          </p>
        </section>

        {/* Name Section */}
        <section className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl space-y-6">
          <h2 className="text-lg font-semibold">General Information</h2>
          <div className="space-y-2">
            <label className="text-sm text-zinc-500 uppercase font-bold tracking-wider">Full Name</label>
            <input 
              type="text" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button 
            onClick={updateProfile}
            disabled={loading}
            className="bg-emerald-500 text-black font-bold px-6 py-2 rounded-lg hover:bg-emerald-400 transition-colors"
          >
            {loading ? "Saving..." : "Save Name Changes"}
          </button>
        </section>

        {/* Security Section */}
        <section className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl space-y-6">
          <h2 className="text-lg font-semibold">Security</h2>
          <div className="space-y-2">
            <label className="text-sm text-zinc-500 uppercase font-bold tracking-wider">New Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button 
            onClick={updatePassword}
            className="bg-zinc-100 text-black font-bold px-6 py-2 rounded-lg hover:bg-white transition-colors"
          >
            Update Password
          </button>
        </section>
      </div>
    </div>
  );
}