do $$ begin execute replace(pg_get_functiondef('public.email_student_on_trial_choice'::regproc), 'طالبتنا العزيزة', 'طالبنا العزيز'); end $$;
