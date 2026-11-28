/*
# Create complaints table (single-tenant, no auth)

## Purpose
Sunoza is a voice-first civic assistance prototype. There is no sign-in screen;
any visitor can speak a complaint, review the drafted text, and choose to save it
so it can be revisited later. Complaints are intentionally public/shared within
this prototype, so this is a single-tenant schema with no user_id / auth linkage.

## 1. New Tables
- `complaints`
  - `id` (uuid, primary key)
  - `language` (text) - the UI language chosen by the user (te / hi / en)
  - `issue_type` (text) - classified issue category (garbage / water / roads / drainage / streetlight / other)
  - `raw_transcript` (text) - the full recognised speech transcript
  - `summary` (text) - human-readable summary of the issue
  - `draft` (text) - the prepared complaint text in the user's language
  - `locality` (text) - affected locality, if provided
  - `landmark` (text) - nearby landmark, if provided
  - `duration` (text) - how long the issue has been happening, if provided
  - `scope` (text) - entire street vs particular spot, if provided
  - `extra_details` (text) - any other captured detail
  - `created_at` (timestamptz, default now())

## 2. Security
- Enable RLS on `complaints`.
- Grant CRUD to `anon` + `authenticated` so the anon-key frontend can reach the table.
- Allow anon + authenticated CRUD because the data is intentionally shared/public
  within this prototype (no sign-in screen).

## 3. Important notes
- No user_id column and no auth.uid() usage: this is a no-auth prototype.
- All four CRUD verbs have their own policy (no FOR ALL).
*/

CREATE TABLE IF NOT EXISTS complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  language text NOT NULL,
  issue_type text NOT NULL,
  raw_transcript text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  draft text NOT NULL DEFAULT '',
  locality text,
  landmark text,
  duration text,
  scope text,
  extra_details text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON complaints TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_complaints" ON complaints;
CREATE POLICY "anon_select_complaints" ON complaints
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_complaints" ON complaints;
CREATE POLICY "anon_insert_complaints" ON complaints
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_complaints" ON complaints;
CREATE POLICY "anon_update_complaints" ON complaints
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_complaints" ON complaints;
CREATE POLICY "anon_delete_complaints" ON complaints
  FOR DELETE TO anon, authenticated USING (true);
