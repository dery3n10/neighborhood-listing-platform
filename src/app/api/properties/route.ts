import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return Response.json(
      { error: "Property listings are unavailable." },
      { status: 500 },
    );
  }

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("properties")
      .select(
        "id,title,address_line,city,state,zip_code,price,bedrooms,bathrooms,square_feet,amenities,approval_status,created_at",
      )
      .eq("approval_status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      return Response.json(
        { error: "Could not load property listings." },
        { status: 502 },
      );
    }

    return Response.json({ properties: data });
  } catch {
    return Response.json(
      { error: "Could not load property listings." },
      { status: 500 },
    );
  }
}
