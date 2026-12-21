-- Applied live 20 Dec 2026 (migration revert_duplicate_notify_on_resolve).
-- A duplicate scheduled run had made admin_resolve_time_suggestion queue a call
-- to a non-existent edge function 'notify-time-suggestion' and added two unused
-- columns. The body is again exactly the one in 20261220090000; the two empty
-- columns are dropped. Students are told by edge function time-suggestion-notify.
alter table public.time_suggestions drop column if exists notified_at, drop column if exists notify_result;
