/* ============================================================
   ⚙️  CẤU HÌNH SUPABASE — 83 VIP ULTRA v2
   Thay YOUR_SUPABASE_URL và YOUR_SUPABASE_ANON_KEY
   bằng thông tin dự án tại https://supabase.com
   Dashboard → Settings → API
============================================================ */
const SUPABASE_URL  = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON = 'YOUR_SUPABASE_ANON_KEY';

/* Admin credentials — đổi trước khi deploy! */
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin10a4@2026!!';

/* App settings */
const APP_VERSION = '3.0.0';
const APP_CLASS   = 'Lớp 10A4';
const APP_YEAR    = '2026';

/* Khởi tạo Supabase client */
const { createClient } = supabase;
const sb = createClient(SUPABASE_URL, SUPABASE_ANON, {
  realtime: { params: { eventsPerSecond: 10 } }
});
