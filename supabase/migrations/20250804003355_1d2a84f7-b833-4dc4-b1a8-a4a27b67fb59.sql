-- Drop the existing policy with syntax error
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create the correct policy that prevents role changes
CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id AND 
  (role IS NULL OR role = (SELECT role FROM public.profiles WHERE id = auth.uid()))
);