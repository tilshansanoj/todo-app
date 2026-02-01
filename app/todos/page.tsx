import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import AddTodo from "@/components/AddTodo";
import TodoItem from "@/components/TodoItem";

export default async function TodosPage() {
  await cookies(); 

  return (
    /* 1. Global Background: Pure Black */
    <div className="min-h-screen bg-black py-16 px-10">
      
      {/* 2. Card: Deep Charcoal (zinc-900) with a subtle border */}
      <div className="max-w-md mx-auto bg-zinc-900 shadow-2xl rounded-2xl p-8 border border-zinc-800">
        
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">My Tasks</h1>
          <p className="text-zinc-500">Manage your daily goals</p>
        </header>
        
        {/* Input area */}
        <AddTodo />

        {/* List area */}
        <Suspense fallback={<div className="py-10 text-center text-zinc-600">Loading tasks...</div>}>
          <TodoList />
        </Suspense>
      </div>
    </div>
  );
}

async function TodoList() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const { data: todos, error } = await supabase
    .from("todos")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_archived", false)
    .order("inserted_at", { ascending: false });

  if (error) {
    return <div className="text-red-400 mt-4 text-sm">Error: {error.message}</div>;
  }

  if (!todos || todos.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-zinc-600 italic">No tasks found. Relax or add a new one!</p>
      </div>
    );
  }

  const activeTasks = todos.filter(t => !t.is_complete);
  const completedTasks = todos.filter(t => t.is_complete);

  return (
    <div className="mt-8 space-y-10">
      {/* ACTIVE SECTION */}
      <section>
        <h2 className="text-xs font-bold text-zinc-600 uppercase tracking-widest mb-4">Active</h2>
        <ul className="space-y-3">
          {activeTasks.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
          {activeTasks.length === 0 && (
            <p className="text-zinc-700 text-sm italic ml-1">No active tasks.</p>
          )}
        </ul>
      </section>

      {/* COMPLETED SECTION */}
      {completedTasks.length > 0 && (
        <section>
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-xs font-bold text-zinc-600 uppercase tracking-widest">Completed</h2>
            <div className="h-[1px] flex-1 bg-zinc-800"></div>
          </div>
          <ul className="space-y-3">
            {completedTasks.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}