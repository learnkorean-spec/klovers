# KLOVERS World test scripts

A headless browser plays /world against a fake Supabase (every value here is fake).

    npm ci
    VITE_SUPABASE_URL=http://fake.supabase.local VITE_SUPABASE_ANON_KEY=fake npx vite --host 127.0.0.1 --port 5199
    npm i --no-save playwright-core      # in a second shell
    node tools/world-harness/tour.mjs a      # a screenshot of every place
    node tools/world-harness/missions.mjs    # play the missions (long: run in the background)
    node tools/world-harness/end.mjs         # the story's ending
    node tools/world-harness/album.mjs       # the word album

Screenshots go to /tmp/shots. Set CHROME_PATH if Chrome is elsewhere.
`portrait()` shows off-screen people in a T-pose: a tool artefact, not a bug.
