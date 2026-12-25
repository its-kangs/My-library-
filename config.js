/* ------------------------------------------------------------------
   config.js: the only file you edit to switch on sign-in and the
   online database. Leave both empty and the site works exactly as
   before, saving to this browser only.

   Where to find these two values (Supabase dashboard):
   Project Settings > API > "Project URL" and the "anon public" key.
   The anon key is meant to be public. Your data is protected by the
   row rules in supabase/schema.sql, not by hiding this key.
   Never put the "service_role" key here.
------------------------------------------------------------------- */
const CONFIG = {
  supabaseUrl: 'https://wzdykwmnfmusszsvjfal.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6ZHlrd21uZm11c3N6c3ZqZmFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE1OTYxMTksImV4cCI6MjEwNzE3MjExOX0.SZaMtEtDssTj3YdwkCmsocOsF4CMW_vUDgfyqedYNQg'
};
