/* =====================================================================
   AIO configuration: Supabase connection (READ-ONLY, public values only)

   >>> PASTE YOUR TWO VALUES BELOW (between the quotes). <<<

   1. SUPABASE_URL
      Supabase dashboard > Project Settings > API > "Project URL"
      Looks like:  https://abcdefghijklmnop.supabase.co

   2. SUPABASE_PUBLISHABLE_KEY
      Supabase dashboard > Project Settings > API Keys > "Publishable key"
      Looks like:  sb_publishable_xxxxxxxxxxxxxxxxxxxxxxxx
      (older projects: the "anon public" key)

   The publishable key is designed to be public: it only works within the
   permissions your Row Level Security policies allow (SELECT on prompts).

   NEVER paste a "secret" key or a "service_role" key here. They bypass
   security, and this file is public on GitHub. The app refuses to use them.
   ===================================================================== */
export const SUPABASE_URL = "https://lftwcsxsgugkydnjnstg.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_7kJFDiqngLno0E5OM_MXIg_w5OIZizG";

/* How long to wait for the database before using the offline copy. */
export const REQUEST_TIMEOUT_MS = 8000;
