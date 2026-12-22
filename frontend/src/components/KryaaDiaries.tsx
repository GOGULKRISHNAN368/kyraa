import React, { useState, useRef } from 'react';
import { resolveImage } from '../utils/resolveImage';
import { interleaveProductsByCategory, useHomepageCatalog } from '../services/homepageCatalog';
import { API_BASE_URL } from '../services/apiConfig';
import './KryaaDiaries.css';

export interface LookbookPost {
  id: string;
  name: string;
  initials: string;
  followers: string;
  plusCount: number;
  likes: number;
  category: string;
  subtitle: string;
  description: string;
  commentsCount: number;
  timestamp: string;
  verified: boolean;
}

interface LookbookPostMedia extends LookbookPost {
  mainImage: string;
  mainImageAlt: string;
  thumbnails: string[];
  thumbnailAlts: string[];
}

export const KryaaDiaries: React.FC = () => {
  const { products, categories } = useHomepageCatalog();
  type DiaryApi = { _id: string; slots: Array<{position:number; image:string; alt:string}>; authorName?: string; authorInitials?: string; verified?: boolean; followers?: number; likes?: number; captionTitle?: string; caption?: string; commentsCount?: number; timeAgo?: string; extraCount?: number };
  const [diaries, setDiaries] = useState<DiaryApi[]>([]);
  React.useEffect(() => { let active = true; void fetch(`${API_BASE_URL}/diaries`, { cache: 'no-store' }).then((response) => response.json()).then((json) => { if (active && Array.isArray(json.data)) setDiaries(json.data.filter((diary: DiaryApi) => Array.isArray(diary.slots) && diary.slots.length === 4)); }).catch(() => undefined); return () => { active = false; }; }, []);
  const imageProducts = interleaveProductsByCategory(products, categories, 4);
  const fallbackPosts: LookbookPostMedia[] = imageProducts.length >= 4 ? [{
    id: 'catalog-fallback', name: 'Kyraa Style', initials: 'KS', followers: '', plusCount: 0, likes: 0, category: '', subtitle: '', description: '', commentsCount: 0, timestamp: '', verified: false,
    mainImage: imageProducts[0]?.images[0] || '', mainImageAlt: imageProducts[0]?.name || 'Kyraa Style', thumbnails: imageProducts.slice(1, 4).map(product => product.images[0]), thumbnailAlts: imageProducts.slice(1, 4).map(product => product.name)
  }] : [];
  const posts: LookbookPostMedia[] = diaries.length ? diaries.map((diary) => {
    const slots = [...diary.slots].sort((a, b) => a.position - b.position);
    const titleParts = (diary.captionTitle || '').split('|').map(value => value.trim());
    const name = diary.authorName || 'Kyraa Style';
    return { id: diary._id, name, initials: diary.authorInitials || 'KS', followers: diary.followers ? `${diary.followers.toLocaleString('en-US')} followers` : '', plusCount: diary.extraCount || 0, likes: diary.likes || 0, category: titleParts[0] || '', subtitle: titleParts[1] || '', description: diary.caption || '', commentsCount: diary.commentsCount || 0, timestamp: diary.timeAgo || '', verified: diary.verified !== false, mainImage: slots[0].image, mainImageAlt: slots[0].alt || name, thumbnails: slots.slice(1).map(slot => slot.image), thumbnailAlts: slots.slice(1).map(slot => slot.alt || name) };
  }) : fallbackPosts;
  // Active index 2 corresponds to Meenakshi Sundaram as shown in user's screenshot!
  const [activeIndex, setActiveIndex] = useState(2);
  const [selectedImages, setSelectedImages] = useState<Record<string, string>>({});
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    posts.forEach((p) => {
      counts[p.id] = p.likes;
    });
    return counts;
  });
  const [savedPosts, setSavedPosts] = useState<Record<string, boolean>>({});
  const [followingState, setFollowingState] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  // Hooks must run in the same order while the catalog is loading and after it arrives.
  const touchStartXRef = useRef<number | null>(null);
  if (!posts.length || posts.some((post) => !post.mainImage || post.thumbnails.length !== 3)) return null;

  const showToast = (msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2000);
  };

  const safeActiveIndex = posts.length ? activeIndex % posts.length : 0;
  const handleNext = () => { if (posts.length) setActiveIndex((prev) => (prev + 1) % posts.length); };

  const handlePrev = () => {
    if (posts.length) setActiveIndex((prev) => (prev - 1 + posts.length) % posts.length);
  };

  const handleToggleLike = (postId: string) => {
    const isCurrentlyLiked = !!likedPosts[postId];
    setLikedPosts((prev) => ({ ...prev, [postId]: !isCurrentlyLiked }));
    setLikeCounts((prev) => ({
      ...prev,
      [postId]: prev[postId] + (isCurrentlyLiked ? -1 : 1)
    }));
    if (!isCurrentlyLiked) {
      showToast('Liked post');
    }
  };

  const handleToggleSave = (postId: string) => {
    const isCurrentlySaved = !!savedPosts[postId];
    setSavedPosts((prev) => ({ ...prev, [postId]: !isCurrentlySaved }));
    showToast(isCurrentlySaved ? 'Removed from saved looks' : 'Saved to your Kryaa wishlist');
  };

  const handleToggleFollow = (post: LookbookPostMedia) => {
    const isFollowing = !!followingState[post.id];
    setFollowingState((prev) => ({ ...prev, [post.id]: !isFollowing }));
    showToast(isFollowing ? `Unfollowed ${post.name}` : `Following ${post.name}`);
  };

  const handleShare = (post: LookbookPost) => {
    navigator.clipboard?.writeText(window.location.href);
    showToast(`Copied look link for ${post.name}`);
  };

  const handleSelectThumbnail = (postId: string, imageSrc: string) => {
    setSelectedImages((prev) => ({ ...prev, [postId]: imageSrc }));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (diff > 50) handleNext();
    else if (diff < -50) handlePrev();
    touchStartXRef.current = null;
  };

  return (
    <div className="w-full py-8 lg:py-12 bg-white relative select-none isolate">
      {/* ================= TITLE & SUBTITLE ================= */}
      <div className="text-center mb-8 sm:mb-12">
        <h2 className="font-serif text-3xl sm:text-4xl text-[#1a1a1a] tracking-tight font-normal">
          Kryaa Diaries
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 font-light mt-1.5 tracking-wide">
          Real looks. Real women. Shop them.
        </p>
      </div>

      {/* ================= DESKTOP 3D FAN / COVERFLOW CAROUSEL ================= */}
      <div className="hidden md:block relative w-full h-[580px] lg:h-[630px] overflow-hidden">
        {/* 5 Cards Positioned Dynamically */}
        <div className="relative w-full h-full max-w-[1400px] mx-auto">
          {posts.map((post, index) => {
            // Calculate relative offset from activeIndex: -2, -1, 0, 1, 2
            let offset = index - safeActiveIndex;
            while (offset > posts.length / 2) offset -= posts.length;
            while (offset < -posts.length / 2) offset += posts.length;
            if (Math.abs(offset) > 2) return null;

            const isCenter = offset === 0;

            // Compute positions
            let leftPercent = 50;
            let scale = 1.0;
            let zIndex = 5;
            let opacity = 1.0;

            if (offset === 0) {
              leftPercent = 50;
              scale = 1.0;
              zIndex = 5;
              opacity = 1.0;
            } else if (offset === -1) {
              leftPercent = 28;
              scale = 0.77;
              zIndex = 3;
              opacity = 0.92;
            } else if (offset === 1) {
              leftPercent = 72;
              scale = 0.77;
              zIndex = 3;
              opacity = 0.92;
            } else if (offset === -2) {
              leftPercent = 10;
              scale = 0.55;
              zIndex = 1;
              opacity = 0.78;
            } else if (offset === 2) {
              leftPercent = 90;
              scale = 0.55;
              zIndex = 1;
              opacity = 0.78;
            }

            const currentMain = selectedImages[post.id] || post.mainImage;
            const isLiked = !!likedPosts[post.id];
            const isSaved = !!savedPosts[post.id];
            const isFollowing = !!followingState[post.id];
            const count = likeCounts[post.id] ?? post.likes;

            return (
              <article
                key={post.id}
                onClick={() => {
                  if (!isCenter) setActiveIndex(index);
                }}
                style={{
                  left: `${leftPercent}%`,
                  top: '50%',
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  zIndex,
                  opacity,
                  transition: 'left 500ms cubic-bezier(0.22, 0.61, 0.36, 1), transform 500ms cubic-bezier(0.22, 0.61, 0.36, 1), opacity 500ms ease'
                }}
                className={`absolute w-[360px] lg:w-[380px] bg-white rounded-2xl border border-gray-200/90 overflow-hidden flex flex-col cursor-pointer transition-shadow duration-300 ${
                  isCenter
                    ? 'shadow-2xl ring-1 ring-black/5 cursor-default'
                    : 'shadow-lg hover:border-gray-400/80 hover:opacity-100'
                }`}
              >
                {/* 1. Header */}
                <header className="px-3.5 py-3 flex items-center justify-between border-b border-gray-100 bg-white">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Instagram Story Gradient Ring Avatar */}
                    <div className="w-9 h-9 p-[2px] rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] shrink-0 flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-[#f4ebd9] flex items-center justify-center text-[#5c4a3b] text-xs font-bold font-sans">
                        {post.initials}
                      </div>
                    </div>

                    <div className="min-w-0 text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs lg:text-[13px] text-gray-900 truncate">
                          {post.name}
                        </span>
                        {/* Blue Verified Badge */}
                        {post.verified && <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none">
                          <path
                            d="M8 1.2 9.8 2l1.9-.1.8 1.7 1.6 1-.3 1.9.6 1.8-1.3 1.4-.5 1.9-1.9.4-1.5 1.2-1.7-.8-1.9.1-.8-1.7-1.6-1 .3-1.9-.6-1.8 1.3-1.4.5-1.9 1.9-.4L8 1.2Z"
                            fill="#0095f6"
                          />
                          <path
                            d="m5.3 8 1.7 1.7 3.7-3.8"
                            stroke="#fff"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>}
                      </div>
                      <span className="text-[11px] text-gray-500 font-light block leading-none mt-0.5">
                        {post.followers}
                      </span>
                    </div>
                  </div>

                  {/* Follow Button & More Icon */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFollow(post);
                      }}
                      className={`text-xs font-semibold px-1 py-0.5 transition-colors cursor-pointer ${
                        isFollowing ? 'text-gray-500' : 'text-[#0095f6] hover:text-[#0077c5]'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        showToast(`Options for ${post.name}`);
                      }}
                      className="text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="5" cy="12" r="1.5" />
                        <circle cx="12" cy="12" r="1.5" />
                        <circle cx="19" cy="12" r="1.5" />
                      </svg>
                    </button>
                  </div>
                </header>

                {/* 2. Image Grid: Exactly 2 Columns (Column 1: Main Image, Column 2: 3 Stacked Thumbnails) */}
                <div className="diaries-desktop-image-grid grid grid-cols-[minmax(0,74fr)_minmax(0,26fr)] w-full h-[310px] lg:h-[330px] bg-gray-50 gap-[2px] p-[2px] overflow-hidden">
                  {/* Column 1: Main Image with Left and Right Arrows directly placed on it */}
                  <div className="relative w-full h-full overflow-hidden bg-gray-100 group">
                    <img
                      src={resolveImage(currentMain, 600)}
                      alt={post.mainImageAlt}
                      className="diaries-collage-photo w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-102"
                      loading="lazy"
                      decoding="async"
                    />

                    {/* Left and Right Arrows on the active center card's main photo */}
                    {isCenter && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrev();
                          }}
                          aria-label="Previous look"
                          title="Previous look"
                          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-1 text-white hover:scale-115 active:scale-90 transition-transform cursor-pointer drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]"
                        >
                          <svg
                            className="w-7 h-7 sm:w-8 sm:h-8"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m15 5-7 7 7 7" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNext();
                          }}
                          aria-label="Next look"
                          title="Next look"
                          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1 text-white hover:scale-115 active:scale-90 transition-transform cursor-pointer drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]"
                        >
                          <svg
                            className="w-7 h-7 sm:w-8 sm:h-8"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m9 5 7 7-7 7" />
                          </svg>
                        </button>
                      </>
                    )}
                  </div>

                  {/* Column 2: 3 Stacked Thumbnails */}
                  <div className="flex flex-col gap-[2px] min-w-0 w-full h-full overflow-hidden">
                    {post.thumbnails.map((thumb, tIdx) => {
                      const isLast = tIdx === 2;
                      const isCurrent = currentMain === thumb;

                      return (
                        <div
                          key={tIdx}
                          className={`relative flex-1 overflow-hidden bg-gray-200 cursor-pointer ${
                            isCurrent ? 'ring-2 ring-black/70' : 'hover:opacity-90'
                          }`}
                        >
                      <img
                            src={resolveImage(thumb, 600)}
                            alt={post.thumbnailAlts[tIdx]}
                            className="diaries-collage-photo w-full h-full object-cover object-top"
                            loading="lazy"
                            decoding="async"
                          />

                          {/* +Count Scrim on the bottom thumbnail */}
                          {isLast && (
                            <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-white font-semibold text-xs font-mono">
                              +{post.plusCount}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Actions Row */}
                <div className="px-3.5 py-2.5 flex items-center justify-between border-t border-gray-100 bg-white">
                  <div className="flex items-center gap-4">
                    {/* Like Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleLike(post.id);
                      }}
                      aria-label="Like post"
                      className="cursor-pointer transition-transform active:scale-125 p-0.5"
                    >
                      <svg
                        className="w-5 h-5 transition-colors"
                        viewBox="0 0 24 24"
                        fill={isLiked ? '#ff3040' : 'none'}
                        stroke={isLiked ? '#ff3040' : '#262626'}
                        strokeWidth={isLiked ? '0' : '1.8'}
                      >
                        <path
                          d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.8 2.3Z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {/* Comment Icon */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        showToast(`Comments on ${post.name}'s look`);
                      }}
                      aria-label="Comment"
                      className="text-gray-800 hover:text-black cursor-pointer p-0.5"
                    >
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5a7.5 7.5 0 1 1 17-3Z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {/* Share Icon */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShare(post);
                      }}
                      aria-label="Share post"
                      className="text-gray-800 hover:text-black cursor-pointer p-0.5"
                    >
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <path
                          d="m8.7 10.6 6.6-4.2m-6.6 7 6.6 4.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Bookmark Save */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleSave(post.id);
                    }}
                    aria-label="Save post"
                    className="cursor-pointer transition-transform active:scale-125 p-0.5 text-gray-800 hover:text-black"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill={isSaved ? '#262626' : 'none'}
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        d="M6 3.5h12v17l-6-4-6 4v-17Z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                {/* 4. Details / Caption */}
                <div className="px-3.5 pb-3.5 text-left bg-white">
                  <p className="text-xs font-bold text-gray-900 leading-none mb-1">
                    {count.toLocaleString('en-US')} likes
                  </p>

                  <p className="text-xs text-gray-800 leading-snug line-clamp-2">
                    <span className="font-bold mr-1">{post.name}</span>
                    {(post.category || post.subtitle) && <span className="font-medium text-gray-700 mr-1">{[post.category, post.subtitle].filter(Boolean).join(' | ')}</span>}
                    <span className="text-gray-600">{post.description}</span>
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      showToast(`Viewing ${post.commentsCount} comments`);
                    }}
                    className="text-[11px] text-gray-500 hover:text-gray-800 mt-1 block font-light cursor-pointer text-left"
                  >
                    View all {post.commentsCount} comments
                  </button>

                  <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block mt-1">
                    {post.timestamp}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* ================= MOBILE VIEW (< 768px) ================= */}
      <div
        className="block md:hidden px-4"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {(() => {
          const post = posts[safeActiveIndex];
          const currentMain = selectedImages[post.id] || post.mainImage;
          const isLiked = !!likedPosts[post.id];
          const isSaved = !!savedPosts[post.id];
          const isFollowing = !!followingState[post.id];
          const count = likeCounts[post.id] ?? post.likes;

          return (
            <div className="max-w-[380px] mx-auto bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden flex flex-col">
              {/* Header */}
              <header className="px-3 py-2.5 flex items-center justify-between border-b border-gray-100 bg-white">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 p-[2px] rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] shrink-0 flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-[#f4ebd9] flex items-center justify-center text-[#5c4a3b] text-xs font-bold font-sans">
                      {post.initials}
                    </div>
                  </div>

                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-xs text-gray-900 truncate">
                        {post.name}
                      </span>
                      {post.verified && <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M8 1.2 9.8 2l1.9-.1.8 1.7 1.6 1-.3 1.9.6 1.8-1.3 1.4-.5 1.9-1.9.4-1.5 1.2-1.7-.8-1.9.1-.8-1.7-1.6-1 .3-1.9-.6-1.8 1.3-1.4.5-1.9 1.9-.4L8 1.2Z"
                          fill="#0095f6"
                        />
                        <path
                          d="m5.3 8 1.7 1.7 3.7-3.8"
                          stroke="#fff"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>}
                    </div>
                    <span className="text-[10px] text-gray-500 font-light block leading-none">
                      {post.followers}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFollow(post)}
                    className={`text-xs font-semibold cursor-pointer ${
                      isFollowing ? 'text-gray-500' : 'text-[#0095f6]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast(`Options for ${post.name}`)}
                    className="text-gray-400 p-0.5"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="5" cy="12" r="1.5" />
                      <circle cx="12" cy="12" r="1.5" />
                      <circle cx="19" cy="12" r="1.5" />
                    </svg>
                  </button>
                </div>
              </header>

              {/* Image Grid: Exactly 2 Columns (Column 1: Main Image with Arrows, Column 2: 3 Stacked Thumbnails) */}
              <div className="diaries-mobile-image-grid grid grid-cols-[minmax(0,74fr)_minmax(0,26fr)] w-full h-[290px] bg-gray-50 gap-[2px] p-[2px] overflow-hidden">
                {/* Column 1: Main Image */}
                <div className="relative w-full h-full overflow-hidden bg-gray-100">
                  <img
                    src={resolveImage(currentMain, 600)}
                    alt={post.mainImageAlt}
                    loading="lazy"
                    decoding="async"
                    className="diaries-collage-photo w-full h-full object-cover object-top"
                  />
                  {/* Left and Right arrows placed directly on Column 1 */}
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous look"
                    title="Previous look"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-30 p-1 text-white hover:scale-115 active:scale-90 transition-transform cursor-pointer drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]"
                  >
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m15 5-7 7 7 7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next look"
                    title="Next look"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-30 p-1 text-white hover:scale-115 active:scale-90 transition-transform cursor-pointer drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]"
                  >
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m9 5 7 7-7 7" />
                    </svg>
                  </button>
                </div>

                {/* Column 2: 3 Stacked Thumbnails */}
                <div className="flex flex-col gap-[2px] min-w-0 w-full h-full overflow-hidden">
                  {post.thumbnails.map((thumb, tIdx) => {
                    const isLast = tIdx === 2;
                    return (
                      <div
                        key={tIdx}
                        className="relative flex-1 overflow-hidden bg-gray-200 cursor-pointer"
                      >
                        <img
                          src={resolveImage(thumb, 600)}
                          alt={post.thumbnailAlts[tIdx]}
                          loading="lazy"
                          decoding="async"
                          className="diaries-collage-photo w-full h-full object-cover object-top"
                        />
                        {isLast && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent flex items-end justify-center pb-2 text-white font-semibold text-xs font-mono">
                            +{post.plusCount}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="px-3 py-2 flex items-center justify-between border-t border-gray-100 bg-white">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(post.id)}
                    className="cursor-pointer"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill={isLiked ? '#ff3040' : 'none'}
                      stroke={isLiked ? '#ff3040' : '#262626'}
                      strokeWidth={isLiked ? '0' : '1.8'}
                    >
                      <path
                        d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.8 2.3Z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={() => showToast(`Comments on ${post.name}'s look`)}
                    className="text-gray-800"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5a7.5 7.5 0 1 1 17-3Z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShare(post)}
                    className="text-gray-800"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <path
                        d="m8.7 10.6 6.6-4.2m-6.6 7 6.6 4.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleSave(post.id)}
                  className="text-gray-800"
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill={isSaved ? '#262626' : 'none'}
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      d="M6 3.5h12v17l-6-4-6 4v-17Z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* Details */}
              <div className="px-3 pb-3 text-left bg-white">
                <p className="text-xs font-bold text-gray-900 mb-1">
                  {count.toLocaleString('en-US')} likes
                </p>
                <p className="text-xs text-gray-800 leading-snug line-clamp-2">
                  <span className="font-bold mr-1">{post.name}</span>
                  {(post.category || post.subtitle) && <span className="font-medium text-gray-700 mr-1">{[post.category, post.subtitle].filter(Boolean).join(' | ')}</span>}
                  <span className="text-gray-600">{post.description}</span>
                </p>
                <button
                  type="button"
                  onClick={() => showToast(`Viewing ${post.commentsCount} comments`)}
                  className="text-[11px] text-gray-500 mt-1 block text-left"
                >
                  View all {post.commentsCount} comments
                </button>
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block mt-1">
                  {post.timestamp}
                </span>
              </div>
            </div>
          );
        })()}

        {/* Mobile Pagination Indicator Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-4">
          {posts.map((_, dotIdx) => {
            const isActive = dotIdx === safeActiveIndex;
            return (
              <button
                key={dotIdx}
                onClick={() => setActiveIndex(dotIdx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  isActive ? 'w-5 h-2 bg-[#a78368]' : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to post ${dotIdx + 1}`}
              />
            );
          })}
        </div>
      </div>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-lg bg-[#302923] text-white text-xs shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          {toastMessage}
        </div>
      )}
    </div>
  );
};
