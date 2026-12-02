import { useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp, MessageCircle, Share2, MoreHorizontal, Globe, Facebook, Twitter, Mail, Link as LinkIcon, Smartphone, Download, Bookmark, AlertTriangle, Trash2, ExternalLink } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import CommentSection from '@/components/CommentSection';
import { parseExternalMediaUrl } from '@/utils/mediaUrl';
import { getLocalMediaFile, isLocalMediaRef, useResolvedMediaUrl } from '@/utils/mediaStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const moodConfig = {
  happy: { emoji: '😊', label: 'sa cíti šťastne' },
  neutral: { emoji: '', label: '' },
  sad: { emoji: '😢', label: 'sa cíti smutne' },
  excited: { emoji: '🤩', label: 'sa cíti nadšene' },
  angry: { emoji: '😠', label: 'sa cíti nahnevane' },
  calm: { emoji: '😌', label: 'sa cíti pokojne' },
};

const REACTIONS = [
  { id: 'like', emoji: '👍', label: 'Páči sa mi to' },
  { id: 'love', emoji: '❤️', label: 'Super' },
  { id: 'haha', emoji: '😂', label: 'Haha' },
  { id: 'wow', emoji: '😮', label: 'Žasnem' },
  { id: 'sad', emoji: '😢', label: 'Smutné' },
  { id: 'angry', emoji: '😡', label: 'Štve ma to' },
];

const REACTION_META = {
  like: { emoji: '👍', label: 'Páči sa mi to', activeClass: 'text-cyan-500' },
  love: { emoji: '❤️', label: 'Super', activeClass: 'text-red-500' },
  haha: { emoji: '😂', label: 'Haha', activeClass: 'text-yellow-500' },
  wow: { emoji: '😮', label: 'Žasnem', activeClass: 'text-yellow-500' },
  sad: { emoji: '😢', label: 'Smutné', activeClass: 'text-yellow-500' },
  angry: { emoji: '😡', label: 'Štve ma to', activeClass: 'text-orange-500' },
};

export default function PostCard({ post }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const reactions = post.reactions || {};
  const userReaction = user ? reactions[user.id] : undefined;
  const mood = moodConfig[post.mood] || moodConfig.neutral;

  const [showReactions, setShowReactions] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');
  const reactionTimeout = useRef(null);

  const resolvedMediaUrl = useResolvedMediaUrl(post.image_url);
  const parsedMedia = post.image_url
    ? parseExternalMediaUrl(post.image_url, typeof window !== 'undefined' ? window.location.origin : '')
    : null;

  const effectiveMediaType = post.image_url
    ? (post.media_type && post.media_type !== 'text'
        ? (parsedMedia?.mediaType === 'video'
            ? 'video'
            : parsedMedia?.mediaType === 'image'
              ? 'image'
              : post.media_type)
        : parsedMedia?.mediaType || 'image')
    : 'text';

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', post.id],
    queryFn: () => base44.entities.Comment.filter({ post_id: post.id }, 'created_date', 100),
  });

  const { data: allSaved = [] } = useQuery({
    queryKey: ['saved-items', user?.id],
    queryFn: () => base44.entities.SavedItem.list('-created_date', 100),
    enabled: Boolean(user?.id),
  });

  const savedMatches = allSaved.filter(
    (s) => !s.created_by_id || s.created_by_id === user?.id
  );
  const savedRecord = savedMatches.find((s) => s.ref_id === post.id || s.post_id === post.id);

  const toggleSaveMutation = useMutation({
    mutationFn: async () => {
      if (savedRecord) {
        await base44.entities.SavedItem.delete(savedRecord.id);
      } else {
        await base44.entities.SavedItem.create({
          ref_id: post.id,
          title: (post.content || '').slice(0, 120) || 'Uložený príspevok',
          url: post.image_url || '',
          image_url: post.image_url || '',
          author_name: post.author_name || 'Anonym',
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-items', user?.id] });
    },
  });

  const handleMouseEnter = () => {
    clearTimeout(reactionTimeout.current);
    setShowReactions(true);
  };

  const handleMouseLeave = () => {
    reactionTimeout.current = setTimeout(() => setShowReactions(false), 300);
  };

  const handleReactionClick = (e, reaction) => {
    e.stopPropagation();
    setReactionMutation.mutate(reaction.id);
    setShowReactions(false);
  };

  const deletePostMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Post.delete(post.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-feed'] });
    }
  });

  const setReactionMutation = useMutation({
    mutationFn: async (reactionType) => {
      const current = post.reactions || {};
      let newReactions;
      if (current[user.id] === reactionType) {
        const { [user.id]: _removed, ...rest } = current;
        newReactions = rest;
      } else {
        newReactions = { ...current, [user.id]: reactionType };
      }
      await base44.entities.Post.update(post.id, {
        reactions: newReactions,
        liked_by: Object.keys(newReactions),
        likes_count: Object.keys(newReactions).length,
      });
    },
    onMutate: async (reactionType) => {
      await queryClient.cancelQueries({ queryKey: ['social-feed'] });
      const previousData = queryClient.getQueryData(['social-feed']);
      queryClient.setQueryData(['social-feed'], (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map(page => ({
            ...page,
            posts: page.posts.map(p => {
              if (p.id === post.id) {
                const current = p.reactions || {};
                let newReactions;
                if (current[user.id] === reactionType) {
                  const { [user.id]: _removed, ...rest } = current;
                  newReactions = rest;
                } else {
                  newReactions = { ...current, [user.id]: reactionType };
                }
                return { ...p, reactions: newReactions, liked_by: Object.keys(newReactions), likes_count: Object.keys(newReactions).length };
              }
              return p;
            })
          }))
        };
      });
      return { previousData };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previousData) queryClient.setQueryData(['social-feed'], ctx.previousData);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['social-feed'] });
    },
  });

  const handleSharePlatform = async (platform) => {
    const shareTargetUrl =
      post.image_url && !isLocalMediaRef(post.image_url) && !post.image_url.startsWith('data:')
        ? post.image_url
        : window.location.href;
    const url = encodeURIComponent(shareTargetUrl);
    const text = encodeURIComponent(post.content?.slice(0, 100) || 'Pozri si tento príspevok na UP Roma Connect');

    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
        break;
      case 'whatsapp':
        shareUrl = `https://api.whatsapp.com/send?text=${text}%20${url}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=Zaujímavý príspevok na UP Roma Connect&body=${text}%20${url}`;
        break;
      case 'copy':
        try {
          await navigator.clipboard?.writeText(shareTargetUrl);
          setShareFeedback('Odkaz skopírovaný');
          setTimeout(() => setShareFeedback(''), 2500);
        } catch {
          // ignore
        }
        return;
      case 'native': {
        if (navigator.share) {
          try {
            if (isLocalMediaRef(post.image_url)) {
              const meta = await getLocalMediaFile(post.image_url);
              if (meta?.blob) {
                const file = new File([meta.blob], meta.name || 'media', {
                  type: meta.type || meta.blob.type || 'application/octet-stream',
                });
                if (navigator.canShare?.({ files: [file] })) {
                  await navigator.share({
                    title: 'UP Roma Connect',
                    text: post.content?.slice(0, 120) || 'Médium',
                    files: [file],
                  });
                  return;
                }
              }
            }
            await navigator.share({
              title: 'UP Roma Connect',
              text: post.content?.slice(0, 100),
              url: shareTargetUrl,
            });
            return;
          } catch {
            // fallback to clipboard
          }
        }
        try {
          await navigator.clipboard?.writeText(shareTargetUrl);
          setShareFeedback('Skopírované na zdieľanie');
          setTimeout(() => setShareFeedback(''), 2500);
        } catch {
          // ignore
        }
        return;
      }
    }
    if (shareUrl) window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  // Aggregate reaction counts
  const reactionCounts = {};
  Object.values(reactions).forEach(r => { reactionCounts[r] = (reactionCounts[r] || 0) + 1; });
  const topReactions = Object.entries(reactionCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const totalReactions = Object.keys(reactions).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#242526] rounded-xl shadow-sm w-full mb-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-cyan-700 flex items-center justify-center font-bold text-white overflow-hidden cursor-pointer">
            {post.author_avatar ? (
              <img src={post.author_avatar} alt={post.author_name} className="w-full h-full object-cover" />
            ) : (
              post.author_name?.charAt(0)?.toUpperCase()
            )}
          </div>
          <div>
            <div className="text-[15px] font-medium text-[#E4E6EB]">
              <span className="font-semibold cursor-pointer hover:underline">{post.author_name}</span>
              {mood.label && (
                <span className="text-[#B0B3B8] font-normal ml-1">
                  {mood.emoji} {mood.label}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[13px] text-[#B0B3B8]">
              <span className="hover:underline cursor-pointer">
                {new Date(post.created_date).toLocaleString('sk-SK', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
              </span>
              <span>·</span>
              <Globe size={12} className="inline-block" />
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-9 h-9 rounded-full hover:bg-neutral-800 flex items-center justify-center text-[#B0B3B8] transition-colors outline-none">
              <MoreHorizontal size={20} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-[#242526] border-neutral-700 text-[#E4E6EB]">
            <DropdownMenuItem
              onClick={() => toggleSaveMutation.mutate()}
              className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800"
            >
              <Bookmark size={18} className={savedRecord ? 'text-cyan-400 fill-current' : ''} />
              {savedRecord ? 'Odstrániť z uložených' : 'Uložiť príspevok'}
            </DropdownMenuItem>

            {(resolvedMediaUrl || post.image_url) && (
              <DropdownMenuItem
                onClick={async () => {
                  const meta = isLocalMediaRef(post.image_url)
                    ? await getLocalMediaFile(post.image_url)
                    : null;
                  const href = resolvedMediaUrl || post.image_url;
                  if (!href) return;
                  const link = document.createElement('a');
                  link.href = href;
                  link.download = meta?.name || `download-${post.id}`;
                  if (!href.startsWith('blob:') && !href.startsWith('data:')) {
                    link.target = '_blank';
                  }
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800"
              >
                <Download size={18} /> Stiahnuť médium
              </DropdownMenuItem>
            )}

            <DropdownMenuItem className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800 text-yellow-500 focus:text-yellow-500">
              <AlertTriangle size={18} /> Nahlásiť príspevok
            </DropdownMenuItem>

            {(post._localOnly || user?.id === post.created_by_id || user?.role === 'admin') && (
              <DropdownMenuItem
                onClick={() => deletePostMutation.mutate()}
                className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800 text-red-500 focus:text-red-500"
              >
                <Trash2 size={18} /> Odstrániť príspevok
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Text Content */}
      {post.content && (
        <div className="px-4 py-1 pb-3 text-[15px] text-[#E4E6EB] whitespace-pre-wrap break-words">
          {post.content}
        </div>
      )}

      {/* Media Content */}
      {post.image_url && mediaError && (
        <a
          href={resolvedMediaUrl || post.image_url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-[#3A3B3C] hover:bg-[#4E4F50] transition-colors p-4 flex items-center justify-between gap-3 text-cyan-400"
        >
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-[#B0B3B8] font-semibold">
              {parsedMedia?.provider || 'Externé médium'}
            </div>
            <div className="text-sm truncate underline">{post.image_url}</div>
          </div>
          <ExternalLink size={18} className="flex-shrink-0" />
        </a>
      )}

      {post.image_url && !mediaError && effectiveMediaType === 'video' && (
        <div className="w-full bg-black aspect-video relative">
          {parsedMedia?.isEmbed ? (
            <iframe
              src={parsedMedia.embedUrl}
              title={post.content?.slice(0, 60) || 'Video príspevok'}
              className="w-full h-full absolute inset-0 border-0"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            />
          ) : resolvedMediaUrl ? (
            <video
              src={resolvedMediaUrl}
              controls
              preload="metadata"
              playsInline
              onError={() => setMediaError(true)}
              className="w-full h-full absolute inset-0 object-contain"
            />
          ) : (
            <div className="w-full h-full absolute inset-0 flex items-center justify-center text-xs text-slate-400">
              Načítavam video...
            </div>
          )}
        </div>
      )}

      {post.image_url && !mediaError && effectiveMediaType === 'link' && (
        <a
          href={post.image_url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-[#3A3B3C] hover:bg-[#4E4F50] transition-colors p-4 flex items-center justify-between gap-3 text-cyan-400 block"
        >
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-[#B0B3B8] font-semibold">
              {parsedMedia?.provider || 'Odkaz'}
            </div>
            <div className="text-sm break-all hover:underline">{post.image_url}</div>
          </div>
          <ExternalLink size={18} className="flex-shrink-0" />
        </a>
      )}

      {post.image_url && !mediaError && effectiveMediaType === 'image' && (
        <div className="w-full bg-black cursor-pointer">
          {resolvedMediaUrl ? (
            <img
              src={resolvedMediaUrl}
              alt="Príspevok"
              loading="lazy"
              onError={() => setMediaError(true)}
              className="w-full max-h-[600px] object-contain"
            />
          ) : (
            <div className="w-full h-40 flex items-center justify-center text-xs text-slate-400">
              Načítavam obrázok...
            </div>
          )}
        </div>
      )}

      {shareFeedback && (
        <div className="px-4 pt-1 text-xs text-emerald-400">{shareFeedback}</div>
      )}

      {/* Reactions and stats count */}
      <div className="px-4 py-2 flex items-center justify-between text-[#B0B3B8] text-[15px]">
        <div className="flex items-center gap-1.5 cursor-pointer hover:underline">
          {topReactions.length > 0 ? (
            <>
              <div className="flex -space-x-1">
                {topReactions.map(([type]) => (
                  <span key={type} className="w-5 h-5 rounded-full bg-[#3A3B3C] border border-[#242526] flex items-center justify-center text-xs">
                    {REACTION_META[type]?.emoji}
                  </span>
                ))}
              </div>
              <span>{totalReactions}</span>
            </>
          ) : (
            <>
              <div className="w-5 h-5 rounded-full bg-cyan-600 flex items-center justify-center p-1">
                <ThumbsUp size={12} className="text-white fill-white" />
              </div>
              <span>0</span>
            </>
          )}
        </div>
        <div className="flex gap-3">
          <span className="cursor-pointer hover:underline" onClick={() => setShowComments(s => !s)}>
            {comments.length} komentárov
          </span>
          <span>0 zdieľaní</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 pb-1">
        <div className="border-t border-[#3E4042] flex items-center justify-between py-1 relative">

          <AnimatePresence>
            {showReactions && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-12 left-0 bg-[#242526] border border-neutral-700 shadow-xl rounded-full px-3 py-2 flex items-center gap-2 z-50"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                {REACTIONS.map((reaction) => (
                  <button
                    key={reaction.id}
                    onClick={(e) => handleReactionClick(e, reaction)}
                    className={`hover:scale-125 transition-transform origin-bottom text-2xl ${userReaction === reaction.id ? 'scale-110 ring-2 ring-cyan-500 rounded-full' : ''}`}
                    title={reaction.label}
                  >
                    {reaction.emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setReactionMutation.mutate('like')}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg transition-colors font-medium text-[15px] ${
              userReaction ? `${REACTION_META[userReaction]?.activeClass || 'text-cyan-500'} hover:bg-neutral-800` : 'text-[#B0B3B8] hover:bg-neutral-800'
            }`}
          >
            {userReaction ? (
              <span className="text-xl leading-none">{REACTION_META[userReaction]?.emoji}</span>
            ) : (
              <ThumbsUp size={20} />
            )}
            <span>{userReaction ? REACTION_META[userReaction]?.label : 'Páči sa mi to'}</span>
          </button>

          <button
            onClick={() => setShowComments(s => !s)}
            className={`flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg transition-colors font-medium text-[15px] ${showComments ? 'text-cyan-500 bg-neutral-800' : 'text-[#B0B3B8] hover:bg-neutral-800'}`}
          >
            <MessageCircle size={20} />
            <span>Komentovať</span>
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex-1 flex items-center justify-center gap-2 py-1.5 rounded-lg transition-colors font-medium text-[15px] text-[#B0B3B8] hover:bg-neutral-800 outline-none">
                <Share2 size={20} />
                <span>Zdieľať</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-[#242526] border-neutral-700 text-[#E4E6EB]">
              <DropdownMenuItem onClick={() => handleSharePlatform('native')} className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800">
                <Smartphone size={18} /> Zdieľať cez zariadenie
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSharePlatform('facebook')} className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800">
                <Facebook size={18} className="text-blue-500" /> Facebook
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSharePlatform('twitter')} className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800">
                <Twitter size={18} className="text-sky-400" /> X (Twitter)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSharePlatform('whatsapp')} className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800">
                <MessageCircle size={18} className="text-green-500" /> WhatsApp
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSharePlatform('email')} className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800">
                <Mail size={18} className="text-gray-400" /> E-mail
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSharePlatform('copy')} className="gap-3 cursor-pointer hover:bg-neutral-800 focus:bg-neutral-800">
                <LinkIcon size={18} className="text-neutral-400" /> Kopírovať odkaz
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Comments */}
      <AnimatePresence>
        {showComments && <CommentSection post={post} />}
      </AnimatePresence>
    </motion.div>
  );
}