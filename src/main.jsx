import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { Lock, KeyRound, Mail, User, ArrowRight, Send, Smile, Menu, ShieldCheck, Hash, MessageSquare, Plus, LogOut, X, Copy, Trash2, Check } from 'lucide-react';

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { storage: window.sessionStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

const EMOJI_GROUPS = [
  { label: 'Smileys', emojis: ['😀', '😂', '🥹', '😊', '😍', '🤩', '😎', '🤔', '😴', '🥳', '🤯', '😭', '🙏', '🔥', '✨', '💯'] },
  { label: 'Reactions', emojis: ['👍', '👎', '👏', '🙌', '🤝', '💪', '👀', '❤️', '🧡', '💛', '💚', '💙', '💜', '🎉', '🚀', '⚡'] },
  { label: 'Daily', emojis: ['☕', '🍕', '🍔', '🎵', '🎮', '💻', '📚', '🏠', '🌙', '☀️', '🌧️', '✈️', '🕒', '✅', '❌', '🔒'] },
];

function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) throw err;
      } else {
        const res = await fetch('/api/redeem-invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ inviteCode: inviteCode.trim(), email: email.trim(), password, displayName: displayName.trim() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invite redemption failed.');
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInErr) throw signInErr;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full flex items-center justify-center bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">PrivateCircle</h1>
            <p className="text-xs text-slate-400">Invite-only cloud chat · Zero local storage</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950 rounded-xl mb-6 border border-slate-800">
          <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`py-2 text-sm font-medium rounded-lg ${mode === 'login' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}>Sign In</button>
          <button type="button" onClick={() => { setMode('invite'); setError(''); }} className={`py-2 text-sm font-medium rounded-lg ${mode === 'invite' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}>Have an Invite?</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'invite' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Invite Code</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input type="text" required value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} placeholder="e.g. PC-8X2K9A" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white uppercase tracking-wider" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Display Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input type="text" required maxLength={40} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="How friends see you" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white" />
                </div>
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
          {error && <p className="text-xs text-rose-400 bg-rose-950/50 border border-rose-900 rounded-lg px-3 py-2">{error}</p>}
          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium text-sm py-2.5 rounded-xl">
            {loading ? 'Please wait...' : mode === 'login' ? 'Enter Chat' : 'Redeem Invite & Join'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}

function ChatRoom({ room, currentUser, profilesMap, onOpenSidebar }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});
  const [onlineCount, setOnlineCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const channelRef = useRef(null);
  const lastTypedAt = useRef(0);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  useEffect(() => {
    if (!room?.id) return;
    let active = true;
    setLoading(true);
    setMessages([]);
    setTypingUsers({});

    supabase.from('messages').select('*').eq('room_id', room.id).order('created_at', { ascending: false }).limit(80)
      .then(({ data }) => {
        if (active && data) { setMessages(data.reverse()); setLoading(false); }
      });

    const channel = supabase.channel(`room:${room.id}`, { config: { presence: { key: currentUser.id } } });
    channel
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${room.id}` }, (payload) => {
        const inc = payload.new;
        setMessages((prev) => {
          if (prev.some((m) => m.id === inc.id)) return prev;
          if (inc.client_nonce && prev.some((m) => m.client_nonce === inc.client_nonce)) {
            return prev.map((m) => (m.client_nonce === inc.client_nonce ? inc : m));
          }
          return [...prev, inc];
        });
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (!payload || payload.userId === currentUser.id) return;
        setTypingUsers((prev) => ({ ...prev, [payload.userId]: { name: payload.name, at: Date.now() } }));
      })
      .on('presence', { event: 'sync' }, () => setOnlineCount(Object.keys(channel.presenceState()).length || 1))
      .subscribe(async (status) => { if (status === 'SUBSCRIBED') await channel.track({ online_at: new Date().toISOString() }); });

    channelRef.current = channel;
    const timer = setInterval(() => {
      const now = Date.now();
      setTypingUsers((prev) => {
        const next = {};
        let changed = false;
        for (const [uid, info] of Object.entries(prev)) {
          if (now - info.at < 3000) next[uid] = info; else changed = true;
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => { active = false; clearInterval(timer); supabase.removeChannel(channel); };
  }, [room?.id, currentUser.id]);

  function handleDraftChange(val) {
    setDraft(val);
    const now = Date.now();
    if (now - lastTypedAt.current > 1500 && channelRef.current) {
      lastTypedAt.current = now;
      channelRef.current.send({ type: 'broadcast', event: 'typing', payload: { userId: currentUser.id, name: currentUser.display_name } });
    }
  }

  async function sendMessage(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    setShowEmoji(false);
    const nonce = `${currentUser.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [...prev, { id: nonce, room_id: room.id, sender_id: currentUser.id, body: text, client_nonce: nonce, created_at: new Date().toISOString(), pending: true }]);
    const { error } = await supabase.from('messages').insert({ room_id: room.id, sender_id: currentUser.id, body: text, client_nonce: nonce });
    if (error) { setMessages((prev) => prev.filter((m) => m.client_nonce !== nonce)); setDraft(text); }
  }

  const typingList = Object.values(typingUsers).map((u) => u.name);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950">
      <header className="h-14 px-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onOpenSidebar} className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"><Menu className="w-5 h-5" /></button>
          <div>
            <h2 className="font-semibold text-white text-sm sm:text-base">{room.is_dm ? room.displayTitle : `# ${room.name}`}</h2>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />{onlineCount} active now · Cloud synced</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full"><ShieldCheck className="w-3.5 h-3.5 text-blue-400" />Private Room</div>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3">
        {loading ? <div className="text-center text-sm text-slate-500 mt-10">Loading cloud history...</div> : messages.length === 0 ? <div className="text-center text-sm text-slate-500 mt-10">No messages yet. Say hello! 👋</div> : messages.map((m) => {
          const isSelf = m.sender_id === currentUser.id;
          const sender = profilesMap[m.sender_id] || { display_name: 'Member', avatar_color: '#475569' };
          return (
            <div key={m.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2 mb-1 px-1">
                {!isSelf && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sender.avatar_color }} />}
                <span className="text-xs font-medium text-slate-400">{isSelf ? 'You' : sender.display_name}</span>
                <span className="text-[11px] text-slate-600">{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className={`max-w-[82%] sm:max-w-[68%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap break-words ${isSelf ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-sm'} ${m.pending ? 'opacity-70' : ''}`}>{m.body}</div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div className="px-4 h-5 text-xs text-slate-400">{typingList.length > 0 && <span>{typingList.join(', ')} {typingList.length === 1 ? 'is' : 'are'} typing...</span>}</div>
      <form onSubmit={sendMessage} className="p-3 sm:p-4 border-t border-slate-800 bg-slate-900/40">
        <div className="relative flex items-center gap-2">
          <input type="text" value={draft} onChange={(e) => handleDraftChange(e.target.value)} placeholder="Write a message..." maxLength={4000} className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white" />
          <button type="button" onClick={() => setShowEmoji((v) => !v)} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"><Smile className="w-5 h-5" /></button>
          <button type="submit" disabled={!draft.trim()} className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white"><Send className="w-5 h-5" /></button>
          {showEmoji && (
            <div className="absolute bottom-14 right-0 z-30 w-72 bg-slate-900 border border-slate-700 rounded-2xl p-3 shadow-2xl space-y-3 max-h-60 overflow-y-auto">
              {EMOJI_GROUPS.map((g) => (
                <div key={g.label}>
                  <div className="text-[11px] font-medium text-slate-400 mb-1.5 px-1">{g.label}</div>
                  <div className="grid grid-cols-8 gap-1">
                    {g.emojis.map((em) => <button key={em} type="button" onClick={() => handleDraftChange(draft + em)} className="text-lg hover:bg-slate-800 rounded-lg py-1">{em}</button>)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

function AdminInvitesModal({ onClose, rooms, currentUserId }) {
  const [invites, setInvites] = useState([]);
  const [maxUses, setMaxUses] = useState(1);
  const [roomId, setRoomId] = useState(rooms[0]?.id || '');
  const [copied, setCopied] = useState('');

  async function fetchInvites() {
    const { data } = await supabase.from('invites').select('*').order('created_at', { ascending: false });
    if (data) setInvites(data);
  }
  useEffect(() => { fetchInvites(); }, []);

  async function createInvite() {
    const code = 'PC-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const { error } = await supabase.from('invites').insert({ code, created_by: currentUserId, default_room_id: roomId || null, max_uses: Number(maxUses) || 1 });
    if (!error) fetchInvites();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5"><h3 className="font-bold text-lg text-white">Invite Codes</h3><button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button></div>
        <div className="flex flex-wrap gap-2 mb-5 pb-5 border-b border-slate-800">
          <select value={roomId} onChange={(e) => setRoomId(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white">
            {rooms.filter((r) => !r.is_dm).map((r) => <option key={r.id} value={r.id}>Join #{r.name}</option>)}
          </select>
          <input type="number" min={1} max={50} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} className="w-20 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white" />
          <button onClick={createInvite} className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl"><Plus className="w-4 h-4" /> Generate</button>
        </div>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {invites.map((inv) => (
            <div key={inv.code} className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5">
              <div><div className="font-mono text-sm font-semibold text-white">{inv.code}</div><div className="text-xs text-slate-500">Used {inv.uses_count} / {inv.max_uses}</div></div>
              <div className="flex items-center gap-2">
                <button onClick={() => { navigator.clipboard.writeText(inv.code); setCopied(inv.code); setTimeout(() => setCopied(''), 1500); }} className="p-1.5 text-slate-400 hover:text-white">{copied === inv.code ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}</button>
                <button onClick={async () => { await supabase.from('invites').delete().eq('code', inv.code); fetchInvites(); }} className="p-1.5 text-slate-400 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [profiles, setProfiles] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [dmPeers, setDmPeers] = useState({});
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showInvites, setShowInvites] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, next) => setSession(next));
    return () => sub.subscription.unsubscribe();
  }, []);

  const profilesMap = useMemo(() => Object.fromEntries(profiles.map((p) => [p.id, p])), [profiles]);
  const currentUser = session ? profilesMap[session.user.id] : null;

  async function loadWorkspace(uid) {
    const [{ data: profs }, { data: roomList }, { data: mems }] = await Promise.all([
      supabase.from('profiles').select('*').order('display_name'),
      supabase.from('rooms').select('*').order('created_at'),
      supabase.from('room_members').select('room_id, user_id'),
    ]);
    if (profs) setProfiles(profs);
    if (roomList) { setRooms(roomList); setActiveRoomId((prev) => prev || roomList[0]?.id || null); }
    if (mems && profs) {
      const pMap = Object.fromEntries(profs.map((p) => [p.id, p]));
      const peers = {};
      for (const m of mems) if (m.user_id !== uid) peers[m.room_id] = pMap[m.user_id];
      setDmPeers(peers);
    }
  }

  useEffect(() => { if (session?.user?.id) loadWorkspace(session.user.id); else { setProfiles([]); setRooms([]); setActiveRoomId(null); } }, [session?.user?.id]);

  async function startDM(otherUserId) {
    const { data: roomId, error } = await supabase.rpc('create_dm_room', { other_user_id: otherUserId });
    if (!error && roomId) { await loadWorkspace(session.user.id); setActiveRoomId(roomId); setSidebarOpen(false); }
  }

  if (!authReady) return <div className="h-full flex items-center justify-center bg-slate-950 text-slate-400 text-sm">Loading...</div>;
  if (!session) return <AuthScreen />;
  if (!currentUser) return <div className="h-full flex items-center justify-center bg-slate-950 text-slate-400 text-sm">Syncing profile...</div>;

  const enriched = rooms.map((r) => ({ ...r, displayTitle: r.is_dm ? (dmPeers[r.id]?.display_name || 'Direct Message') : r.name }));
  const activeRoom = enriched.find((r) => r.id === activeRoomId);

  return (
    <div className="h-full flex bg-slate-950 text-slate-100 overflow-hidden">
      <aside className={`fixed md:static inset-y-0 left-0 z-40 w-72 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
          <span className="font-bold text-white">PrivateCircle</span>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          <div>
            <div className="px-2 mb-2 text-xs font-semibold text-slate-400 uppercase">Private Rooms</div>
            {enriched.filter((r) => !r.is_dm).map((r) => (
              <button key={r.id} onClick={() => { setActiveRoomId(r.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm ${r.id === activeRoomId ? 'bg-blue-600/20 text-blue-300 font-medium' : 'text-slate-300 hover:bg-slate-800/70'}`}>
                <Hash className="w-4 h-4 opacity-70" /><span className="truncate">{r.name}</span>
              </button>
            ))}
          </div>
          <div>
            <div className="px-2 mb-2 text-xs font-semibold text-slate-400 uppercase">Direct Messages</div>
            {profiles.filter((p) => p.id !== currentUser.id).map((p) => (
              <button key={p.id} onClick={() => startDM(p.id)} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-slate-800/70">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.avatar_color }} /><span className="truncate">{p.display_name}</span><MessageSquare className="w-3.5 h-3.5 ml-auto opacity-40" />
              </button>
            ))}
          </div>
        </div>
        <div className="p-3 border-t border-slate-800 space-y-2">
          {currentUser.role === 'admin' && (
            <button onClick={() => setShowInvites(true)} className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white py-2 rounded-xl"><KeyRound className="w-3.5 h-3.5 text-blue-400" />Manage Invite Codes</button>
          )}
          <div className="flex items-center justify-between px-2 py-1">
            <div><div className="text-sm font-medium text-white">{currentUser.display_name}</div><div className="text-[11px] text-slate-500 capitalize">{currentUser.role}</div></div>
            <button onClick={() => supabase.auth.signOut()} className="p-2 text-slate-400 hover:text-rose-400"><LogOut className="w-4 h-4" /></button>
          </div>
        </div>
      </aside>
      {activeRoom ? <ChatRoom room={activeRoom} currentUser={currentUser} profilesMap={profilesMap} onOpenSidebar={() => setSidebarOpen(true)} /> : <div className="flex-1 flex items-center justify-center text-sm text-slate-500">Select a room</div>}
      {showInvites && <AdminInvitesModal onClose={() => setShowInvites(false)} rooms={rooms} currentUserId={currentUser.id} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
