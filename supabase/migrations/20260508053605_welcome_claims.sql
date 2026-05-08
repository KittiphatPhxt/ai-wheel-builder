CREATE TABLE welcome_package_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    ip_address TEXT NOT NULL,
    claimed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- We want to prevent duplicate claims by IP, so add a unique constraint
ALTER TABLE welcome_package_claims ADD CONSTRAINT unique_ip_claim UNIQUE (ip_address);
ALTER TABLE welcome_package_claims ADD CONSTRAINT unique_user_claim UNIQUE (user_id);

-- Add indexes
CREATE INDEX idx_welcome_claims_ip ON welcome_package_claims(ip_address);
CREATE INDEX idx_welcome_claims_user ON welcome_package_claims(user_id);

-- RLS policies
ALTER TABLE welcome_package_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own claims"
    ON welcome_package_claims FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all claims"
    ON welcome_package_claims FOR SELECT
    USING (EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin'));
