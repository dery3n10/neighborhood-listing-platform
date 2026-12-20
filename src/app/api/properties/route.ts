import { createUserSupabaseClient } from "@/lib/supabaseServer";
import { propertyCreateSchema } from "@/schemas/property";

const publicColumns = "id,address,price,bedrooms,bathrooms,square_feet";

export async function GET() {
  try {
    const supabase = createUserSupabaseClient();
    const { data, error } = await supabase
      .from("properties")
      .select(publicColumns)
      .eq("status", "approved");

    if (error) {
      return Response.json({ error: "Could not load listings." }, { status: 502 });
    }

    return Response.json({ properties: data });
  } catch {
    return Response.json({ error: "Listings are unavailable." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON.", details: [{ path: [], message: "Expected a JSON body." }] },
      { status: 400 },
    );
  }

  const parsed = propertyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Invalid property payload.",
        details: parsed.error.issues.map(({ path, message }) => ({ path, message })),
      },
      { status: 400 },
    );
  }

  const token = request.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    return Response.json({ error: "Sign in to submit a listing." }, { status: 401 });
  }

  try {
    const supabase = createUserSupabaseClient(token);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return Response.json({ error: "Invalid session." }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("properties")
      .insert({ ...parsed.data, owner_id: user.id })
      .select(`${publicColumns},owner_id,status`)
      .single();

    if (error?.code === "42501") {
      return Response.json({ error: "You cannot submit listings." }, { status: 403 });
    }
    if (error) {
      return Response.json({ error: "Could not save listing." }, { status: 502 });
    }

    return Response.json({ property: data }, { status: 201 });
  } catch {
    return Response.json({ error: "Listing submission is unavailable." }, { status: 500 });
  }
}
