import { createClient } from '@supabase/supabase-js';

const COLORS = ['#2563EB', '#0F766E', '#7C3AED', '#DB2777', '#D97706', '#059669'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !secretKey) return res.status(500).json({ error: 'Server configuration missing' });

  const { inviteCode, email, password, displayName } = req.body || {};
  if (!inviteCode || !email || !password || !displayName) return res.status(400).json({ error: 'All fields are required.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const cleanCode = String(inviteCode).trim().toUpperCase();
    const { data: invite, error: inviteErr } = await admin.from('invites').select('*').eq('code', cleanCode).single();
    if (inviteErr || !invite) return res.status(403).json({ error: 'Invalid invite code.' });
    if (invite.expires_at && new Date(invite.expires_at) < new Date()) return res.status(403).json({ error: 'Invite expired.' });
    if (invite.uses_count >= invite.max_uses) return res.status(403).json({ error: 'Invite usage limit reached.' });

    const { data: created, error: authErr } = await admin.auth.admin.createUser({
      email: String(email).trim(),
      password: String(password),
      email_confirm: true,
    });
    if (authErr || !created?.user) return res.status(400).json({ error: authErr?.message || 'Could not create account.' });

    const userId = created.user.id;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    await admin.from('profiles').insert({
      id: userId,
      display_name: String(displayName).trim().slice(0, 40),
      role: 'member',
      avatar_color: color,
    });

    let targetRoomId = invite.default_room_id;
    if (!targetRoomId) {
      const { data: gen } = await admin.from('rooms').select('id').eq('name', 'general').eq('is_dm', false).limit(1).single();
      targetRoomId = gen?.id;
    }
    if (targetRoomId) await admin.from('room_members').insert({ room_id: targetRoomId, user_id: userId });

    await admin.from('invites').update({ uses_count: invite.uses_count + 1 }).eq('code', cleanCode);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Unexpected server error.' });
  }
}
