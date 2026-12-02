import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Users, Sparkles, ChevronLeft, Globe, Search, Home, Video, Store, Bell, MessageCircle, Menu, Image as ImageIcon, Video as VideoCamera, Bookmark, Calendar, Flag, MoreHorizontal } from 'lucide-react';
import AIPostComposer from '@/components/AIPostComposer';
import SocialMediaUpload from '@/components/SocialMediaUpload';
import ProfileSettings from '@/components/ProfileSettings';
import SocialFeed from '@/components/SocialFeed';
import { MarketplaceModule, EventsModule, FriendsModule, SavedModule, GroupsModule, VideoModule, PagesModule, LiveStreamModule, MessagingModule } from '@/components/SocialModules';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { sanitizeUserInput } from '@/utils/security';
import { extractFirstUrl, parseExternalMediaUrl } from '@/utils/mediaUrl';
import { useResolvedMediaUrl } from '@/utils/mediaStore';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const SOCIAL_URL = 'https://up-roma-connect.base44.app';

export default function SocialnasSiet() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadTab, setUploadTab] = useState('disk');
  const [profileOpen, setProfileOpen] = useState(false);
  const [view, setView] = useState('feed'); 
  const [postContent, setPostContent] = useState('');
  const [postImage, setPostImage] = useState('');
  const [postMediaType, setPostMediaType] = useState('image');
  const [isPosting, setIsPosting] = useState(false);
  const [postNotice, setPostNotice] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const resolvedPostImage = useResolvedMediaUrl(postImage);

  useEffect(() => {
    if (location.state?.prefillPost || location.state?.prefillImage) {
      if (location.state?.prefillPost) setPostContent(location.state.prefillPost);
      if (location.state?.prefillImage) {
        setPostImage(location.state.prefillImage);
        setPostMediaType(location.state?.prefillMediaType || 'image');
      }
      setView('feed');
      // Clear the state so it doesn't prefill again on refresh
      navigate('.', { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  const createPostMutation = useMutation({
    /** @param {Record<string, any>} data */
    mutationFn: (data) => base44.entities.Post.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-feed'] });
      queryClient.invalidateQueries({ queryKey: ['social-widget-posts'] });
      setPostContent('');
      setPostImage('');
      setPostMediaType('image');
      setPostNotice({ tone: 'success', text: 'Príspevok bol úspešne uverejnený.' });
      setTimeout(() => setPostNotice(null), 3500);
    },
    onError: (err) => {
      setPostNotice({
        tone: 'error',
        text: err?.message ? `Uverejnenie zlyhalo: ${err.message}` : 'Uverejnenie zlyhalo. Skúste znova.',
      });
    },
  });

  const publishPostPayload = async (overrideUrl, overrideMediaType) => {
    const rawContent = postContent;
    const content = sanitizeUserInput(rawContent);

    let resolvedMediaUrl = overrideUrl !== undefined ? overrideUrl : postImage;
    let resolvedMediaType = resolvedMediaUrl
      ? (overrideMediaType || postMediaType)
      : 'text';

    if (!resolvedMediaUrl) {
      const detectedUrl = extractFirstUrl(rawContent);
      if (detectedUrl) {
        const parsed = parseExternalMediaUrl(detectedUrl, window.location.origin);
        if (parsed.embedUrl) {
          resolvedMediaUrl = parsed.embedUrl;
          resolvedMediaType = parsed.mediaType;
        }
      }
    }

    let mood = 'neutral';
    const lower = rawContent.toLowerCase();
    if (/šťast|happy|rados|super|skvel| výborn/.test(lower)) mood = 'happy';
    else if (/smut|sad|plač|boles| ľúto/.test(lower)) mood = 'sad';
    else if (/wow|úžasn|nadšen|super|fantast/.test(lower)) mood = 'excited';
    else if (/ hnev|angry|nahnevan| neschvaľ/.test(lower)) mood = 'angry';
    else if (/pokoj|calm| relax| tich/.test(lower)) mood = 'calm';

    setIsPosting(true);
    setPostNotice(null);
    try {
      await createPostMutation.mutateAsync({
        content: content || (resolvedMediaType === 'video' ? '📺 Zdieľal video' : resolvedMediaType === 'link' ? '🔗 Zdieľal odkaz' : '📷 Zdieľal obrázok'),
        image_url: resolvedMediaUrl || '',
        author_name: user?.full_name || user?.email || 'Anonym',
        author_avatar: user?.avatar_url || '',
        likes_count: 0,
        liked_by: [],
        mood,
        media_type: resolvedMediaType,
      });
    } catch (err) {
      console.error('Post creation failed:', err);
    }
    setIsPosting(false);
  };

  const handleCreatePost = async () => {
    if (!postContent.trim() && !postImage) return;
    await publishPostPayload();
  };

  const LeftSidebarItem = ({ icon: Icon, text, onClick, active }) => (
    <div onClick={onClick} className={`flex items-center gap-3 p-2 hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors ${active ? 'bg-neutral-800' : ''}`}>
      <Icon className="text-cyan-500" size={24} />
      <span className="text-[15px] font-medium text-[#E4E6EB]">{text}</span>
    </div>
  );

  const RightSidebarContact = ({ name, active }) => (
    <div onClick={() => setView('messages')} className="flex items-center gap-3 p-2 hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors">
      <div className="relative">
        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white uppercase">
          {name.charAt(0)}
        </div>
        {active && <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#18191A] rounded-full" />}
      </div>
      <span className="text-[15px] font-medium text-[#E4E6EB]">{name}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#18191A] text-[#E4E6EB] font-sans flex flex-col">
      {/* Navbar (FB Style) */}
      <div className="h-14 px-4 flex items-center justify-between bg-[#242526] border-b border-neutral-800 sticky top-0 z-40 shadow-sm">
        {/* Left: Logo & Search */}
        <div className="flex items-center gap-2 w-1/4">
          <motion.button onClick={() => navigate(-1)} className="p-2 bg-neutral-800 hover:bg-neutral-700 rounded-full transition-colors mr-1">
            <ChevronLeft size={20} />
          </motion.button>
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 59, repeat: Infinity, ease: "linear" }}
            className="w-10 h-10 flex-shrink-0"
          >
            <img src="https://media.base44.com/images/public/6997acf9fc8089b4ff4454e4/3656a95b6_original-icon1.svg" alt="Logo" className="w-full h-full object-contain" />
          </motion.div>
          <div className="hidden lg:flex items-center bg-[#3A3B3C] rounded-full px-3 py-2 gap-2">
            <Search size={16} className="text-[#B0B3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (view !== 'feed') setView('feed');
              }}
              placeholder="Hľadať na sieti"
              className="bg-transparent border-none outline-none text-[15px] w-48 text-[#E4E6EB] placeholder-[#B0B3B8]"
            />
          </div>
        </div>

        {/* Center: Tabs */}
        <div className="hidden md:flex flex-1 justify-center gap-2 max-w-2xl h-full px-12">
          <button onClick={() => setView('feed')} className={`flex-1 flex items-center justify-center h-full border-b-[3px] transition-colors ${view === 'feed' ? 'border-cyan-500 text-cyan-500' : 'border-transparent text-[#B0B3B8] hover:bg-neutral-800 hover:rounded-lg my-1'}`}>
            <Home size={28} />
          </button>
          <button onClick={() => setView('iframe')} className={`flex-1 flex items-center justify-center h-full border-b-[3px] transition-colors ${view === 'iframe' ? 'border-cyan-500 text-cyan-500' : 'border-transparent text-[#B0B3B8] hover:bg-neutral-800 hover:rounded-lg my-1'}`}>
            <Globe size={28} />
          </button>
          <button onClick={() => setView('video')} className={`flex-1 flex items-center justify-center h-full border-b-[3px] transition-colors ${view === 'video' ? 'border-cyan-500 text-cyan-500' : 'border-transparent text-[#B0B3B8] hover:bg-neutral-800 hover:rounded-lg my-1'}`}>
            <Video size={28} />
          </button>
          <button onClick={() => setView('friends')} className={`flex-1 flex items-center justify-center h-full border-b-[3px] transition-colors ${view === 'friends' ? 'border-cyan-500 text-cyan-500' : 'border-transparent text-[#B0B3B8] hover:bg-neutral-800 hover:rounded-lg my-1'}`}>
            <Users size={28} />
          </button>
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center justify-end gap-2 w-1/4">
          <button onClick={() => setComposerOpen(true)} className="p-2.5 bg-[#3A3B3C] hover:bg-[#4E4F50] rounded-full text-[#E4E6EB] transition-colors" title="AI Príspevok">
            <Sparkles size={20} />
          </button>
          <button onClick={() => setView('pages')} className={`p-2.5 rounded-full text-[#E4E6EB] transition-colors ${view === 'pages' ? 'bg-cyan-600' : 'bg-[#3A3B3C] hover:bg-[#4E4F50]'}`}>
            <Menu size={20} />
          </button>
          <button onClick={() => setView('messages')} className={`p-2.5 rounded-full text-[#E4E6EB] transition-colors ${view === 'messages' ? 'bg-cyan-600' : 'bg-[#3A3B3C] hover:bg-[#4E4F50]'}`}>
            <MessageCircle size={20} />
          </button>
          <button onClick={() => setView('events')} className={`p-2.5 rounded-full text-[#E4E6EB] transition-colors ${view === 'events' ? 'bg-cyan-600' : 'bg-[#3A3B3C] hover:bg-[#4E4F50]'}`}>
            <Bell size={20} />
          </button>
          <button onClick={() => setProfileOpen(true)} className="ml-2">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Profile" className="w-10 h-10 rounded-full border border-neutral-700" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-cyan-700 flex items-center justify-center font-bold text-white">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Content Area */}
      {view === 'iframe' ? (
        <div className="flex-1 relative">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#18191A] z-10">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full" />
            </div>
          )}
          <iframe src={SOCIAL_URL} title="UP Roma Connect" className="w-full h-full border-0" style={{ minHeight: 'calc(100vh - 56px)' }} onLoad={() => setLoading(false)} allow="camera; microphone; fullscreen" />
        </div>
      ) : (
        <div className="flex-1 max-w-[1600px] mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-6 px-4 py-4" style={{ height: 'calc(100vh - 56px)' }}>
          
          {/* Left Sidebar */}
          <div className="hidden lg:block col-span-1 overflow-y-auto pr-2 pb-10 custom-scrollbar">
            <div onClick={() => setProfileOpen(true)} className="flex items-center gap-3 p-2 hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors mb-2">
              <div className="w-9 h-9 rounded-full bg-cyan-700 flex items-center justify-center font-bold text-white">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <span className="text-[15px] font-medium text-[#E4E6EB]">{user?.full_name || 'Váš Profil'}</span>
            </div>
            <div className="flex items-center gap-3 p-2 hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors mb-2" onClick={() => setView('feed')}>
              <Home className="text-cyan-500" size={24} />
              <span className="text-[15px] font-medium text-[#E4E6EB]">Hlavná nástenka</span>
            </div>
            <LeftSidebarItem icon={Users} text="Priatelia" onClick={() => setView('friends')} active={view === 'friends'} />
            <LeftSidebarItem icon={Bookmark} text="Uložené" onClick={() => setView('saved')} active={view === 'saved'} />
            <LeftSidebarItem icon={Users} text="Skupiny" onClick={() => setView('groups')} active={view === 'groups'} />
            <LeftSidebarItem icon={Video} text="Video Feed" onClick={() => setView('video')} active={view === 'video'} />
            <LeftSidebarItem icon={VideoCamera} text="Naživo (Stream)" onClick={() => setView('livestream')} active={view === 'livestream'} />
            <LeftSidebarItem icon={Store} text="Marketplace" onClick={() => setView('marketplace')} active={view === 'marketplace'} />
            <LeftSidebarItem icon={Calendar} text="Udalosti" onClick={() => setView('events')} active={view === 'events'} />
            <div className="h-px bg-neutral-800 my-3 mx-2" />
            <h3 className="px-2 text-[17px] font-semibold text-[#B0B3B8] mb-2">Tvoje skratky</h3>
            <LeftSidebarItem icon={Flag} text="Stránky" onClick={() => setView('pages')} active={view === 'pages'} />
          </div>

          {/* Main Feed */}
          <div className="col-span-1 lg:col-span-2 overflow-y-auto pb-20 custom-scrollbar flex flex-col items-center">
            <div className="w-full max-w-[680px] space-y-4">
              
              {view === 'feed' ? (
                <>
                  {/* Composer */}
                  <div className="bg-[#242526] rounded-xl shadow-sm p-4 w-full">
                    <div className="flex gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-cyan-700 flex items-center justify-center font-bold text-white flex-shrink-0">
                        {user?.full_name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1 bg-[#3A3B3C] rounded-full px-4 flex items-center group cursor-text transition-colors hover:bg-[#4E4F50]">
                        <input 
                          type="text" 
                          value={postContent}
                          onChange={(e) => setPostContent(e.target.value)}
                          placeholder={`Čo máte na mysli, ${user?.full_name?.split(' ')[0] || 'priateľ'}?`} 
                          className="bg-transparent border-none outline-none w-full text-[15px] text-[#E4E6EB] placeholder-[#B0B3B8] py-2.5"
                        />
                      </div>
                    </div>
                
                {postImage && (
                  <div className="relative mb-3 rounded-lg overflow-hidden border border-neutral-700 bg-black">
                    {postMediaType === 'video' ? (
                      postImage.includes('youtube') || postImage.includes('vimeo') || postImage.includes('tiktok.com/embed') ? (
                        <iframe 
                          src={postImage} 
                          className="w-full aspect-video border-0" 
                          allowFullScreen 
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        />
                      ) : resolvedPostImage ? (
                        <video src={resolvedPostImage} controls preload="metadata" playsInline className="w-full aspect-video object-contain" />
                      ) : (
                        <div className="w-full aspect-video flex items-center justify-center text-xs text-slate-400">Načítavam video...</div>
                      )
                    ) : postMediaType === 'link' ? (
                      <a href={postImage} target="_blank" rel="noopener noreferrer" className="text-cyan-400 p-4 block break-all">{postImage}</a>
                    ) : resolvedPostImage ? (
                      <img src={resolvedPostImage} alt="Preview" className="w-full max-h-60 object-contain" />
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center text-xs text-slate-400">Načítavam médium...</div>
                    )}
                    <button onClick={() => { setPostImage(''); setPostMediaType('image'); }} className="absolute top-2 right-2 w-8 h-8 bg-black/80 rounded-full flex items-center justify-center text-white hover:bg-black">✕</button>
                  </div>
                )}

                <div className="h-px bg-neutral-800 mb-3" />
                
                <div className="flex items-center justify-between gap-1">
                  <button
                    onClick={() => { setUploadTab('youtube'); setUploadOpen(true); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-neutral-800 rounded-lg transition-colors text-[#B0B3B8] font-medium"
                  >
                    <VideoCamera size={20} className="text-red-500" />
                    <span className="text-[14px]">Video URL</span>
                  </button>
                  <button
                    onClick={() => { setUploadTab('disk'); setUploadOpen(true); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-neutral-800 rounded-lg transition-colors text-[#B0B3B8] font-medium"
                  >
                    <ImageIcon size={20} className="text-green-500" />
                    <span className="text-[14px]">Fotka/Video</span>
                  </button>
                  <button
                    onClick={() => { setUploadTab('link'); setUploadOpen(true); }}
                    className="flex-1 hidden sm:flex items-center justify-center gap-2 py-2 hover:bg-neutral-800 rounded-lg transition-colors text-[#B0B3B8] font-medium"
                  >
                    <Globe size={18} className="text-cyan-400" />
                    <span className="text-[14px]">Iná sieť</span>
                  </button>
                  <button onClick={() => setComposerOpen(true)} className="flex-1 hidden md:flex items-center justify-center gap-2 py-2 hover:bg-neutral-800 rounded-lg transition-colors text-[#B0B3B8] font-medium">
                    <Sparkles size={18} className="text-yellow-500" />
                    <span className="text-[14px]">AI Text</span>
                  </button>
                </div>

                {postNotice && (
                  <p className={`mt-2 text-xs px-3 py-2 rounded-lg ${
                    postNotice.tone === 'error'
                      ? 'bg-red-950/50 text-red-300 border border-red-900/60'
                      : 'bg-emerald-950/50 text-emerald-300 border border-emerald-900/60'
                  }`}>
                    {postNotice.text}
                  </p>
                )}

                {(postContent.trim() || postImage) && (
                  <motion.button
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    onClick={handleCreatePost}
                    disabled={isPosting}
                    className="w-full mt-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isPosting ? 'Uverejňujem...' : 'Uverejniť'}
                  </motion.button>
                )}
              </div>

                  {/* Feed */}
                  <SocialFeed searchQuery={searchQuery} />
                </>
              ) : view === 'marketplace' ? <MarketplaceModule />
                : view === 'events' ? <EventsModule />
                : view === 'friends' ? <FriendsModule />
                : view === 'saved' ? <SavedModule />
                : view === 'groups' ? <GroupsModule />
                : view === 'video' ? <VideoModule />
                : view === 'pages' ? <PagesModule />
                : view === 'livestream' ? <LiveStreamModule />
                : view === 'messages' ? <MessagingModule />
                : null}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="hidden lg:block col-span-1 overflow-y-auto pl-2 pb-10 custom-scrollbar">
            <h3 className="px-2 text-[17px] font-semibold text-[#B0B3B8] mb-4">Sponzorované</h3>
            <div className="p-2 hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors mb-4 flex items-center gap-3">
              <div className="w-24 h-24 bg-neutral-700 rounded-lg overflow-hidden flex-shrink-0">
                <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=200&h=200&fit=crop" alt="Ad" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-[15px] font-medium text-[#E4E6EB] line-clamp-2">Nové kurzy programovania v Košiciach</p>
                <p className="text-[13px] text-[#B0B3B8]">edu-roma.sk</p>
              </div>
            </div>
            
            <div className="h-px bg-neutral-800 my-4 mx-2" />
            
            <div className="flex items-center justify-between px-2 mb-2">
              <h3 className="text-[17px] font-semibold text-[#B0B3B8]">Kontakty</h3>
              <div className="flex gap-2">
                <Search size={16} className="text-[#B0B3B8] cursor-pointer hover:text-white" />
                <MoreHorizontal size={16} className="text-[#B0B3B8] cursor-pointer hover:text-white" />
              </div>
            </div>
            
            <RightSidebarContact name="Mário F." active={true} />
            <RightSidebarContact name="Jana R." active={true} />
            <RightSidebarContact name="Roman H." active={false} />
            <RightSidebarContact name="Silvia B." active={true} />
            <RightSidebarContact name="Lukáš M." active={false} />
          </div>
        </div>
      )}

      {/* Modals */}
      <AIPostComposer isOpen={composerOpen} onClose={() => setComposerOpen(false)} />
      <SocialMediaUpload
        isOpen={uploadOpen}
        initialTab={uploadTab}
        onClose={() => setUploadOpen(false)}
        onImageUploaded={(file) => {
          setPostImage(file.url);
          const nextType = file.mediaType || ((file.embed || file.type?.startsWith('video')) ? 'video' : (file.type === 'link' ? 'link' : 'image'));
          setPostMediaType(nextType);
          setUploadOpen(false);
        }}
        onPublishNow={async (file) => {
          const nextType = file.mediaType || ((file.embed || file.type?.startsWith('video')) ? 'video' : (file.type === 'link' ? 'link' : 'image'));
          setUploadOpen(false);
          await publishPostPayload(file.url, nextType);
        }}
      />
      <ProfileSettings isOpen={profileOpen} onClose={() => setProfileOpen(false)} />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #3E4042;
          border-radius: 10px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background-color: #55585B;
        }
      `}</style>
    </div>
  );
}