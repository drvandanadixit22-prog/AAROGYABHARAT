import React from 'react';
import {
  MapPin,
  Heart,
  ShieldCheck,
  Sparkles,
  Scale,
  FlaskConical,
  Building2,
  Users,
  Quote,
  Briefcase,
  Compass,
} from 'lucide-react';
import { Translations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';

interface LeadershipPortalProps {
  t: Translations;
  currentLanguage?: string;
  onNavigateToFeedback?: () => void;
}

export const LeadershipPortal: React.FC<LeadershipPortalProps> = ({
  t,
  currentLanguage = 'en',
  onNavigateToFeedback,
}) => {
  const st = getSectionText(currentLanguage);

  const leaders = [
    {
      name: 'Ameya Dixit',
      role: st.leaderRoles.ameya.role,
      focus: st.leaderRoles.ameya.focus,
      location: st.udaipurLocation,
      bio: st.leaderRoles.ameya.bio,
      quote: st.leaderRoles.ameya.quote,
      badge: st.leaderRoles.ameya.badge,
      icon: <Sparkles className="w-4 h-4 text-amber-500" />,
    },
    {
      name: 'Tulja Singhvi',
      role: st.leaderRoles.tulja.role,
      focus: st.leaderRoles.tulja.focus,
      location: st.udaipurLocation,
      bio: st.leaderRoles.tulja.bio,
      quote: st.leaderRoles.tulja.quote,
      badge: st.leaderRoles.tulja.badge,
      icon: <Heart className="w-4 h-4 text-rose-500" />,
    },
    {
      name: 'Nilesh Sanghvi',
      role: 'Business Advisor & Strategy Head',
      focus: 'Healthcare Scaling, Investor Pitch & Operations',
      location: st.udaipurLocation,
      bio: 'Seasoned strategist guiding enterprise growth, business development, and market expansion for Swastha India across national health networks.',
      quote: 'Building scalable, accessible healthcare infrastructure that transforms community wellness.',
      badge: 'Business Advisor',
      icon: <Briefcase className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />,
    },
    {
      name: 'Manali Singhvi',
      role: 'Architect & Wellness Spaces Lead',
      focus: 'Healing Architecture, Biophilic Design & Ergonomics',
      location: st.udaipurLocation,
      bio: 'Expert architect designing patient-centric healing environments, biophilic spaces, and ergonomic health studios that foster mental peace and physical recovery.',
      quote: 'Architecture is medicine for the soul—spaces should heal as much as the care delivered within them.',
      badge: 'Architect',
      icon: <Compass className="w-4 h-4 text-[#8a4626] dark:text-amber-300" />,
    },
    {
      name: 'Advocate Vandana Parashar',
      role: st.leaderRoles.vandana.role,
      focus: st.leaderRoles.vandana.focus,
      location: st.udaipurLocation,
      bio: st.leaderRoles.vandana.bio,
      quote: st.leaderRoles.vandana.quote,
      badge: st.leaderRoles.vandana.badge,
      icon: <Scale className="w-4 h-4 text-indigo-500 dark:text-indigo-300" />,
    },
    {
      name: 'Dr. Yogesh Dixit',
      role: st.leaderRoles.yogesh.role,
      focus: st.leaderRoles.yogesh.focus,
      location: st.udaipurLocation,
      bio: st.leaderRoles.yogesh.bio,
      quote: st.leaderRoles.yogesh.quote,
      badge: st.leaderRoles.yogesh.badge,
      icon: <FlaskConical className="w-4 h-4 text-sky-600 dark:text-sky-300" />,
    },
  ];

  return (
    <div className="space-y-8" data-testid="leadership-section">
      {/* Hero Banner */}
      <div className="bg-linear-to-br from-[#1b2452] via-[#13182b] to-[#2c1a14] text-white rounded-3xl p-6 sm:p-10 shadow-lg border border-[#323f6b] relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-200 text-xs font-bold uppercase tracking-wider border border-white/20">
            <Building2 className="w-3.5 h-3.5" />
            {st.leadershipBadge}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {st.leadershipHeroTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            {st.leadershipHeroSub}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-indigo-200">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-amber-400" />
              {st.udaipurLocation}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              {st.scientificLegalTag}
            </span>
          </div>
        </div>
      </div>

      {/* Philosophy Card */}
      <div className="p-6 sm:p-7 rounded-2xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#26336b] dark:text-indigo-300 uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-[#8a4626] dark:text-amber-400" />
          <span>{st.philosophyTitle}</span>
        </div>
        <blockquote className="p-4 rounded-xl bg-[#f4ebd9]/60 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] font-display text-lg sm:text-xl text-[#221912] dark:text-slate-100 italic leading-relaxed">
          "{t.verse}"
        </blockquote>
        <p className="text-xs text-[#6d5948] dark:text-slate-400 font-light leading-relaxed">
          {t.verseMeaning}
        </p>
      </div>

      {/* Leadership Team Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-[#221912] dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />
            {st.foundersHeading}
          </h2>
          <span className="text-xs text-[#6d5948] dark:text-slate-400 font-medium">{st.hqUdaipur}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {leaders.map((leader, idx) => (
            <div
              key={idx}
              className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200 border border-[#b7c2ef] dark:border-[#3c4a7d]">
                      {leader.icon}
                      <span>{leader.badge}</span>
                    </span>
                    <h3 className="text-lg font-bold text-[#221912] dark:text-white mt-1.5">
                      {leader.name}
                    </h3>
                    <div className="text-xs font-semibold text-[#26336b] dark:text-indigo-300">
                      {leader.role}
                    </div>
                    <div className="text-[11px] text-[#8a4626] dark:text-amber-300 font-medium mt-0.5">
                      {leader.focus}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-[#6d5948] dark:text-slate-400 font-medium shrink-0">
                    <MapPin className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
                    <span>{leader.location}</span>
                  </div>
                </div>

                <p className="text-xs text-[#5d473a] dark:text-slate-300 font-light leading-relaxed">
                  {leader.bio}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#f4ebd9]/60 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-xs text-[#5d473a] dark:text-slate-300 italic flex items-start gap-2">
                <Quote className="w-4 h-4 text-[#8a4626] dark:text-amber-400 shrink-0 mt-0.5" />
                <span className="font-light">"{leader.quote}"</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Udaipur Roots Section */}
      <div className="p-6 rounded-2xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold text-[#8a4626] dark:text-amber-300 uppercase tracking-wider">
            {st.rootHeritageTag}
          </div>
          <h4 className="text-base font-bold text-[#221912] dark:text-white">
            {st.udaipurCtaHeading}
          </h4>
          <p className="text-xs text-[#6d5948] dark:text-slate-400 font-light">
            {st.udaipurCtaSub}
          </p>
        </div>

        {onNavigateToFeedback && (
          <button
            onClick={onNavigateToFeedback}
            className="px-5 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold rounded-xl shadow-xs shrink-0 transition active:scale-95"
          >
            {st.leaveFeedbackBtn}
          </button>
        )}
      </div>

      {/* Copyright Udaipur below section */}
      <div className="pt-2 pb-4 text-center text-xs text-[#8a7560] dark:text-slate-400 font-light tracking-wide">
        {t.copyrightUdaipur}
      </div>
    </div>
  );
};
