BEGIN;

CREATE SCHEMA midterm_exam;

CREATE TABLE midterm_exam.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL
    CHECK (role IN ('admin', 'property_owner', 'sponsor', 'public')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE midterm_exam.sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) >= 2),
  tier text NOT NULL CHECK (tier IN ('gold', 'silver', 'bronze')),
  active_status boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE midterm_exam.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES midterm_exam.profiles(id) ON DELETE RESTRICT,
  address text NOT NULL,
  price numeric(12, 2) NOT NULL CHECK (price >= 0),
  bedrooms integer NOT NULL CHECK (bedrooms >= 0),
  bathrooms numeric(3, 1) NOT NULL CHECK (bathrooms >= 0),
  square_feet integer NOT NULL CHECK (square_feet > 0),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE midterm_exam.property_sponsors (
  property_id uuid REFERENCES midterm_exam.properties(id) ON DELETE CASCADE,
  sponsor_id uuid REFERENCES midterm_exam.sponsors(id) ON DELETE CASCADE,
  PRIMARY KEY (property_id, sponsor_id)
);

CREATE TABLE midterm_exam.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES midterm_exam.properties(id) ON DELETE CASCADE,
  inquirer_email text NOT NULL
    CHECK (inquirer_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  message text NOT NULL CHECK (char_length(message) >= 10),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE midterm_exam.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE midterm_exam.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE midterm_exam.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE midterm_exam.property_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE midterm_exam.inquiries ENABLE ROW LEVEL SECURITY;

COMMIT;
