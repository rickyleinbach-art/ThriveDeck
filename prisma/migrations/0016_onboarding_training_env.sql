-- ThriveDeck — Onboarding: training environment + nutrition preferences
-- Adds the four answers the wizard was missing:
--   * where the user trains, and what equipment they can reach, so the
--     Exercise module can filter to movements they can actually perform;
--   * meal cadence and repetition tolerance, so Nutrition suggestions match
--     how the user prefers to eat.
--
-- Additive and nullable/empty by default: profiles that onboarded before this
-- migration stay valid and the wizard remains skippable. Singular columns use
-- an `in (...)` CHECK (0013 pattern); the multi-select uses the array
-- containment operator (<@), where an empty array passes (0014 pattern).
-- Existing profiles RLS + updated_at trigger already cover these columns.

alter table public.profiles
  add column if not exists training_location text
    check (training_location in ('HOME','HOME_GYM','COMMERCIAL_GYM','OUTDOORS','MIXED')),
  add column if not exists equipment_access text[] not null default '{}'
    check (equipment_access <@ array['BODYWEIGHT','DUMBBELLS','BARBELL_RACK','MACHINES','KETTLEBELLS','BANDS','PULLUP_BAR','CARDIO_MACHINES']::text[]),
  add column if not exists meal_frequency_pref text
    check (meal_frequency_pref in ('FEWER_LARGER','MORE_FREQUENT_SMALLER','NO_PREFERENCE')),
  add column if not exists food_variety_pref text
    check (food_variety_pref in ('REPETITIVE_OK','LIKES_VARIETY','NO_PREFERENCE'));
