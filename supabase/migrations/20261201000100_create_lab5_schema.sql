BEGIN;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text CHECK (btrim(display_name) <> ''),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (btrim(title) <> ''),
  address_line text NOT NULL CHECK (btrim(address_line) <> ''),
  city text NOT NULL CHECK (btrim(city) <> ''),
  state text NOT NULL CHECK (state ~ '^[A-Z]{2}$'),
  zip_code text NOT NULL CHECK (zip_code ~ '^[0-9]{5}$'),
  price numeric(12, 2) NOT NULL CHECK (price >= 0),
  bedrooms integer NOT NULL CHECK (bedrooms >= 0),
  bathrooms numeric(3, 1) NOT NULL CHECK (bathrooms >= 0),
  square_feet integer NOT NULL CHECK (square_feet > 0),
  amenities text[] NOT NULL DEFAULT '{}'
    CHECK (amenities <@ ARRAY[
      'AIR_CONDITIONING', 'CENTRAL_HEATING', 'GARAGE_PARKING',
      'SWIMMING_POOL', 'EV_CHARGING', 'SOLAR_PANELS'
    ]::text[]),
  approval_status text NOT NULL DEFAULT 'pending'
    CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (btrim(name) <> ''),
  website_url text,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.property_sponsors (
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  sponsor_id uuid NOT NULL REFERENCES public.sponsors(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (property_id, sponsor_id)
);

CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  sender_profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  sender_name text NOT NULL CHECK (btrim(sender_name) <> ''),
  sender_email text NOT NULL CHECK (btrim(sender_email) <> ''),
  message text NOT NULL CHECK (btrim(message) <> ''),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

COMMIT;