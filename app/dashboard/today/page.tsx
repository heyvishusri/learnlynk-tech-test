"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function TodayTasksPage() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // Fetch tasks due today
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["tasks-today"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .gte("due_at", todayStart.toISOString())
        .lte("due_at", todayEnd.toISOString());

      if (error) throw error;
      return data;
    }
  });

  // Mark task as complete
  const markComplete = useMutation({
    mutationFn: async (taskId: string) => {
      const { error } = await supabase
        .from("tasks")
        .update({ status: "completed" })
        .eq("id", taskId);

      if (error) throw error;
    },
    onSuccess: () => refetch()
  });

  if (isLoading) return <p>Loading tasks...</p>;
  if (error) return <p>Error loading tasks</p>;

  return (
    <div>
      <h1>Today's Tasks</h1>

      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Application ID</th>
            <th>Due Date</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {data?.map((task) => (
            <tr key={task.id}>
              <td>{task.title ?? "-"}</td>
              <td>{task.related_id}</td>
              <td>{new Date(task.due_at).toLocaleString()}</td>
              <td>{task.status}</td>
              <td>
                {task.status !== "completed" && (
                  <button
                    onClick={() => markComplete.mutate(task.id)}
                    disabled={markComplete.isLoading}
                  >
                    Mark Complete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
