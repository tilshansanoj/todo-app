import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Suspense } from "react";
import StatsCharts from "@/components/StatsCharts";

export default async function DashboardPage() {
  await cookies();
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Fetch all user data (including archived for history)
  const { data: todos } = await supabase
    .from("todos")
    .select("*")
    .eq("user_id", user.id);

  if (!todos) return null;

  // Calculate Stats
  const total = todos.length;
  const completed = todos.filter(t => t.is_complete).length;
  const active = total - completed;
  const archived = todos.filter(t => t.is_archived).length;
  const progress = total > 0 ? (completed / total) * 100 : 0;

  const pieData = [
    { name: 'Active', value: active, color: '#71717a' }, // zinc-500
    { name: 'Completed', value: completed, color: '#10b981' }, // emerald-500
  ];

  return (
    <div className="min-h-screen bg-black py-16 px-10 text-white">
      <div className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-zinc-500">Your productivity at a glance</p>
        </header>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Total Tasks" value={total} color="text-white" />
          <StatCard title="Completed" value={completed} color="text-emerald-500" />
          <StatCard title="Archived" value={archived} color="text-zinc-500" />
        </div>

        {/* Charts Section */}
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl">
            <h2 className="text-lg font-semibold mb-6 text-white">Task Distribution</h2>
            {/* Remove the height class from here, let the inner component handle it */}
            <div className="w-full">
                <StatsCharts pieData={pieData} />
            </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
          <div className="flex justify-between items-end mb-2">
            <h2 className="text-sm font-bold text-zinc-500 uppercase">Overall Progress</h2>
            <span className="text-emerald-500 font-bold">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-zinc-800 h-3 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-500 h-full transition-all duration-1000" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, color }: { title: string; value: number, color: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
      <p className="text-zinc-500 text-sm font-medium uppercase tracking-wider">{title}</p>
      <p className={`text-4xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
  );
}