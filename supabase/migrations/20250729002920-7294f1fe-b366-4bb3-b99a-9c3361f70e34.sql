-- Phase 1: Critical Database Security Fixes (Updated)

-- Enable RLS on user_activity_logs table
ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;

-- Enable RLS on vehicle_locations table  
ALTER TABLE public.vehicle_locations ENABLE ROW LEVEL SECURITY;

-- Fix database function security - update get_current_user_role
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$function$;

-- Fix database function security - update handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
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
$function$;

-- Drop existing policies if they exist and create new ones for user_activity_logs
DROP POLICY IF EXISTS "Users can view their own activity logs" ON public.user_activity_logs;
DROP POLICY IF EXISTS "Admins can view all activity logs" ON public.user_activity_logs;
DROP POLICY IF EXISTS "System can insert activity logs" ON public.user_activity_logs;

CREATE POLICY "Users can view their own activity logs" 
ON public.user_activity_logs 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all activity logs" 
ON public.user_activity_logs 
FOR SELECT 
USING (get_current_user_role() = 'admin'::user_role);

CREATE POLICY "System can insert activity logs" 
ON public.user_activity_logs 
FOR INSERT 
WITH CHECK (true);

-- Create RLS policies for vehicle_locations
CREATE POLICY "Drivers can view their vehicle locations" 
ON public.vehicle_locations 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.vehicles 
  WHERE vehicles.id = vehicle_locations.vehicle_id 
  AND vehicles.driver_id = auth.uid()
));

CREATE POLICY "Admins can view all vehicle locations" 
ON public.vehicle_locations 
FOR SELECT 
USING (get_current_user_role() = 'admin'::user_role);

CREATE POLICY "Clients can view vehicle locations for their orders" 
ON public.vehicle_locations 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.orders 
  JOIN public.vehicles ON vehicles.id = orders.vehicle_id
  WHERE vehicles.id = vehicle_locations.vehicle_id 
  AND orders.client_id = auth.uid()
  AND orders.status IN ('confirmed', 'in_transit')
));

CREATE POLICY "System can insert vehicle locations" 
ON public.vehicle_locations 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Drivers can update their vehicle locations" 
ON public.vehicle_locations 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.vehicles 
  WHERE vehicles.id = vehicle_locations.vehicle_id 
  AND vehicles.driver_id = auth.uid()
));

CREATE POLICY "Admins can manage all vehicle locations" 
ON public.vehicle_locations 
FOR ALL 
USING (get_current_user_role() = 'admin'::user_role);