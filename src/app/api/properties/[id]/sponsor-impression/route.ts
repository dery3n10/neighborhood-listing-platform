import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const impressionSchema = z.strictObject({
  eventId: z.uuid(),
  campaignId: z.uuid(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const propertyId = z.uuid().safeParse(id);
  const impression = impressionSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!propertyId.success || !impression.success) {
    return Response.json({ error: "Invalid impression." }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return Response.json({ error: "Tracking is unavailable." }, { status: 503 });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.rpc("record_sponsor_impression", {
    p_event_id: impression.data.eventId,
    p_property_id: propertyId.data,
    p_campaign_id: impression.data.campaignId,
  });

  if (error) {
    return Response.json({ error: "Could not record impression." }, { status: 502 });
  }

  return new Response(null, { status: 204 });
}
