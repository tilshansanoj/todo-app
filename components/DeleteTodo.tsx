"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteTodo({ id }: { id: number }) {
  const supabase = createClient();
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    setIsDeleting(true);
    const { error } = await supabase.from("todos").update({ is_archived: true }).eq("id", id);

    if (error) {
      alert(error.message);
      setIsDeleting(false);
    } else {
      // Refresh the server component list
      router.refresh();
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-red-500 hover:text-red-700 disabled:text-gray-300 ml-auto"
      aria-label="Delete todo"
    >
      {isDeleting ? "..." : "✕"}
    </button>
  );
}