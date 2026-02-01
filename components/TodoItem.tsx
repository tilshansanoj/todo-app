"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import DeleteTodo from "./DeleteTodo";

export default function TodoItem({ todo }: { todo: any }) {
  const supabase = createClient();
  const router = useRouter();

  const toggleComplete = async () => {
    const { error } = await supabase
      .from("todos")
      .update({ is_complete: !todo.is_complete })
      .eq("id", todo.id);

    if (!error) {
      router.refresh(); // Moves the item to the other list instantly
    }
  };

  return (
    <li className="flex items-center justify-between p-4 bg-zinc-800/50 border border-zinc-700 rounded-xl group hover:border-zinc-500 transition-all">
        <div className="flex items-center gap-3">
            <input
            type="checkbox"
            checked={todo.is_complete}
            onChange={toggleComplete}
            /* bg-white for the box, accent-black for the checkmark */
            className="w-5 h-5 rounded border-none bg-white accent-black cursor-pointer appearance-none checked:appearance-auto checked:bg-white"
            />
            <span className={`font-medium ${todo.is_complete ? "text-zinc-500" : "text-zinc-200"}`}>
            {todo.task}
            </span>
        </div>
        <DeleteTodo id={todo.id} />
    </li>
    );
}