import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://dvaabkbrbklzgaaqride.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR2YWFia2JyYmtsemdhYXFyaWRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ0OTk0ODksImV4cCI6MjA3MDA3NTQ4OX0.J6Ec40phMBJg3GfoolFLgX89Li22_i09jDUYhOaOcw8";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
