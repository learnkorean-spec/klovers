-- Eight jobs started in the same minute every quarter hour and slowed the whole
-- database. Six now have their own minute. telegram-class-reminders and
-- telegram-group-class-reminders stay on the quarter hour: they tell students
-- "class starts in 15 minutes" and look exactly 15 minutes ahead.
select cron.alter_job(j.jobid, schedule => v.schedule)
from (values
  ('telegram-attendance-asks-daily', '2-59/15 * * * *'),
  ('telegram-group-attendance-asks', '4-59/15 * * * *'),
  ('telegram-followups',             '6-59/15 * * * *'),
  ('hu-group-followups',             '8-59/15 * * * *'),
  ('trial-reminder-15min',           '11-59/15 * * * *'),
  ('personal-trial-letters',         '13-59/15 * * * *')
) as v(jobname, schedule)
join cron.job j on j.jobname = v.jobname;
