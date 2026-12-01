import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users, Bookmark, Video, Store, Calendar, Flag, MapPin, Search,
  Send, Radio, Plus, Check, X, Trash2, UserPlus, LogOut
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { format } from 'date-fns';
import { sk } from 'date-fns/locale';

function normalizeVideoEmbed(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  const ytMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return trimmed;
}

export const FriendsModule = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [targetEmail, setTargetEmail] = useState('');

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['friend-requests'],
    queryFn: () => base44.entities.FriendRequest.list('-created_date', 100),
  });

  const sendMutation = useMutation({
    mutationFn: (email) =>
      base44.entities.FriendRequest.create({
        from_user_id: user?.id,
        from_name: user?.full_name || user?.email || 'Používateľ',
        from_email: user?.email || '',
        to_email: email.trim().toLowerCase(),
        status: 'pending',
      }),
    onSuccess: () => {
      setTargetEmail('');
      queryClient.invalidateQueries({ queryKey: ['friend-requests'] });
    },
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.FriendRequest.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['friend-requests'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.FriendRequest.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['friend-requests'] }),
  });

  const myEmail = (user?.email || '').toLowerCase();
  const incoming = requests.filter(
    (r) => r.status === 'pending' && (r.to_email?.toLowerCase() === myEmail || r.from_user_id !== user?.id)
  );
  const outgoing = requests.filter(
    (r) => r.status === 'pending' && r.from_user_id === user?.id
  );
  const friends = requests.filter((r) => r.status === 'accepted');

  const q = search.trim().toLowerCase();
  const matches = (r) =>
    !q ||
    r.from_name?.toLowerCase().includes(q) ||
    r.from_email?.toLowerCase().includes(q) ||
    r.to_email?.toLowerCase().includes(q);

  const handleSend = (e) => {
    e.preventDefault();
    if (!targetEmail.trim()) return;
    sendMutation.mutate(targetEmail);
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Users className="text-cyan-500" /> Priatelia
        </h2>
        <div className="bg-[#3A3B3C] rounded-full px-3 py-1.5 flex items-center gap-2">
          <Search size={14} className="text-[#B0B3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hľadať priateľov..."
            className="bg-transparent border-none outline-none text-sm text-[#E4E6EB] w-32 md:w-48"
          />
        </div>
      </div>

      <form onSubmit={handleSend} className="bg-[#242526] rounded-xl p-4 flex gap-2 items-center">
        <input
          type="email"
          value={targetEmail}
          onChange={(e) => setTargetEmail(e.target.value)}
          placeholder="Zadajte e-mail používateľa pre žiadosť o priateľstvo..."
          className="flex-1 bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] placeholder-[#B0B3B8] outline-none focus:ring-1 focus:ring-cyan-500"
          required
        />
        <button
          type="submit"
          disabled={!targetEmail.trim() || sendMutation.isPending}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
        >
          <UserPlus size={16} /> Poslať žiadosť
        </button>
      </form>

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam priateľov...</div>
      ) : (
        <>
          {incoming.filter(matches).length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#B0B3B8] uppercase px-1">Prijaté žiadosti</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {incoming.filter(matches).map((req) => (
                  <div key={req.id} className="bg-[#242526] rounded-xl p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-[#E4E6EB] font-bold truncate">{req.from_name || req.from_email}</h4>
                      <p className="text-[#B0B3B8] text-xs truncate">{req.from_email}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => respondMutation.mutate({ id: req.id, status: 'accepted' })}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
                      >
                        <Check size={14} /> Prijať
                      </button>
                      <button
                        onClick={() => respondMutation.mutate({ id: req.id, status: 'rejected' })}
                        className="bg-[#3A3B3C] hover:bg-[#4E4F50] text-[#E4E6EB] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
                      >
                        <X size={14} /> Odmietnuť
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#B0B3B8] uppercase px-1">
              Moji priatelia ({friends.filter(matches).length})
            </h3>
            {friends.filter(matches).length === 0 ? (
              <div className="bg-[#242526] rounded-xl p-6 text-center text-[#B0B3B8] text-sm">
                Zatiaľ nemáte žiadnych priateľov.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {friends.filter(matches).map((f) => {
                  const displayName = f.from_user_id === user?.id ? f.to_email : (f.from_name || f.from_email);
                  const displayEmail = f.from_user_id === user?.id ? f.to_email : f.from_email;
                  return (
                    <div key={f.id} className="bg-[#242526] rounded-xl p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-cyan-700 flex items-center justify-center font-bold text-white flex-shrink-0">
                          {displayName?.charAt(0)?.toUpperCase() || 'P'}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-[#E4E6EB] font-bold truncate">{displayName}</h4>
                          <p className="text-[#B0B3B8] text-xs truncate">{displayEmail}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteMutation.mutate(f.id)}
                        className="text-[#B0B3B8] hover:text-red-400 p-1.5 rounded-lg hover:bg-neutral-800 transition-colors"
                        title="Odstrániť"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {outgoing.filter(matches).length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#B0B3B8] uppercase px-1">Odoslané žiadosti</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {outgoing.filter(matches).map((req) => (
                  <div key={req.id} className="bg-[#242526] rounded-xl p-3 flex items-center justify-between gap-2">
                    <span className="text-sm text-[#E4E6EB] truncate">{req.to_email}</span>
                    <button
                      onClick={() => deleteMutation.mutate(req.id)}
                      className="text-xs bg-[#3A3B3C] hover:bg-[#4E4F50] text-[#E4E6EB] px-3 py-1 rounded-lg"
                    >
                      Zrušiť
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export const GroupsModule = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: () => base44.entities.Group.list('-created_date', 50),
  });

  const { data: memberships = [] } = useQuery({
    queryKey: ['group-memberships', user?.id],
    queryFn: () => base44.entities.SocialMembership.filter({ type: 'group', user_id: user?.id }, '-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const createGroupMutation = useMutation({
    mutationFn: async () => {
      const created = await base44.entities.Group.create({
        name: name.trim(),
        description: description.trim(),
        members_count: 1,
        created_by_id: user?.id,
      });
      await base44.entities.SocialMembership.create({
        group_id: created.id,
        user_id: user?.id,
        type: 'group',
      });
      return created;
    },
    onSuccess: () => {
      setName('');
      setDescription('');
      setShowCreate(false);
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['group-memberships', user?.id] });
    },
  });

  const toggleMembershipMutation = useMutation({
    mutationFn: async ({ group, membership }) => {
      if (membership) {
        await base44.entities.SocialMembership.delete(membership.id);
        await base44.entities.Group.update(group.id, {
          members_count: Math.max(0, (group.members_count || 1) - 1),
        });
      } else {
        await base44.entities.SocialMembership.create({
          group_id: group.id,
          user_id: user?.id,
          type: 'group',
        });
        await base44.entities.Group.update(group.id, {
          members_count: (group.members_count || 0) + 1,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['group-memberships', user?.id] });
    },
  });

  const membershipByGroup = new Map(memberships.map((m) => [m.group_id, m]));
  const visibleGroups = groups.filter((g) => {
    if (tab === 'mine') return membershipByGroup.has(g.id);
    if (tab === 'discover') return !membershipByGroup.has(g.id);
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Users className="text-cyan-500" /> Skupiny
        </h2>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Plus size={16} /> Vytvoriť skupinu
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) createGroupMutation.mutate();
          }}
          className="bg-[#242526] rounded-xl p-4 space-y-3 border border-cyan-900/50"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Názov skupiny..."
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Popis skupiny (voliteľné)..."
            rows={2}
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none resize-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-3 py-1.5 text-sm text-[#B0B3B8] hover:text-white">
              Zrušiť
            </button>
            <button
              type="submit"
              disabled={!name.trim() || createGroupMutation.isPending}
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg disabled:opacity-50"
            >
              Uložiť skupinu
            </button>
          </div>
        </form>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'all', label: 'Pre teba' },
          { id: 'mine', label: 'Tvoje skupiny' },
          { id: 'discover', label: 'Objavuj' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              tab === item.id
                ? 'bg-cyan-900/30 text-cyan-400 border border-cyan-800'
                : 'bg-[#3A3B3C] text-[#E4E6EB] hover:bg-[#4E4F50]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam skupiny...</div>
      ) : visibleGroups.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#B0B3B8]">
          Žiadne skupiny v tejto sekcii.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleGroups.map((group) => {
            const membership = membershipByGroup.get(group.id);
            const isMember = Boolean(membership);
            return (
              <div key={group.id} className="bg-[#242526] p-4 rounded-xl flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl bg-neutral-700 flex-shrink-0 overflow-hidden flex items-center justify-center">
                  {group.image_url ? (
                    <img src={group.image_url} alt={group.name} className="w-full h-full object-cover" />
                  ) : (
                    <Users size={24} className="text-cyan-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-[#E4E6EB] font-bold truncate">{group.name}</h3>
                  {group.description && <p className="text-[#B0B3B8] text-xs line-clamp-1 mt-0.5">{group.description}</p>}
                  <p className="text-[#B0B3B8] text-xs mt-1">{group.members_count || 0} členov</p>
                </div>
                <button
                  onClick={() => toggleMembershipMutation.mutate({ group, membership })}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${
                    isMember
                      ? 'bg-neutral-700 hover:bg-red-900/60 text-[#E4E6EB]'
                      : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                  }`}
                >
                  {isMember ? <><LogOut size={14} /> Opustiť</> : 'Pridať sa'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const VideoModule = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoCat, setVideoCat] = useState('music');

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['video-posts'],
    queryFn: () => base44.entities.VideoPost.list('-created_date', 50),
  });

  const createVideoMutation = useMutation({
    mutationFn: () =>
      base44.entities.VideoPost.create({
        title: title.trim(),
        video_url: normalizeVideoEmbed(videoUrl),
        category: videoCat,
        author_name: user?.full_name || user?.email || 'Používateľ',
        views_count: 1,
      }),
    onSuccess: () => {
      setTitle('');
      setVideoUrl('');
      setShowUpload(false);
      queryClient.invalidateQueries({ queryKey: ['video-posts'] });
    },
  });

  const filtered = videos.filter((v) => category === 'all' || v.category === category);

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Video className="text-cyan-500" /> Video Feed
        </h2>
        <button
          onClick={() => setShowUpload((v) => !v)}
          className="bg-[#3A3B3C] hover:bg-[#4E4F50] text-[#E4E6EB] text-sm font-medium px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Plus size={16} /> Odovzdať video
        </button>
      </div>

      {showUpload && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim() && videoUrl.trim()) createVideoMutation.mutate();
          }}
          className="bg-[#242526] rounded-xl p-4 space-y-3 border border-cyan-900/50"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Názov videa..."
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            required
          />
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="URL videa (MP4, YouTube alebo Vimeo)..."
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            required
          />
          <div className="flex items-center justify-between gap-3">
            <select
              value={videoCat}
              onChange={(e) => setVideoCat(e.target.value)}
              className="bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            >
              <option value="live">Live</option>
              <option value="music">Hudba</option>
              <option value="gaming">Gaming</option>
              <option value="other">Ostatné</option>
            </select>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowUpload(false)} className="px-3 py-1.5 text-sm text-[#B0B3B8]">
                Zrušiť
              </button>
              <button
                type="submit"
                disabled={createVideoMutation.isPending}
                className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg"
              >
                Pridať video
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'all', label: 'Pre teba' },
          { id: 'live', label: 'Live' },
          { id: 'music', label: 'Hudba' },
          { id: 'gaming', label: 'Gaming' },
        ].map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              category === c.id
                ? 'bg-cyan-900/30 text-cyan-400 border border-cyan-800'
                : 'bg-[#3A3B3C] text-[#E4E6EB] hover:bg-[#4E4F50]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam videá...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#B0B3B8]">
          Žiadne videá v tejto kategórii.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((vid) => {
            const isEmbed = vid.video_url?.includes('youtube.com/embed') || vid.video_url?.includes('player.vimeo.com');
            return (
              <div key={vid.id} className="bg-[#242526] rounded-xl overflow-hidden shadow-sm">
                <div className="aspect-video bg-black relative">
                  {isEmbed ? (
                    <iframe
                      src={vid.video_url}
                      title={vid.title}
                      className="w-full h-full border-0"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  ) : (
                    <video src={vid.video_url} controls className="w-full h-full object-contain" />
                  )}
                </div>
                <div className="p-3 flex gap-3 items-center">
                  <div className="w-9 h-9 rounded-full bg-cyan-700 flex items-center justify-center font-bold text-white flex-shrink-0">
                    {vid.author_name?.charAt(0)?.toUpperCase() || 'V'}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[#E4E6EB] font-medium leading-tight line-clamp-2">{vid.title}</h3>
                    <p className="text-[#B0B3B8] text-xs mt-1">
                      {vid.author_name} • {vid.views_count || 0} zhliadnutí
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const SavedModule = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filterCat, setFilterCat] = useState('all');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['saved-items', user?.id],
    queryFn: () => base44.entities.SavedItem.filter({ user_id: user?.id }, '-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const removeMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedItem.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['saved-items', user?.id] }),
  });

  const filtered = items.filter((item) => filterCat === 'all' || item.category === filterCat);

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Bookmark className="text-cyan-500" /> Uložené ({items.length})
        </h2>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'all', label: 'Všetko' },
          { id: 'post', label: 'Príspevky' },
          { id: 'video', label: 'Videá' },
          { id: 'link', label: 'Odkazy' },
        ].map((c) => (
          <button
            key={c.id}
            onClick={() => setFilterCat(c.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filterCat === c.id
                ? 'bg-cyan-900/30 text-cyan-400 border border-cyan-800'
                : 'bg-[#3A3B3C] text-[#E4E6EB] hover:bg-[#4E4F50]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam uložené položky...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#B0B3B8]">
          Zatiaľ nemáte žiadne uložené príspevky. Kliknite na „⋯ → Uložiť príspevok“ pri ľubovoľnom príspevku na nástenke.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="bg-[#242526] rounded-xl overflow-hidden shadow-sm flex flex-col border border-neutral-800">
              {item.image_url && (
                <div className="h-32 bg-neutral-800 relative">
                  <img src={item.image_url} alt={item.title || 'Saved'} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-3 flex-1 flex flex-col">
                <h3 className="text-[#E4E6EB] font-medium text-sm line-clamp-3">{item.content || item.title}</h3>
                <div className="mt-auto pt-3 flex items-center justify-between text-xs text-[#B0B3B8]">
                  <span>Autor: {item.author_name || 'Anonym'}</span>
                  <button
                    onClick={() => removeMutation.mutate(item.id)}
                    className="text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <Trash2 size={13} /> Odstrániť
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const PagesModule = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Komunita');
  const [description, setDescription] = useState('');

  const { data: pages = [], isLoading } = useQuery({
    queryKey: ['social-pages'],
    queryFn: () => base44.entities.SocialPage.list('-created_date', 50),
  });

  const { data: follows = [] } = useQuery({
    queryKey: ['page-follows', user?.id],
    queryFn: () => base44.entities.SocialMembership.filter({ type: 'page', user_id: user?.id }, '-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const createPageMutation = useMutation({
    mutationFn: () =>
      base44.entities.SocialPage.create({
        name: name.trim(),
        category: category.trim() || 'Komunita',
        description: description.trim(),
        followers_count: 1,
        created_by_id: user?.id,
      }),
    onSuccess: () => {
      setName('');
      setDescription('');
      setShowCreate(false);
      queryClient.invalidateQueries({ queryKey: ['social-pages'] });
    },
  });

  const toggleFollowMutation = useMutation({
    mutationFn: async ({ page, follow }) => {
      if (follow) {
        await base44.entities.SocialMembership.delete(follow.id);
        await base44.entities.SocialPage.update(page.id, {
          followers_count: Math.max(0, (page.followers_count || 1) - 1),
        });
      } else {
        await base44.entities.SocialMembership.create({
          page_id: page.id,
          user_id: user?.id,
          type: 'page',
        });
        await base44.entities.SocialPage.update(page.id, {
          followers_count: (page.followers_count || 0) + 1,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-pages'] });
      queryClient.invalidateQueries({ queryKey: ['page-follows', user?.id] });
    },
  });

  const followByPage = new Map(follows.map((f) => [f.page_id, f]));

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Flag className="text-cyan-500" /> Stránky
        </h2>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Plus size={16} /> Vytvoriť stránku
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) createPageMutation.mutate();
          }}
          className="bg-[#242526] rounded-xl p-4 space-y-3 border border-cyan-900/50"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Názov stránky..."
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            required
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Kategória (napr. Komunita, Hudba, Technológie)..."
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Popis stránky..."
            rows={2}
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none resize-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-3 py-1.5 text-sm text-[#B0B3B8]">
              Zrušiť
            </button>
            <button
              type="submit"
              disabled={!name.trim() || createPageMutation.isPending}
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg"
            >
              Vytvoriť
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam stránky...</div>
      ) : pages.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#B0B3B8]">
          Zatiaľ žiadne stránky.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pages.map((page) => {
            const follow = followByPage.get(page.id);
            const isFollowing = Boolean(follow);
            return (
              <div key={page.id} className="bg-[#242526] rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">{page.category || 'Stránka'}</span>
                  <h3 className="text-[#E4E6EB] font-bold truncate">{page.name}</h3>
                  {page.description && <p className="text-[#B0B3B8] text-xs line-clamp-2 mt-0.5">{page.description}</p>}
                  <p className="text-[#B0B3B8] text-xs mt-1">{page.followers_count || 0} sledovateľov</p>
                </div>
                <button
                  onClick={() => toggleFollowMutation.mutate({ page, follow })}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium flex-shrink-0 transition-colors ${
                    isFollowing
                      ? 'bg-[#3A3B3C] hover:bg-[#4E4F50] text-cyan-400'
                      : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                  }`}
                >
                  {isFollowing ? 'Sledujem' : 'Sledovať'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const MarketplaceModule = () => {
  const { data: items, isLoading } = useQuery({
    queryKey: ['marketplace-items'],
    queryFn: () => base44.entities.MarketplaceItem.filter({ status: 'AVAILABLE' }, '-created_date', 20)
  });

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Store className="text-cyan-500" /> Marketplace
        </h2>
        <div className="bg-[#3A3B3C] rounded-full px-3 py-1.5 flex items-center gap-2">
          <Search size={14} className="text-[#B0B3B8]" />
          <input type="text" placeholder="Hľadať ponuky..." className="bg-transparent border-none outline-none text-sm text-[#E4E6EB] w-32" />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam ponuky...</div>
      ) : items?.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#E4E6EB]">
          <p className="text-[#B0B3B8]">Zatiaľ tu nie sú žiadne ponuky.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {items?.map(item => (
            <div key={item.id} className="bg-[#242526] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="aspect-square bg-neutral-800 relative">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                ) : (
                  <Store className="absolute inset-0 m-auto text-neutral-600" size={48} />
                )}
                <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg text-white font-bold text-sm">
                  {item.price} {item.currency || '€'}
                </div>
              </div>
              <div className="p-3">
                <h3 className="text-[#E4E6EB] font-medium line-clamp-1">{item.title}</h3>
                <p className="text-[#B0B3B8] text-xs mt-1 flex items-center gap-1">
                  <MapPin size={12} /> {item.location}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const EventsModule = () => {
  const { data: events, isLoading } = useQuery({
    queryKey: ['social-events'],
    queryFn: () => base44.entities.SocialEvent.filter({}, 'date', 20)
  });

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Calendar className="text-cyan-500" /> Udalosti
        </h2>
        <button className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors">
          Vytvoriť
        </button>
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam udalosti...</div>
      ) : events?.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#E4E6EB]">
          <p className="text-[#B0B3B8]">Zatiaľ žiadne nadchádzajúce udalosti.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events?.map(event => {
            const eventDate = new Date(event.date);
            return (
              <div key={event.id} className="bg-[#242526] rounded-xl p-4 flex gap-4 shadow-sm hover:bg-[#2A2B2C] transition-colors cursor-pointer">
                <div className="w-16 h-16 rounded-xl bg-cyan-900/30 border border-cyan-800 flex flex-col items-center justify-center flex-shrink-0">
                  <span className="text-cyan-500 text-xs font-bold uppercase">{format(eventDate, 'MMM', { locale: sk })}</span>
                  <span className="text-white text-xl font-bold">{format(eventDate, 'd')}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-[#E4E6EB] font-bold text-lg leading-tight">{event.title}</h3>
                  <p className="text-[#B0B3B8] text-sm mt-1">{format(eventDate, 'EEEE, HH:mm', { locale: sk })} • {event.location}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <button className="bg-[#3A3B3C] hover:bg-[#4E4F50] text-[#E4E6EB] text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
                      Mám záujem
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const LiveStreamModule = () => {
  const videoRef = useRef(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsStreaming(true);
    } catch (err) {
      console.error("Error accessing media devices.", err);
    }
  };

  const stopStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
  };

  return (
    <div className="bg-[#242526] rounded-xl p-6 shadow-sm flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Radio className="text-red-500" /> Naživo (WebRTC)
        </h2>
        {isStreaming && <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded animate-pulse">LIVE</span>}
      </div>
      <div className="w-full max-w-2xl bg-black rounded-lg aspect-video relative overflow-hidden mb-4 border border-neutral-700">
        <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
        {!isStreaming && (
          <div className="absolute inset-0 flex items-center justify-center text-[#B0B3B8]">
            Kamera je vypnutá
          </div>
        )}
      </div>
      <div className="flex gap-4">
        {!isStreaming ? (
          <button onClick={startStream} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">
            Spustiť vysielanie
          </button>
        ) : (
          <button onClick={stopStream} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">
            Ukončiť vysielanie
          </button>
        )}
      </div>
    </div>
  );
};

export const MessagingModule = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);
  const roomID = 'global-room';

  useEffect(() => {
    const loadMessages = async () => {
      const data = await base44.entities.DirectMessage.filter({ room_id: roomID }, 'created_date', 50);
      setMessages(data);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    loadMessages();

    const unsubscribe = base44.entities.DirectMessage.subscribe((event) => {
      if (event.type === 'create' && event.data.room_id === roomID) {
        setMessages(prev => [...prev, event.data]);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    });

    return () => unsubscribe();
  }, [roomID]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const content = newMessage;
    setNewMessage('');

    await base44.entities.DirectMessage.create({
      content,
      room_id: roomID,
      sender_name: user?.full_name || 'Anonym',
      sender_avatar: user?.avatar_url || ''
    });
  };

  return (
    <div className="bg-[#242526] rounded-xl flex flex-col shadow-sm" style={{ height: 'calc(100vh - 120px)' }}>
      <div className="p-4 border-b border-neutral-800">
        <h2 className="text-xl font-bold text-[#E4E6EB]">Správy (Realtime Chat)</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map(msg => {
          const isMe = msg.created_by_id === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} gap-2`}>
              {!isMe && (
                <div className="w-8 h-8 rounded-full bg-cyan-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {msg.sender_avatar ? <img src={msg.sender_avatar} className="w-full h-full rounded-full" alt="avatar" /> : msg.sender_name?.charAt(0) || 'U'}
                </div>
              )}
              <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isMe ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-[#3A3B3C] text-[#E4E6EB] rounded-bl-none'}`}>
                {!isMe && <div className="text-xs text-cyan-300 mb-1 font-medium">{msg.sender_name}</div>}
                <div className="text-sm break-words">{msg.content}</div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="p-4 border-t border-neutral-800 flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Napísať správu..."
          className="flex-1 bg-[#3A3B3C] border-none rounded-full px-4 py-2 text-sm text-[#E4E6EB] outline-none focus:ring-1 focus:ring-cyan-500"
        />
        <button type="submit" disabled={!newMessage.trim()} className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-full p-2 w-10 h-10 flex items-center justify-center transition-colors">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};