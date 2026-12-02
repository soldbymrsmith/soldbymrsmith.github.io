/* ================================================================
   Property Feed — configuration
   ----------------------------------------------------------------
   Fill in the two Supabase values after creating the Supabase
   project (Project Settings → API). The anon key is safe to ship
   in this file: row-level security in schema.sql is what protects
   the data. The client code in each feed link (?c=...) acts as
   that client's access token — treat feed links as private.

   DASHBOARD_KEY is the password Daniel types into the dashboard
   URL:  dashboard.html?k=<this value>
   It is a light lock only (it ships in this file). Pick something
   long and unguessable, and change it here if it ever leaks.
   ================================================================ */
window.FEED_CONFIG = {
  SUPABASE_URL: "https://uprrahobjryrgiyqabpz.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVwcnJhaG9ianJ5cmdpeXFhYnB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNDEyODMsImV4cCI6MjExMTgxNzI4M30.baOJ17eJUJeeT0CRQvwfRR_GiULtOOffeSkc4AOs_vM",
  DASHBOARD_KEY: "ds-feed-d8d50b966c67"
};
