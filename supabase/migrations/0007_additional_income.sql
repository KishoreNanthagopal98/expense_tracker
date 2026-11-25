-- Allow Additional Income entries. Salary stays type = Income and starts a new dashboard period.
-- Additional Income is added as a plus and does not start a new period.

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.expenses'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%type%'
  LOOP
    EXECUTE format('ALTER TABLE public.expenses DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;

ALTER TABLE public.expenses
  ADD CONSTRAINT expenses_type_check
  CHECK (type IN ('Expense', 'Income', 'Additional Income'));
