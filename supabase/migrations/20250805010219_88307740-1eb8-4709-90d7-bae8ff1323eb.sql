-- Fix security issues and add super admin protections

-- Enable RLS on tables that don't have it (excluding views)
ALTER TABLE public.city_coordinates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distance_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distance_calculation_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for city_coordinates
CREATE POLICY "Admins can manage city coordinates" 
ON public.city_coordinates 
FOR ALL 
USING (get_current_user_role() IN ('admin', 'super_admin'));

CREATE POLICY "System can read city coordinates" 
ON public.city_coordinates 
FOR SELECT 
USING (true);

-- Create RLS policies for distance_cache
CREATE POLICY "System can manage distance cache" 
ON public.distance_cache 
FOR ALL 
USING (true);

-- Create RLS policies for distance_calculation_logs
CREATE POLICY "Admins can view distance logs" 
ON public.distance_calculation_logs 
FOR SELECT 
USING (get_current_user_role() IN ('admin', 'super_admin'));

CREATE POLICY "System can insert distance logs" 
ON public.distance_calculation_logs 
FOR INSERT 
WITH CHECK (true);

-- Add account_status to profiles for lock/unlock functionality
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS account_status TEXT DEFAULT 'active' CHECK (account_status IN ('active', 'locked'));

-- Create function to check if user is locked
CREATE OR REPLACE FUNCTION public.is_user_locked(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT COALESCE((SELECT account_status = 'locked' FROM public.profiles WHERE id = user_uuid), false);
$$;

-- Create trigger to protect super_admin from deletion/demotion
CREATE OR REPLACE FUNCTION public.protect_super_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  -- Prevent deletion of super_admin
  IF TG_OP = 'DELETE' AND OLD.role = 'super_admin' THEN
    RAISE EXCEPTION 'Super admin cannot be deleted';
  END IF;
  
  -- Prevent demotion of super_admin
  IF TG_OP = 'UPDATE' AND OLD.role = 'super_admin' AND NEW.role != 'super_admin' THEN
    RAISE EXCEPTION 'Super admin role cannot be changed';
  END IF;
  
  -- Only super_admin can promote to super_admin
  IF TG_OP = 'UPDATE' AND NEW.role = 'super_admin' AND OLD.role != 'super_admin' THEN
    IF get_current_user_role() != 'super_admin' THEN
      RAISE EXCEPTION 'Only super admin can promote to super admin';
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create trigger for super admin protection
DROP TRIGGER IF EXISTS protect_super_admin_trigger ON public.profiles;
CREATE TRIGGER protect_super_admin_trigger
  BEFORE UPDATE OR DELETE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_super_admin();

-- Update existing RLS policies to respect account status
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id AND NOT is_user_locked(id));

-- Update other user-specific policies to respect account status
DROP POLICY IF EXISTS "Clients can view their own orders" ON public.orders;
CREATE POLICY "Clients can view their own orders" 
ON public.orders 
FOR SELECT 
USING (client_id = auth.uid() AND NOT is_user_locked(auth.uid()));

DROP POLICY IF EXISTS "Drivers can view their assigned orders" ON public.orders;
CREATE POLICY "Drivers can view their assigned orders" 
ON public.orders 
FOR SELECT 
USING (driver_id = auth.uid() AND NOT is_user_locked(auth.uid()));

DROP POLICY IF EXISTS "Clients can create orders" ON public.orders;
CREATE POLICY "Clients can create orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (client_id = auth.uid() AND get_current_user_role() = 'client' AND NOT is_user_locked(auth.uid()));

-- Fix search_path for existing functions
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.email,
    'client'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;