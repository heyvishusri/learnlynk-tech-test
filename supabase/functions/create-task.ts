import { serve } from "https://deno.land/std/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js";

serve(async (req) => {
  // Allow only POST
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400
    });
  }

  const { application_id, task_type, due_at } = body;

  // Basic input validation
  if (!application_id || !task_type || !due_at) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400
    });
  }

  if (!["call", "email", "review"].includes(task_type)) {
    return new Response(JSON.stringify({ error: "Invalid task type" }), {
      status: 400
    });
  }

  const dueDate = new Date(due_at);
  if (isNaN(dueDate.getTime()) || dueDate <= new Date()) {
    return new Response(
      JSON.stringify({ error: "due_at must be a future date" }),
      { status: 400 }
    );
  }

  // Create Supabase client using service role
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Insert task
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      related_id: application_id,
      type: task_type,
      due_at: dueDate.toISOString()
    })
    .select()
    .single();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400
    });
  }

  // Broadcast realtime event
  await supabase.channel("tasks").send({
    type: "broadcast",
    event: "task.created",
    payload: data
  });

  return new Response(
    JSON.stringify({
      success: true,
      task_id: data.id
    }),
    { status: 200 }
  );
});
