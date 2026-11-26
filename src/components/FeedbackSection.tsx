import React, { useState, useEffect, useMemo } from 'react';
import { Translations } from '../utils/translations';
import { fmtText, getSectionText } from '../utils/uiSectionTranslations';
import {
  Star,
  Send,
  CheckCircle2,
  MessageSquareHeart,
  ThumbsUp,
} from 'lucide-react';

interface FeedbackSectionProps {
  t?: Translations;
  currentLanguage?: string;
}

interface CommunityReview {
  id: string;
  name: string;
  city: string;
  rating: number;
  catIdx: number;
  comment: string;
  date: string;
}

const DEFAULT_REVIEWS: CommunityReview[] = [
  {
    id: 'fb-1',
    name: 'Narendra Singh Ranawat',
    city: 'Udaipur, Rajasthan',
    rating: 5,
    catIdx: 4,
    comment: 'The large text mode made it so easy for my grandfather to verify his blood pressure medicines without straining his eyes. Truly thoughtful healthcare design from Udaipur!',
    date: 'Nov 10, 2026',
  },
  {
    id: 'fb-2',
    name: 'Dr. Meenakshi Joshi',
    city: 'Jaipur, Rajasthan',
    rating: 5,
    catIdx: 1,
    comment: 'Checking expiry with 90-day threshold before administering antibiotics saved us from using a batch that was expiring next week. Splendid prototype.',
    date: 'Nov 9, 2026',
  },
  {
    id: 'fb-3',
    name: 'Karan Agrawal',
    city: 'Udaipur, Rajasthan',
    rating: 5,
    catIdx: 0,
    comment: 'Consulted a pediatrician online for ₹350 without waiting at a crowded clinic. The 5-step booking flow was fast and seamless.',
    date: 'Nov 8, 2026',
  },
];

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  t,
  currentLanguage = 'en',
}) => {
  const st = getSectionText(currentLanguage);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [categoryIdx, setCategoryIdx] = useState<number>(5);
  const [userName, setUserName] = useState<string>('');
  const [userCity, setUserCity] = useState<string>('Udaipur');
  const [comment, setComment] = useState<string>('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean>(true);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const [communityReviews, setCommunityReviews] = useState<CommunityReview[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('aarogya_reviews_v1');
        if (saved) {
          const parsed = JSON.parse(saved) as CommunityReview[];
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore storage parse failure
      }
    }
    return DEFAULT_REVIEWS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_reviews_v1', JSON.stringify(communityReviews));
    } catch {
      // ignore storage quota errors
    }
  }, [communityReviews]);

  const averageRating = useMemo(() => {
    if (communityReviews.length === 0) return '5.0';
    const sum = communityReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / communityReviews.length).toFixed(1);
  }, [communityReviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const ref = `FB-UDZ-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(ref);

    const newFeedback: CommunityReview = {
      id: ref,
      name: userName.trim() || 'AarogyaBharat User',
      city: userCity.trim() || 'Udaipur',
      rating,
      catIdx: categoryIdx,
      comment: comment.trim(),
      date: 'Just now',
    };

    setCommunityReviews(prev => [newFeedback, ...prev]);
    setComment('');
  };

  return (
    <div className="space-y-8" data-testid="feedback-section">
      {/* Feedback Hero */}
      <div className="bg-linear-to-br from-[#f8efdf] via-[#fbf8f3] to-[#edf0fb] dark:from-[#181f36] dark:via-[#13182b] dark:to-[#221912] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f4ebd9] dark:bg-[#2a2115] text-[#8a4626] dark:text-[#e6c896] text-xs font-bold uppercase tracking-wider border border-[#e2d5c0] dark:border-amber-900/40">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            {st.feedbackBadge}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#221912] dark:text-[#fbf8f3]">
            {st.feedbackHeroTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#6b5342] dark:text-[#cfbfa6] font-light leading-relaxed">
            {st.feedbackHeroSub}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#0e1222] border border-[#e2d5c0] dark:border-[#273154] text-center shrink-0 min-w-[140px]">
          <div className="flex items-center justify-center gap-1 text-2xl font-extrabold font-mono text-[#26336b] dark:text-indigo-300">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
            <span>{averageRating}</span>
          </div>
          <div className="text-[11px] font-semibold text-[#6b5342] dark:text-slate-400 mt-0.5">
            {communityReviews.length} Verified Reviews
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Feedback Submission Form */}
        <div className="lg:col-span-7 bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 sm:p-7 shadow-xs">
          {submittedRef ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 mx-auto flex items-center justify-center border border-sky-200 dark:border-sky-800">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-lg font-bold text-[#221912] dark:text-[#fbf8f3]">
                {st.thankYouTitle}
              </h3>
              <p className="text-xs text-[#6b5342] dark:text-slate-300 max-w-sm mx-auto">
                {fmtText(st.thankYouBodyFmt, { ref: submittedRef })}
              </p>
              <button
                onClick={() => setSubmittedRef(null)}
                className="px-5 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white rounded-xl text-xs font-semibold shadow-xs transition"
              >
                {st.submitAnotherBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
              <h3 className="font-bold text-base text-[#221912] dark:text-[#fbf8f3]">
                {st.shareExperienceTitle}
              </h3>

              {/* Star Rating */}
              <div>
                <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1.5">
                  {st.ratingQuestion}
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => {
                    const isFilled = (hoverRating || rating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 text-[#c8b89f] hover:scale-110 transition-transform focus:outline-hidden"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            isFilled
                              ? 'text-[#c27d38] fill-[#d99b43]'
                              : 'text-[#d6c5ab] dark:text-[#323f6b]'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-xs font-bold font-mono text-[#5d4736] dark:text-[#e6dccb] ml-2">
                    {fmtText(st.starsOutOf5Fmt, { rating })}
                  </span>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1.5">
                  {st.categoryLabel}
                </label>
                <div className="flex flex-wrap gap-2">
                  {st.categories.map((cat, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCategoryIdx(idx)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                        categoryIdx === idx
                          ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs font-semibold'
                          : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5d4736] dark:text-[#cfbfa6] hover:border-[#8a4626]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* User details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1">
                    {st.yourNameLabel}
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={e => setUserName(e.target.value)}
                    placeholder={st.fullNamePlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-[#fbf8f3] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1">
                    {st.cityLabel}
                  </label>
                  <input
                    type="text"
                    value={userCity}
                    onChange={e => setUserCity(e.target.value)}
                    placeholder={st.udaipurLocation}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-[#fbf8f3] text-xs"
                  />
                </div>
              </div>

              {/* Comment text */}
              <div>
                <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1">
                  {st.detailedFeedbackLabel} <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder={st.feedbackPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-[#fbf8f3] text-xs"
                />
              </div>

              {/* Recommendation toggle */}
              <div className="p-3 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between gap-2">
                <span className="text-xs text-[#5d4736] dark:text-[#e6dccb] font-medium">
                  {st.recommendQuestion}
                </span>
                <button
                  type="button"
                  onClick={() => setWouldRecommend(!wouldRecommend)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition shrink-0 ${
                    wouldRecommend
                      ? 'bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200 border border-sky-200 dark:border-sky-800'
                      : 'bg-[#e6dac4] dark:bg-[#273154] text-[#5d4736] dark:text-slate-300'
                  }`}
                >
                  {wouldRecommend ? st.yesHighly : st.neutral}
                </button>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold text-xs rounded-xl shadow-xs flex items-center gap-2 active:scale-95 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{st.submitFeedbackBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Community & Patient Reviews Column */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-bold text-base text-[#221912] dark:text-[#fbf8f3] flex items-center gap-2">
            <ThumbsUp className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
            {st.recentFeedbackHeading}
          </h3>

          <div className="space-y-3">
            {communityReviews.map(rev => (
              <div
                key={rev.id}
                className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-2 text-xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-bold text-[#221912] dark:text-[#fbf8f3]">
                      {rev.name}
                    </div>
                    <div className="text-[11px] text-[#8a7560] dark:text-slate-400">
                      {rev.city} · {rev.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 font-semibold font-mono text-[#c27d38]">
                    <Star className="w-3.5 h-3.5 fill-[#d99b43] text-[#d99b43]" />
                    <span>{rev.rating}.0</span>
                  </div>
                </div>

                <div className="inline-block text-[10px] px-2 py-0.5 rounded-md bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200 font-semibold">
                  {st.categories[rev.catIdx] || st.categories[0]}
                </div>

                <p className="text-[#5d4736] dark:text-[#cfbfa6] font-light leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright Udaipur below section */}
      <div className="pt-4 pb-2 text-center text-xs text-[#8a7560] dark:text-slate-400 font-light tracking-wide">
        {t ? t.copyrightUdaipur : 'Copyright Udaipur · All rights reserved.'}
      </div>
    </div>
  );
};
