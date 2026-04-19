-- Atomic point deduction for AI Builder (prevents negative balance races)
CREATE OR REPLACE FUNCTION public.deduct_builder_points(p_amount integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid := auth.uid();
  v_new int;
BEGIN
  IF v_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_amount');
  END IF;

  UPDATE public.profiles
  SET points = points - p_amount
  WHERE id = v_id AND points >= p_amount
  RETURNING points INTO v_new;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'insufficient_points');
  END IF;

  RETURN jsonb_build_object('ok', true, 'points', v_new);
END;
$$;

REVOKE ALL ON FUNCTION public.deduct_builder_points(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.deduct_builder_points(integer) TO authenticated;
