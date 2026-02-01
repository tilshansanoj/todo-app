"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AvatarUpload({ url, onUpload }: { url: string | null, onUpload: (url: string) => void }) {
  const supabase = createClient();
  const [uploading, setUploading] = useState(false);

  async function uploadAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) throw new Error("Select an image.");

      const file = event.target.files[0];
      const fileExt = file.name.split(".").pop();
      const filePath = `${(await supabase.auth.getUser()).data.user?.id}-${Math.random()}.${fileExt}`;

      // 1. Upload the file to the 'avatars' bucket
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Get the Public URL
      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      onUpload(data.publicUrl);

    } catch (error: any) {
      alert(error.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-24 h-24">
        {url ? (
          <img src={url} alt="Avatar" className="w-full h-full rounded-full object-cover border-2 border-emerald-500" />
        ) : (
          <div className="w-full h-full rounded-full bg-zinc-800 border-2 border-dashed border-zinc-700 flex items-center justify-center text-zinc-500">
            No Image
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-xs">
            ...
          </div>
        )}
      </div>
      <label className="bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold py-2 px-4 rounded-lg cursor-pointer transition-colors">
        {uploading ? "Uploading..." : "Change Photo"}
        <input type="file" accept="image/*" onChange={uploadAvatar} disabled={uploading} className="hidden" />
      </label>
    </div>
  );
}