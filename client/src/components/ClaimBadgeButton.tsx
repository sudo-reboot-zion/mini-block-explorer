"use client";

import { claimBadge, AVAILABLE_BADGES } from '@/lib/badge-contract';
import { Gift, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import type { UserSession } from '@stacks/connect';

interface ClaimBadgeButtonProps {
  eligibleBadgeIds: string[]; // Badge IDs user can claim
  userSession: UserSession | null;
  onClaimSuccess?: () => void; // Callback to refresh data after claiming
}

export default function ClaimBadgeButton({ 
  eligibleBadgeIds, 
  userSession,
  onClaimSuccess 
}: ClaimBadgeButtonProps) {
  const [claiming, setClaiming] = useState(false);
  const [claimingBadgeId, setClaimingBadgeId] = useState<string | null>(null);

  if (eligibleBadgeIds.length === 0) {
    return null; // Don't show button if no badges to claim
  }

  if (!userSession) {
    return null; // Don't show if no user session
  }

  const handleClaim = async (badgeId: string) => {
    setClaiming(true);
    setClaimingBadgeId(badgeId);

    try {
      await claimBadge(badgeId, userSession);
      
      // Call success callback after claiming
      if (onClaimSuccess) {
        onClaimSuccess();
      }
    } catch (error) {
      console.error("Error claiming badge:", error);
      alert("Failed to claim badge. Please try again.");
    } finally {
      setClaiming(false);
      setClaimingBadgeId(null);
    }
  };

  return (
    <div className="rounded-lg border border-green-800 bg-green-500/10 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Gift className="h-6 w-6 text-green-400" />
        <h2 className="text-xl font-bold text-green-400">
          Claimable Badges ({eligibleBadgeIds.length})
        </h2>
      </div>

      <p className="text-gray-400 mb-4">
        You're eligible to claim {eligibleBadgeIds.length === 1 ? 'this badge' : 'these badges'}! 
        Click to add them to your profile.
      </p>

      <div className="flex flex-col gap-3">
        {eligibleBadgeIds.map((badgeId) => {
          const badge = AVAILABLE_BADGES.find(b => b.id === badgeId);
          if (!badge) return null;

          const isClaimingThis = claiming && claimingBadgeId === badgeId;

          return (
            <button
              key={badgeId}
              onClick={() => handleClaim(badgeId)}
              disabled={claiming}
              className="flex items-center justify-between p-4 rounded-lg border border-green-700 bg-green-500/5 hover:bg-green-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex flex-col items-start">
                <span className="font-semibold">{badge.name}</span>
                <span className="text-sm text-gray-500">{badge.description}</span>
              </div>

              {isClaimingThis ? (
                <Loader2 className="h-5 w-5 animate-spin text-green-400" />
              ) : (
                <span className="text-sm font-medium text-green-400">
                  Claim →
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}