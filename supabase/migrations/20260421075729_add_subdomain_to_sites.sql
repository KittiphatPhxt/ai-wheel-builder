ALTER TABLE public.sites ADD COLUMN subdomain text UNIQUE;

-- Create an index on subdomain for faster lookups when routing
CREATE INDEX idx_sites_subdomain ON public.sites(subdomain);
