"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import DeleteTodo from "./DeleteTodo";
import { CATEGORIES } from "@/lib/constants";

export default function TodoItem({ todo }: { todo: any }) {
  const supabase = createClient();
  const router = useRouter();

  // Safeguard against missing categories
  const categoryStyle = CATEGORIES[todo.category as keyof typeof CATEGORIES] || CATEGORIES.General;

  const toggleComplete = async () => {
    const { error } = await supabase
      .from("todos")
      .update({ 
        is_complete: !todo.is_complete 
      })
      .eq("id", todo.id);

    if (!error) {
      router.refresh();
    }
  };

  // NEW: Function to cycle categories on click
  const handleCategoryChange = async () => {
    const categoryKeys = Object.keys(CATEGORIES);
    const currentIndex = categoryKeys.indexOf(todo.category || "General");
    const nextIndex = (currentIndex + 1) % categoryKeys.length;
    const nextCategory = categoryKeys[nextIndex];

    const { error } = await supabase
      .from("todos")
      .update({ category: nextCategory })
      .eq("id", todo.id);

    if (!error) router.refresh();
  };

  return (
    <li className="flex items-center justify-between p-4 bg-zinc-800/50 border border-zinc-700 rounded-xl group hover:border-zinc-500 transition-all">
      <div className="flex items-center gap-4 min-w-0">
        <input
          type="checkbox"
          checked={todo.is_complete}
          onChange={toggleComplete}
          className="w-5 h-5 rounded border-none bg-white accent-black cursor-pointer appearance-none checked:appearance-auto checked:bg-white shrink-0"
        />
        
        <div className="flex flex-col min-w-0">
          <span className={`font-medium truncate ${todo.is_complete ? "text-zinc-500 line-through" : "text-zinc-200"}`}>
            {todo.task}
          </span>
          
          {/* Interactive Category Badge */}
          <button 
            onClick={handleCategoryChange}
            title="Click to change category"
            className={`text-[9px] w-fit px-2 py-0.5 rounded-md border mt-1.5 font-black uppercase tracking-wider transition-transform active:scale-95 hover:brightness-125 ${categoryStyle}`}
          >
            {todo.category || "General"}
          </button>
        </div>
      </div>

      <div className="ml-4">
        <DeleteTodo id={todo.id} />
      </div>
    </li>
  );
}