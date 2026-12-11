CREATE TABLE IF NOT EXISTS public.player_saves (
    user_id UUID PRIMARY KEY
        REFERENCES auth.users (id) ON DELETE CASCADE,

    save_data JSONB NOT NULL DEFAULT '{}'::jsonb,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT player_saves_json_object
        CHECK (jsonb_typeof(save_data) = 'object')
);

-- Enable Row Level Security
ALTER TABLE public.player_saves
ENABLE ROW LEVEL SECURITY;

-- Permissions
REVOKE ALL ON public.player_saves FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.player_saves TO authenticated;

-- Players can only read their own save
DROP POLICY IF EXISTS "Players can read their own save"
ON public.player_saves;

CREATE POLICY "Players can read their own save"
ON public.player_saves
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Players can create their own save
DROP POLICY IF EXISTS "Players can create their own save"
ON public.player_saves;

CREATE POLICY "Players can create their own save"
ON public.player_saves
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Players can update their own save
DROP POLICY IF EXISTS "Players can update their own save"
ON public.player_saves;

CREATE POLICY "Players can update their own save"
ON public.player_saves
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Players can delete their own save
DROP POLICY IF EXISTS "Players can delete their own save"
ON public.player_saves;

CREATE POLICY "Players can delete their own save"
ON public.player_saves
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
