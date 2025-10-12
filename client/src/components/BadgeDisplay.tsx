import { AVAILABLE_BADGES } from '@/lib/badge-contract';
import { BadgeDisplayProps } from '@/types/regular.dt';
import { Award, Footprints, Zap, Crown, type LucideIcon } from 'lucide-react';
import React from 'react';



// Badge icon mapping with colors
const BADGE_ICONS: Record<string, { icon: LucideIcon; color: string; bgColor: string }> = {
  'first-tx': { 
    icon: Footprints, 
    color: 'text-green-400', 
    bgColor: 'bg-green-500/10' 
  },
  'active-user': { 
    icon: Zap, 
    color: 'text-yellow-400', 
    bgColor: 'bg-yellow-500/10' 
  },
  'power-user': { 
    icon: Crown, 
    color: 'text-purple-400', 
    bgColor: 'bg-purple-500/10' 
  },
};

export default function BadgeDisplay({ earnedBadgeIds }: BadgeDisplayProps) {
  // Filter badges that the user has earned
  const earnedBadges = AVAILABLE_BADGES.filter(badge => 
    earnedBadgeIds.includes(badge.id)
  );

  if (earnedBadges.length === 0) {
    return (
      <div className="rounded-lg border border-gray-800 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Award className="h-6 w-6" />
          <h2 className="text-xl font-bold">Badges</h2>
        </div>
        <p className="text-gray-500">No badges earned yet. Complete transactions to earn badges!</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-800 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Award className="h-6 w-6" />
        <h2 className="text-xl font-bold">Earned Badges ({earnedBadges.length})</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {earnedBadges.map((badge) => {
          const badgeStyle = BADGE_ICONS[badge.id] || { 
            icon: Award, 
            color: 'text-blue-400', 
            bgColor: 'bg-blue-500/10' 
          };
          const IconComponent = badgeStyle.icon;

          return (
            <div
              key={badge.id}
              className="flex flex-col items-center gap-3 p-6 rounded-lg border border-gray-700 bg-gray-800/50 hover:border-blue-500 transition-all hover:shadow-lg hover:shadow-blue-500/20"
            >
              <div className={`p-4 rounded-full ${badgeStyle.bgColor}`}>
                <IconComponent className={`h-8 w-8 ${badgeStyle.color}`} />
              </div>
              <h3 className="font-semibold text-center">{badge.name}</h3>
              <p className="text-xs text-white font-bold text-center">{badge.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}