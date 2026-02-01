"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function AddTodo() {
  const [task, setTask] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;

    setLoading(true);

    // 1. Insert into Supabase
    const { error } = await supabase
      .from("todos")
      .insert([{ task }]);

    if (error) {
      alert(error.message);
    } else {
      setTask("");
      // 2. This tells Next.js to re-fetch the server data 
      // so your list updates instantly!
      router.refresh(); 
    }
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
        <input
            type="text"
            placeholder="What needs to be done?"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="flex-1 p-3 rounded-xl border border-zinc-700 bg-zinc-800 text-white placeholder:text-zinc-500 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
        />
        <button 
            type="submit" 
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-xl font-medium transition-all shadow-md active:scale-95"
        >
            Add
        </button>
    </form>
  );
}