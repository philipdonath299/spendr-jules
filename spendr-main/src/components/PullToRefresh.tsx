'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export default function PullToRefresh() {
  const [startY, setStartY] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const handleTouchStart = useCallback((e: TouchEvent) => {
    // Only track pull if we are at the top of the page
    if (window.scrollY === 0) {
      setStartY(e.touches[0].pageY);
    }
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (startY === 0 || refreshing) return;

    const currentY = e.touches[0].pageY;
    const distance = currentY - startY;

    if (distance > 0) {
      // Pulling down
      // Add some resistance
      const pull = Math.min(distance * 0.4, 80);
      setPullDistance(pull);
      
      // Prevent default browser behavior if we are pulling
      if (pull > 10 && e.cancelable) {
        // e.preventDefault(); // Removed because it might block scrolling, but we use it sparingly
      }
    }
  }, [startY, refreshing]);

  const handleTouchEnd = useCallback(() => {
    if (pullDistance > 60) {
      setRefreshing(true);
      // Give it a small delay for the animation
      setTimeout(() => {
        // Reload the data
        window.location.reload();
      }, 300);
    }
    
    setStartY(0);
    setPullDistance(0);
  }, [pullDistance]);

  useEffect(() => {
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  if (pullDistance === 0 && !refreshing) return null;

  return (
    <div 
      className="fixed top-0 left-0 right-0 z-[1000] flex justify-center items-center overflow-hidden transition-all pointer-events-none"
      style={{ height: refreshing ? '60px' : `${pullDistance}px`, opacity: pullDistance / 60 }}
    >
      <div className="bg-[#1C1C1E]/80 backdrop-blur-md border border-[#38383A] rounded-full p-2 mt-2 shadow-lg">
        <svg 
          className={`w-5 h-5 text-[#0A84FF] ${refreshing ? 'animate-spin' : ''}`} 
          style={{ transform: !refreshing ? `rotate(${pullDistance * 5}deg)` : '' }}
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </div>
    </div>
  );
}
