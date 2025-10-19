/*
# Initial RBAC & Geographic Schema
This script establishes the foundational database structure for the entire application. It creates tables for roles, user profiles, and the geographic hierarchy, and implements the core security model using Row Level Security (RLS).

## Query Description: [This is a foundational schema setup. It creates all necessary tables and security policies from scratch. It is designed to be run on a new or empty database. Running this on a database with existing, conflicting tables will cause errors.]

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "High"
- Requires-Backup: true
- Reversible: false

## Structure Details:
- **Tables Created:**
  - `roles`: Defines the 9 hierarchical roles.
  - `profiles`: Stores user data, linked 1-to-1 with `auth.users`.
  - `countries`, `provinces`, `cities`, `towns`, `blocks`, `streets`, `families`: Defines the geographic hierarchy.
- **Functions Created:**
  - `get_user_role_level(user_id uuid)`: A security helper function to get a user's role level.
  - `handle_new_user()`: A trigger function to automatically create a profile for new sign-ups.
- **Triggers Created:**
  - `on_auth_user_created`: Calls `handle_new_user` after a new user is created in `auth.users`.

## Security Implications:
- RLS Status: Enabled on `profiles` and all geographic tables.
- Policy Changes: Yes, new policies are created to enforce the role hierarchy.
  - Users can only view/manage other users with a lower role level.
  - New users are automatically assigned the lowest role ('Family Member').
- Auth Requirements: Policies rely on `auth.uid()` to identify the current user.

## Performance Impact:
- Indexes: Primary and Foreign key indexes are created.
- Triggers: One trigger is added to the `auth.users` table.
- Estimated Impact: Low impact for normal operations. The security functions are lightweight.
*/

-- 1. ROLES TABLE
-- Stores the defined roles and their hierarchy level.
CREATE TABLE public.roles (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL UNIQUE,
    level smallint NOT NULL UNIQUE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.roles IS 'Defines the hierarchical roles within the system.';

-- Enable RLS for roles table
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

-- Policies for roles table
CREATE POLICY "Allow authenticated users to read roles" ON public.roles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow super users to manage roles" ON public.roles FOR ALL USING ((SELECT level FROM public.roles WHERE id = (SELECT role_id FROM public.profiles WHERE id = auth.uid())) = 8);


-- SEED THE ROLES TABLE
INSERT INTO public.roles (name, level) VALUES
('Super User', 8),
('Country Khalifa', 7),
('Province Khalifa', 6),
('City Khalifa', 5),
('Town Khalifa', 4),
('Block Khalifa', 3),
('Street Khalifa', 2),
('Family Head', 1),
('Family Member', 0);


-- 2. PROFILES TABLE
-- Stores public-facing user data and links to the roles table.
CREATE TABLE public.profiles (
    id uuid NOT NULL PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    full_name text,
    avatar_url text,
    role_id uuid NOT NULL REFERENCES public.roles(id),
    status text DEFAULT 'active'::text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.profiles IS 'Stores user profile information, linked to authentication.';

-- Enable RLS for profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;


-- 3. HELPER FUNCTION TO GET A USER'S ROLE LEVEL
CREATE OR REPLACE FUNCTION public.get_user_role_level(user_id uuid)
RETURNS smallint
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  role_level smallint;
BEGIN
  SELECT r.level INTO role_level
  FROM public.profiles p
  JOIN public.roles r ON p.role_id = r.id
  WHERE p.id = user_id;
  RETURN role_level;
END;
$$;


-- 4. RLS POLICIES FOR PROFILES
CREATE POLICY "Allow users to view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Allow users to update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow higher roles to view lower roles" ON public.profiles
  FOR SELECT USING (get_user_role_level(auth.uid()) > get_user_role_level(id));

CREATE POLICY "Allow higher roles to update lower roles" ON public.profiles
  FOR UPDATE USING (get_user_role_level(auth.uid()) > get_user_role_level(id))
  WITH CHECK (get_user_role_level(auth.uid()) > (SELECT level FROM roles WHERE id = role_id));

CREATE POLICY "Allow higher roles to create new users with lower roles" ON public.profiles
  FOR INSERT WITH CHECK (get_user_role_level(auth.uid()) > (SELECT level FROM roles WHERE id = role_id));

CREATE POLICY "Allow higher roles to delete lower roles" ON public.profiles
  FOR DELETE USING (get_user_role_level(auth.uid()) > get_user_role_level(id));


-- 5. TRIGGER TO CREATE A PROFILE FOR NEW USERS
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, role_id)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    (SELECT id FROM public.roles WHERE level = 0) -- Assign 'Family Member' role by default
  );
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- 6. GEOGRAPHIC HIERARCHY TABLES
CREATE TABLE public.countries (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL UNIQUE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read access to countries" ON public.countries FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow higher roles to manage countries" ON public.countries FOR ALL USING (get_user_role_level(auth.uid()) > 5);

CREATE TABLE public.provinces (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    country_id uuid NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    UNIQUE(name, country_id)
);
ALTER TABLE public.provinces ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read access to provinces" ON public.provinces FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow higher roles to manage provinces" ON public.provinces FOR ALL USING (get_user_role_level(auth.uid()) > 4);

CREATE TABLE public.cities (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    province_id uuid NOT NULL REFERENCES public.provinces(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read access to cities" ON public.cities FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow higher roles to manage cities" ON public.cities FOR ALL USING (get_user_role_level(auth.uid()) > 3);

CREATE TABLE public.towns (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    city_id uuid NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.towns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read access to towns" ON public.towns FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow higher roles to manage towns" ON public.towns FOR ALL USING (get_user_role_level(auth.uid()) > 2);

CREATE TABLE public.blocks (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    town_id uuid NOT NULL REFERENCES public.towns(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read access to blocks" ON public.blocks FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow higher roles to manage blocks" ON public.blocks FOR ALL USING (get_user_role_level(auth.uid()) > 1);

CREATE TABLE public.streets (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    block_id uuid NOT NULL REFERENCES public.blocks(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.streets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read access to streets" ON public.streets FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow higher roles to manage streets" ON public.streets FOR ALL USING (get_user_role_level(auth.uid()) > 0);

CREATE TABLE public.families (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    street_id uuid NOT NULL REFERENCES public.streets(id) ON DELETE CASCADE,
    family_head_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read access to families" ON public.families FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow family heads and up to manage families" ON public.families FOR ALL USING (get_user_role_level(auth.uid()) >= 1);
