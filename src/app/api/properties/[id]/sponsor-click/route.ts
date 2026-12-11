import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { validateSponsorDestination } from "@/lib/sponsor-destination";

const requestSchema = z.object({
  propertyId: z.uuid(),
  campaignId: z.uuid(),
});

const eligibleSchema = z.array(
  z.object({ campaign_id: z.uuid(), sponsor_id: z.uuid() }),
);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const input = requestSchema.safeParse({
    propertyId: id,
    campaignId: new URL(request.url).searchParams.get("campaign"),
  });

  if (!input.success) {
    return Response.json({ error: "Invalid sponsor link." }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return Response.json({ error: "Sponsor links are unavailable." }, { status: 503 });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.rpc("get_eligible_sponsors", {
    p_property_id: input.data.propertyId,
    p_placement: "property_detail",
  });

  const eligible = eligibleSchema.safeParse(data);
  if (error || !eligible.success) {
    return Response.json({ error: "Could not check sponsor eligibility." }, { status: 502 });
  }

  const campaign = eligible.data.find(
    (candidate) => candidate.campaign_id === input.data.campaignId,
  );
  if (!campaign) {
    return Response.json({ error: "Sponsor is not eligible." }, { status: 404 });
  }

  const { data: sponsor, error: sponsorError } = await supabase
    .from("sponsors")
    .select("website_url")
    .eq("id", campaign.sponsor_id)
    .eq("is_active", true)
    .maybeSingle();

  if (sponsorError) {
    return Response.json({ error: "Could not load the sponsor website." }, { status: 502 });
  }
  if (!sponsor) {
    return Response.json({ error: "Sponsor is not eligible." }, { status: 404 });
  }

  const destination = validateSponsorDestination(sponsor.website_url);
  if (!destination.ok) {
    return Response.json(destination.error, { status: 422 });
  }

  return new Response(null, {
    status: 302,
    headers: { Location: destination.url, "Cache-Control": "no-store" },
  });
}
