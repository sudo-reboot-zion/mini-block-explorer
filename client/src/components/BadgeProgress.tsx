import { AVAILABLE_BADGES } from '@/lib/badge-contract';
import { TrendingUp, Footprints, Zap, Crown, type LucideIcon } from 'lucide-react';
import React from 'react';

interface BadgeProgressProps {
  earnedBadgeIds: string[];
  transactionCount: number;
}

// Badge icon mapping (same as BadgeDisplay for consistency)
const BADGE_ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  'first-tx': { icon: Footprints, color: 'text-green-400' },
  'active-user': { icon: Zap, color: 'text-yellow-400' },
  'power-user': { icon: Crown, color: 'text-purple-400' },
};

export default function BadgeProgress({ 
  earnedBadgeIds, 
  transactionCount 
}: BadgeProgressProps) {
  // Filter out already earned badges
  const unearnedBadges = AVAILABLE_BADGES.filter(
    badge => !earnedBadgeIds.includes(badge.id)
  );

  if (unearnedBadges.length === 0) {
    return (
      <div className="rounded-lg border border-gray-800 p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-6 w-6" />
          <h2 className="text-xl font-bold">Badge Progress</h2>
        </div>
        <p className="text-gray-500">🎉 Congratulations! You&apos;ve earned all available badges!</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-800 p-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-6 w-6" />
        <h2 className="text-xl font-bold">Progress to Next Badges</h2>
      </div>

      <div className="flex flex-col gap-4">
        {unearnedBadges.map((badge) => {
          const progress = Math.min(transactionCount, badge.requirement);
          const progressPercentage = (progress / badge.requirement) * 100;
          const badgeStyle = BADGE_ICONS[badge.id] || { 
            icon: TrendingUp, 
            color: 'text-blue-400' 
          };
          const IconComponent = badgeStyle.icon;

          return (
            <div key={badge.id} className="flex items-center gap-4">
              <IconComponent className={`h-6 w-6 ${badgeStyle.color} flex-shrink-0`} />
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">{badge.name}</span>
                  <span className="text-sm text-gray-500">
                    {progress}/{badge.requirement} txs
                  </span>
                </div>
                
                <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}