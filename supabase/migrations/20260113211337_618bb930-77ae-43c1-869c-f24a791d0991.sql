-- Create scans table to store website scan results
CREATE TABLE public.scans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  url TEXT NOT NULL,
  title TEXT,
  score INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('safe', 'moderate', 'severe')),
  summary TEXT,
  data_types JSONB NOT NULL DEFAULT '[]',
  issues JSONB NOT NULL DEFAULT '[]',
  has_privacy_policy BOOLEAN,
  has_cookie_consent BOOLEAN,
  gdpr_compliant BOOLEAN,
  ccpa_compliant BOOLEAN,
  is_public BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;

-- Public scans are viewable by everyone
CREATE POLICY "Public scans are viewable by everyone"
ON public.scans FOR SELECT
USING (is_public = true);

-- Users can view their own scans
CREATE POLICY "Users can view their own scans"
ON public.scans FOR SELECT
USING (auth.uid() = user_id);

-- Users can create scans (authenticated or anonymous for public scans)
CREATE POLICY "Anyone can create public scans"
ON public.scans FOR INSERT
WITH CHECK (is_public = true AND user_id IS NULL);

-- Authenticated users can create their own scans
CREATE POLICY "Users can create their own scans"
ON public.scans FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own scans
CREATE POLICY "Users can delete their own scans"
ON public.scans FOR DELETE
USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_scans_user_id ON public.scans(user_id);
CREATE INDEX idx_scans_created_at ON public.scans(created_at DESC);