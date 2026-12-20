# Setup Supabase Cloud untuk Hibi

Hibi bersifat **guest-first**: tanpa variabel lingkungan Supabase, seluruh aplikasi berjalan 100% secara lokal (`localStorage`) dengan status *"tersimpan lokal"*.

Ikuti langkah berikut saat ingin mengaktifkan login **Google OAuth**, **Email Magic Link / OTP**, dan sinkronisasi progres lintas perangkat:

1. **Buat project Supabase baru** di dashboard Supabase.
2. **Jalankan migrasi SQL portabel** di menu **SQL Editor**:
   - Salin isi berkas `supabase/migrations/20261221000001_hibi_progress_v2.sql`.
   - Eksekusi query. Skrip ini membuat 10 tabel pengguna (`user_profiles`, `learning_states`, `srs_cards`, `wrong_answers`, `exam_attempts`, `bookmarks`, `unit_progress`, `daily_activity`, `streak_state`, `badge_unlocks`), foreign key ke `auth.users`, constraint validasi, indeks, dan kebijakan **RLS** (`auth.uid() = user_id`).
3. **Konfigurasi URL Redirect di Auth → URL Configuration**:
   - Set **Site URL** ke URL aplikasi Anda (mis. `http://localhost:3000` atau domain produksi).
   - Tambahkan **Redirect URLs**:
     - `http://localhost:3000/api/auth/callback`
     - `https://<domain-produksi>/api/auth/callback`
4. **Aktifkan provider Auth**:
   - **Email (Magic Link / OTP)**: aktifkan *Email provider*.
   - **Google OAuth**: aktifkan *Google provider* dengan `Client ID` & `Client Secret` dari Google Cloud Console. Arahkan *Authorized redirect URI* Google ke callback Supabase (`https://<project-ref>.supabase.co/auth/v1/callback`).
5. **Isi variabel lingkungan lokal** (`.env.local`, jangan di-commit):
   ```bash
   cp .env.example .env.local
   ```
   Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari menu **Project Settings → API**.
6. **Restart server Next.js** (`npm run dev` atau rebuild produksi).

## Catatan Keamanan
- Jangan pernah menaruh `service_role` key di kode klien atau variabel `NEXT_PUBLIC_*`.
- Token sesi disimpan server-side dalam cookie HTTP-only (`SameSite=Lax`, `Secure` di produksi) melalui route handler `/api/auth/*`.
- Semua baca/tulis tabel progres dijaga oleh **Row Level Security** (`auth.uid() = user_id`).
