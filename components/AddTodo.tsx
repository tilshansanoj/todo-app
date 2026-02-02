"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";

export default function AddTodo() {
  const [task, setTask] = useState("");
  const [category, setCategory] = useState("General");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;

    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { error } = await supabase.from("todos").insert({
        task: task,
        category: category, // Saves the selected tag!
        user_id: user.id,
      });

      if (!error) {
        setTask("");
        setCategory("General"); // Reset to default
        router.refresh();
      }
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleAddTodo} className="space-y-4">
      {/* Category Selector */}
      <div className="flex flex-wrap gap-2 mb-2">
        {Object.keys(CATEGORIES).map((cat) => {
          const isActive = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`text-[10px] px-3 py-1 rounded-full border font-bold transition-all ${
                isActive
                  ? "border-emerald-500 bg-emerald-500 text-black"
                  : "border-zinc-800 text-zinc-500 hover:border-zinc-600"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Input Field */}
      <div className="relative">
        <input
          type="text"
          placeholder="Add a new task..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={loading}
          className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all pr-12"
        />
        <button
          type="submit"
          disabled={loading || !task.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-black p-1.5 rounded-lg hover:bg-emerald-500 transition-colors disabled:opacity-50"
        >
          ➕
        </button>
      </div>
    </form>
  );
}