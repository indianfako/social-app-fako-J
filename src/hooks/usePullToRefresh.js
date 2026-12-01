import { useState, useRef, useCallback } from 'react';

export function usePullToRefresh({ onRefresh, scrollRef }) {
  const [pullY, setPullY] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const touchStartY = useRef(0);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  }, [onRefresh]);

  const onTouchStart = useCallback((e) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const onTouchMove = useCallback((e) => {
    const scrollTop = scrollRef.current?.scrollTop ?? 0;
    if (scrollTop > 0 || isRefreshing) return;
    const delta = e.touches[0].clientY - touchStartY.current;
    if (delta > 0) setPullY(Math.min(delta * 0.4, 64));
  }, [isRefreshing, scrollRef]);

  const onTouchEnd = useCallback(() => {
    if (pullY > 50) handleRefresh();
    setPullY(0);
  }, [pullY, handleRefresh]);

  return { pullY, isRefreshing, onTouchStart, onTouchMove, onTouchEnd };
}