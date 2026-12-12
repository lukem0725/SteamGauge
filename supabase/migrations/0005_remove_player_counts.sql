-- 0005_remove_player_counts.sql  (SteamGauge v1.15)
--
-- Removes the player-count recordings that migration 0004 (v1.11) added.
-- Nothing in the app has shown them since the history chart was removed in
-- v1.12, and v1.15 removes the code that wrote them. The game page's live
-- count (Steam) and its 24-hour and all-time peaks (IsThereAnyDeal) do not
-- use the database.
--
-- Optional, and safe either way: if you never ran 0004, every statement
-- below does nothing. Run it in Supabase's SQL Editor. It can be re-run.

begin;

drop function if exists public.record_player_count(integer, integer, timestamptz);
drop function if exists public.note_player_interest(integer);
drop function if exists public.player_count_stats(integer);
drop function if exists public.player_count_series(integer, timestamptz, integer);
drop function if exists public.player_sample_targets(integer);
drop function if exists public.purge_player_counts(integer);

drop table if exists public.player_counts;
drop table if exists public.player_counts_daily;

alter table if exists public.steam_apps drop column if exists players_viewed_at;

commit;
