import { z } from "zod";
import { createUserSupabaseClient } from "@/lib/supabaseServer";

const inquirySchema = z.strictObject({
  property_id: z.uuid(),
  inquirer_email: z.email(),
  message: z.string().trim().min(10).max(2000),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Invalid inquiry.",
        details: parsed.error.issues.map(({ path, message }) => ({ path, message })),
      },
      { status: 400 },
    );
  }

  try {
    const supabase = createUserSupabaseClient();
    const { error } = await supabase.from("inquiries").insert(parsed.data);

    if (error?.code === "42501" || error?.code === "23503") {
      return Response.json({ error: "This listing is unavailable." }, { status: 404 });
    }
    if (error?.code === "23514") {
      return Response.json({ error: "Invalid inquiry." }, { status: 400 });
    }
    if (error) {
      return Response.json({ error: "Could not submit inquiry." }, { status: 502 });
    }

    return Response.json({ submitted: true }, { status: 201 });
  } catch {
    return Response.json({ error: "Inquiry submission is unavailable." }, { status: 500 });
  }
}
