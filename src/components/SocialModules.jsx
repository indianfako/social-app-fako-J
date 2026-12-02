import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users, Bookmark, Video, Store, Calendar, Flag, MapPin, Search,
  Send, Radio, Plus, Check, X, Trash2, UserPlus, LogOut, Upload, Share2
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { parseExternalMediaUrl } from '@/utils/mediaUrl';
import { useResolvedMediaUrl } from '@/utils/mediaStore';
import { format } from 'date-fns';
import { sk } from 'date-fns/locale';

function normalizeVideoEmbed(url) {
  const parsed = parseExternalMediaUrl(url, typeof window !== 'undefined' ? window.location.origin : '');
  return parsed.embedUrl || String(url || '').trim();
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
  const getFromUserId = (r) => r.created_by_id || r.from_user_id;
  const getFromEmail = (r) => r.created_by || r.from_email || '';
  const incoming = requests.filter(
    (r) => r.status === 'pending' && (r.to_email?.toLowerCase() === myEmail || getFromUserId(r) !== user?.id)
  );
  const outgoing = requests.filter(
    (r) => r.status === 'pending' && getFromUserId(r) === user?.id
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
                      <h4 className="text-[#E4E6EB] font-bold truncate">{req.from_name || getFromEmail(req)}</h4>
                      <p className="text-[#B0B3B8] text-xs truncate">{getFromEmail(req)}</p>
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
                  const isOutgoing = getFromUserId(f) === user?.id;
                  const displayName = isOutgoing ? f.to_email : (f.from_name || getFromEmail(f));
                  const displayEmail = isOutgoing ? f.to_email : getFromEmail(f);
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

  const { data: rawMemberships = [] } = useQuery({
    queryKey: ['group-memberships', user?.id],
    queryFn: () => base44.entities.SocialMembership.filter({ target_type: 'group' }, '-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const memberships = rawMemberships.filter((m) => !m.created_by_id || m.created_by_id === user?.id);
  const groupMemberCounts = rawMemberships.reduce((acc, m) => {
    const gid = m.target_id || m.group_id;
    if (gid) acc[gid] = (acc[gid] || 0) + 1;
    return acc;
  }, {});

  const createGroupMutation = useMutation({
    mutationFn: async () => {
      const created = await base44.entities.Group.create({
        name: name.trim(),
        description: description.trim(),
        category: 'Komunita',
      });
      await base44.entities.SocialMembership.create({
        target_id: created.id,
        target_type: 'group',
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
      } else {
        await base44.entities.SocialMembership.create({
          target_id: group.id,
          target_type: 'group',
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['group-memberships', user?.id] });
    },
  });

  const membershipByGroup = new Map(memberships.map((m) => [m.target_id || m.group_id, m]));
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
            const memberCount = Math.max(group.members_count || 0, groupMemberCounts[group.id] || 0);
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
                  <p className="text-[#B0B3B8] text-xs mt-1">{memberCount} členov</p>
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

function VideoFeedCard({ vid, onShareToFeed, isSharing }) {
  const resolvedUrl = useResolvedMediaUrl(vid.video_url);
  const parsedVid = parseExternalMediaUrl(
    vid.video_url,
    typeof window !== 'undefined' ? window.location.origin : ''
  );
  const isEmbed =
    parsedVid.isEmbed ||
    vid.video_url?.includes('youtube.com/embed') ||
    vid.video_url?.includes('youtube-nocookie.com/embed') ||
    vid.video_url?.includes('player.vimeo.com') ||
    vid.video_url?.includes('tiktok.com/embed');
  const playbackUrl = parsedVid.isEmbed ? parsedVid.embedUrl : resolvedUrl;

  return (
    <div className="bg-[#242526] rounded-xl overflow-hidden shadow-sm">
      <div className="aspect-video bg-black relative">
        {isEmbed ? (
          <iframe
            src={playbackUrl}
            title={vid.title}
            className="w-full h-full border-0"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : playbackUrl ? (
          <video src={playbackUrl} controls preload="metadata" playsInline className="w-full h-full object-contain" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">Načítavam video...</div>
        )}
      </div>
      <div className="p-3 flex gap-3 items-center justify-between">
        <div className="flex gap-3 items-center min-w-0">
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
        {onShareToFeed && (
          <button
            type="button"
            disabled={isSharing}
            onClick={() => onShareToFeed(vid)}
            title="Zdieľať na hlavnú nástenku"
            className="px-2.5 py-1.5 rounded-lg bg-[#3A3B3C] hover:bg-cyan-700 text-xs text-[#E4E6EB] flex items-center gap-1 shrink-0 transition-colors disabled:opacity-50"
          >
            <Share2 size={13} />
            <span className="hidden sm:inline">Zdieľať</span>
          </button>
        )}
      </div>
    </div>
  );
}

export const VideoModule = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoCat, setVideoCat] = useState('music');
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [shareNotice, setShareNotice] = useState('');
  const videoFileRef = useRef(null);

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['video-posts'],
    queryFn: () => base44.entities.VideoPost.list('-created_date', 50),
  });

  const handleLocalVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingFile(true);
    setUploadProgress(10);
    setUploadError('');
    try {
      await new Promise((r) => setTimeout(r, 0));
      const { file_url } = await base44.integrations.Core.UploadFile({
        file,
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (file_url) {
        setVideoUrl(file_url);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, ''));
        }
      }
    } catch (err) {
      console.error('Video upload failed:', err);
      setUploadError('Nepodarilo sa nahrať video zo zariadenia.');
    }
    setIsUploadingFile(false);
    setUploadProgress(0);
  };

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
      setUploadError('');
      setShowUpload(false);
      queryClient.invalidateQueries({ queryKey: ['video-posts'] });
    },
    onError: () => {
      setUploadError('Nepodarilo sa uložiť video.');
    },
  });

  const shareToWallMutation = useMutation({
    mutationFn: (vid) =>
      base44.entities.Post.create({
        content: `📺 ${vid.title}`,
        image_url: vid.video_url,
        author_name: user?.full_name || user?.email || 'Používateľ',
        author_avatar: user?.avatar_url || '',
        likes_count: 0,
        liked_by: [],
        mood: 'excited',
        media_type: 'video',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-feed'] });
      queryClient.invalidateQueries({ queryKey: ['social-widget-posts'] });
      setShareNotice('Video bolo zverejnené na hlavnej nástenke.');
      setTimeout(() => setShareNotice(''), 3000);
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

      {shareNotice && (
        <div className="bg-emerald-950/50 border border-emerald-900/60 text-emerald-300 text-xs px-3 py-2 rounded-xl">
          {shareNotice}
        </div>
      )}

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
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="URL videa (YouTube, Shorts, Vimeo, TikTok, MP4)..."
              className="flex-1 bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
              required
            />
            <input
              ref={videoFileRef}
              type="file"
              accept="video/*"
              onChange={handleLocalVideoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => videoFileRef.current?.click()}
              disabled={isUploadingFile}
              className="bg-[#3A3B3C] hover:bg-[#4E4F50] text-cyan-400 text-xs font-medium px-3 py-2 rounded-lg flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              <Upload size={14} />
              {isUploadingFile ? `Spracovávam (${uploadProgress}%)...` : 'Vybrať zo zariadenia'}
            </button>
          </div>
          {isUploadingFile && (
            <div className="h-1.5 w-full bg-[#3A3B3C] rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500 transition-all duration-150" style={{ width: `${Math.max(15, uploadProgress)}%` }} />
            </div>
          )}
          {uploadError && (
            <p className="text-xs text-red-400">{uploadError}</p>
          )}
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
                disabled={createVideoMutation.isPending || isUploadingFile}
                className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg disabled:opacity-50"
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
          {filtered.map((vid) => (
            <VideoFeedCard
              key={vid.id}
              vid={vid}
              onShareToFeed={(item) => shareToWallMutation.mutate(item)}
              isSharing={shareToWallMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const SavedModule = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filterCat, setFilterCat] = useState('all');

  const { data: rawItems = [], isLoading } = useQuery({
    queryKey: ['saved-items', user?.id],
    queryFn: () => base44.entities.SavedItem.list('-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const items = rawItems.filter((item) => !item.created_by_id || item.created_by_id === user?.id);

  const removeMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedItem.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['saved-items', user?.id] }),
  });

  const inferCategory = (item) => {
    if (item.category) return item.category;
    const u = String(item.url || item.image_url || '').toLowerCase();
    if (u.includes('youtube') || u.includes('vimeo') || u.endsWith('.mp4')) return 'video';
    if (u.startsWith('http') && !item.image_url) return 'link';
    return 'post';
  };

  const filtered = items.filter((item) => filterCat === 'all' || inferCategory(item) === filterCat);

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

  const { data: rawFollows = [] } = useQuery({
    queryKey: ['page-follows', user?.id],
    queryFn: () => base44.entities.SocialMembership.filter({ target_type: 'page' }, '-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const follows = rawFollows.filter((f) => !f.created_by_id || f.created_by_id === user?.id);
  const pageFollowerCounts = rawFollows.reduce((acc, f) => {
    const pid = f.target_id || f.page_id;
    if (pid) acc[pid] = (acc[pid] || 0) + 1;
    return acc;
  }, {});

  const createPageMutation = useMutation({
    mutationFn: () =>
      base44.entities.SocialPage.create({
        name: name.trim(),
        category: category.trim() || 'Komunita',
        description: description.trim(),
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
      } else {
        await base44.entities.SocialMembership.create({
          target_id: page.id,
          target_type: 'page',
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-pages'] });
      queryClient.invalidateQueries({ queryKey: ['page-follows', user?.id] });
    },
  });

  const followByPage = new Map(follows.map((f) => [f.target_id || f.page_id, f]));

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
            const followerCount = Math.max(page.followers_count || 0, pageFollowerCounts[page.id] || 0);
            return (
              <div key={page.id} className="bg-[#242526] rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">{page.category || 'Stránka'}</span>
                  <h3 className="text-[#E4E6EB] font-bold truncate">{page.name}</h3>
                  {page.description && <p className="text-[#B0B3B8] text-xs line-clamp-2 mt-0.5">{page.description}</p>}
                  <p className="text-[#B0B3B8] text-xs mt-1">{followerCount} sledovateľov</p>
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
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['marketplace-items'],
    queryFn: () => base44.entities.MarketplaceItem.filter({ status: 'AVAILABLE' }, '-created_date', 30)
  });

  const createItemMutation = useMutation({
    mutationFn: () =>
      base44.entities.MarketplaceItem.create({
        title: title.trim(),
        price: Number(price) || 0,
        currency: '€',
        location: location.trim() || 'Slovensko',
        status: 'AVAILABLE',
      }),
    onSuccess: () => {
      setTitle('');
      setPrice('');
      setLocation('');
      setShowCreate(false);
      queryClient.invalidateQueries({ queryKey: ['marketplace-items'] });
    },
  });

  const q = search.trim().toLowerCase();
  const filteredItems = items.filter((item) =>
    !q || item.title?.toLowerCase().includes(q) || item.location?.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Store className="text-cyan-500" /> Marketplace
        </h2>
        <div className="flex items-center gap-2">
          <div className="bg-[#3A3B3C] rounded-full px-3 py-1.5 flex items-center gap-2">
            <Search size={14} className="text-[#B0B3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Hľadať ponuky..."
              className="bg-transparent border-none outline-none text-sm text-[#E4E6EB] w-32"
            />
          </div>
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-3 py-1.5 rounded-lg flex items-center gap-1"
          >
            <Plus size={15} /> Pridať ponuku
          </button>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) createItemMutation.mutate();
          }}
          className="bg-[#242526] rounded-xl p-4 space-y-3 border border-cyan-900/50"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Názov položky..."
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Cena (€)..."
              className="bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
              required
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Lokalita (napr. Košice)..."
              className="bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-3 py-1.5 text-sm text-[#B0B3B8]">
              Zrušiť
            </button>
            <button
              type="submit"
              disabled={!title.trim() || createItemMutation.isPending}
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg"
            >
              Zverejniť
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam ponuky...</div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#E4E6EB]">
          <p className="text-[#B0B3B8]">Zatiaľ tu nie sú žiadne ponuky.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filteredItems.map(item => (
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
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['social-events'],
    queryFn: () => base44.entities.SocialEvent.filter({}, 'date', 30)
  });

  const { data: rawInterested = [] } = useQuery({
    queryKey: ['event-interests', user?.id],
    queryFn: () => base44.entities.SocialMembership.filter({ target_type: 'event' }, '-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const interestedMap = new Map(
    rawInterested
      .filter((m) => !m.created_by_id || m.created_by_id === user?.id)
      .map((m) => [m.target_id, m])
  );

  const createEventMutation = useMutation({
    mutationFn: () =>
      base44.entities.SocialEvent.create({
        title: title.trim(),
        date: date ? new Date(date).toISOString() : new Date().toISOString(),
        location: location.trim() || 'Online / Slovensko',
      }),
    onSuccess: () => {
      setTitle('');
      setDate('');
      setLocation('');
      setShowCreate(false);
      queryClient.invalidateQueries({ queryKey: ['social-events'] });
    },
  });

  const toggleInterestMutation = useMutation({
    mutationFn: async ({ eventId, record }) => {
      if (record) {
        await base44.entities.SocialMembership.delete(record.id);
      } else {
        await base44.entities.SocialMembership.create({
          target_id: eventId,
          target_type: 'event',
        });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['event-interests', user?.id] }),
  });

  return (
    <div className="space-y-4">
      <div className="bg-[#242526] rounded-xl p-4 flex items-center justify-between shadow-sm">
        <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
          <Calendar className="text-cyan-500" /> Udalosti
        </h2>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1"
        >
          <Plus size={16} /> Vytvoriť
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) createEventMutation.mutate();
          }}
          className="bg-[#242526] rounded-xl p-4 space-y-3 border border-cyan-900/50"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Názov udalosti..."
            className="w-full bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Miesto konania..."
              className="bg-[#3A3B3C] rounded-lg px-3 py-2 text-sm text-[#E4E6EB] outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-3 py-1.5 text-sm text-[#B0B3B8]">
              Zrušiť
            </button>
            <button
              type="submit"
              disabled={!title.trim() || createEventMutation.isPending}
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium px-4 py-1.5 rounded-lg"
            >
              Uložiť udalosť
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center p-8 text-[#B0B3B8]">Načítavam udalosti...</div>
      ) : events.length === 0 ? (
        <div className="bg-[#242526] rounded-xl p-8 text-center text-[#E4E6EB]">
          <p className="text-[#B0B3B8]">Zatiaľ žiadne nadchádzajúce udalosti.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map(event => {
            const eventDate = event.date ? new Date(event.date) : new Date();
            const safeDate = Number.isNaN(eventDate.getTime()) ? new Date() : eventDate;
            const interestRecord = interestedMap.get(event.id);
            const isInterested = Boolean(interestRecord);
            return (
              <div key={event.id} className="bg-[#242526] rounded-xl p-4 flex gap-4 shadow-sm hover:bg-[#2A2B2C] transition-colors">
                <div className="w-16 h-16 rounded-xl bg-cyan-900/30 border border-cyan-800 flex flex-col items-center justify-center flex-shrink-0">
                  <span className="text-cyan-500 text-xs font-bold uppercase">{format(safeDate, 'MMM', { locale: sk })}</span>
                  <span className="text-white text-xl font-bold">{format(safeDate, 'd')}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-[#E4E6EB] font-bold text-lg leading-tight">{event.title}</h3>
                  <p className="text-[#B0B3B8] text-sm mt-1">{format(safeDate, 'EEEE, HH:mm', { locale: sk })} • {event.location}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <button
                      onClick={() => toggleInterestMutation.mutate({ eventId: event.id, record: interestRecord })}
                      className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                        isInterested
                          ? 'bg-cyan-600 text-white'
                          : 'bg-[#3A3B3C] hover:bg-[#4E4F50] text-[#E4E6EB]'
                      }`}
                    >
                      {isInterested ? <><Check size={13} /> Mám záujem</> : 'Mám záujem'}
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