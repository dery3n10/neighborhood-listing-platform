import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const editSchema = z
  .strictObject({
    title: z.string().trim().min(1).max(120).optional(),
    price: z.number().nonnegative().optional(),
  })
  .refine(({ title, price }) => title !== undefined || price !== undefined);

function replyError(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = /^Bearer\s+(\S+)$/i.exec(
    request.headers.get("authorization") ?? "",
  )?.[1];

  if (!token) {
    return replyError(401, "Sign in to edit a property.");
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return replyError(500, "Property editing is unavailable.");
  }

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return replyError(401, "Sign in to edit a property.");
    }

    const { id } = await params;
    if (!z.uuid().safeParse(id).success) {
      return replyError(400, "Invalid property ID.");
    }

    const body: unknown = await request.json().catch(() => null);
    const edit = editSchema.safeParse(body);

    if (!edit.success) {
      return replyError(400, "Send a valid title or price to edit.");
    }

    const { data, error } = await supabase
      .from("properties")
      .update(edit.data)
      .eq("id", id)
      .in("approval_status", ["pending", "rejected"])
      .select("id,title,price,approval_status")
      .maybeSingle();

    if (error?.code === "42501") {
      return replyError(403, "This property cannot be edited by this account.");
    }

    if (error) {
      return replyError(500, "Could not save the property.");
    }

    if (!data) {
      return replyError(403, "This property cannot be edited by this account.");
    }

    return Response.json({ property: data });
  } catch {
    return replyError(500, "Could not save the property.");
  }
}
