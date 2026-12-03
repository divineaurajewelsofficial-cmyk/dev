// Supabase project ki details yahan daalein (README.md, Step 2).
// Dono khaali rahenge to app "Demo mode" mein chalega aur data sirf browser mein rahega.
// Ye "anon public" key browser mein dikhna safe hai: data ki suraksha database ke
// Row Level Security rules (supabase/schema.sql) se hoti hai. "service_role" key yahan KABHI na daalein.
window.CRM_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: ""
};
