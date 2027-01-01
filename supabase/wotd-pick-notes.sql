-- Word Of The Day: record where a trending pick came from and why other words were skipped.
-- trend_source: 'Google US' | 'Google UK' | 'Google Canada' | 'Google Australia' | 'Wikipedia' | 'X'
-- pick_notes:   { "sources": { "Google US": 10, "Wikipedia": 42, "X": "off (no X_BEARER_TOKEN)" },
--                 "skipped": ["james: looks like a name", "game: too everyday (frequency 157501)"] }
-- Safe to run more than once; existing rows keep their values (both columns start empty).
alter table public.word_of_day_schedule add column if not exists trend_source text;
alter table public.word_of_day_schedule add column if not exists pick_notes jsonb;
