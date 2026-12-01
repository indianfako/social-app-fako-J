import { useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useInfiniteQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PostCard from '@/components/PostCard';

const PAGE_SIZE = 10;

export default function SocialFeed({ searchQuery = '' }) {
  const sentinelRef = useRef(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ['social-feed'],
    queryFn: async ({ pageParam = 0 }) => {
      const posts = await base44.entities.Post.list('-created_date', PAGE_SIZE + 1, pageParam);
      const hasMore = posts.length > PAGE_SIZE;
      const trimmed = posts.slice(0, PAGE_SIZE);
      return { posts: trimmed, nextCursor: hasMore ? pageParam + PAGE_SIZE : undefined };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  const handleIntersect = useCallback((entries) => {
    if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(handleIntersect, { threshold: 0.1 });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [handleIntersect]);

  const rawPosts = data?.pages?.flatMap(p => p.posts) || [];
  const q = searchQuery.trim().toLowerCase();
  const allPosts = q
    ? rawPosts.filter((p) =>
        p.content?.toLowerCase().includes(q) ||
        p.author_name?.toLowerCase().includes(q)
      )
    : rawPosts;

  if (status === 'pending') {
    return (
      <div className="space-y-4 w-full">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-[#242526] rounded-xl p-4 animate-pulse w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#3A3B3C]" />
              <div className="space-y-2">
                <div className="h-3 w-32 bg-[#3A3B3C] rounded" />
                <div className="h-2 w-20 bg-[#3A3B3C] rounded" />
              </div>
            </div>
            <div className="h-3 w-full bg-[#3A3B3C] rounded mb-2" />
            <div className="h-3 w-4/5 bg-[#3A3B3C] rounded mb-4" />
            <div className="h-48 w-full bg-[#3A3B3C] rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="text-center py-12">
        <p className="text-red-400 text-sm">Chyba pri načítaní feedu.</p>
      </div>
    );
  }

  if (allPosts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 text-sm">
          {q ? 'Žiadne príspevky nezodpovedajú hľadaniu.' : 'Zatiaľ žiadne príspevky. Buď prvý!'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {allPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-10 flex items-center justify-center">
        {isFetchingNextPage && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full"
          />
        )}
      </div>
      {!hasNextPage && allPosts.length > 0 && (
        <p className="text-center text-[10px] text-slate-600 uppercase tracking-widest py-2">
          Koniec feedu
        </p>
      )}
    </div>
  );
}