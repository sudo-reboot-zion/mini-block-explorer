"use client";

import { AVAILABLE_BADGES } from '@/lib/badge-contract';
import { useStacks } from '@/hooks/use-stacks';
import { Gift, Loader2, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

interface ClaimBadgeButtonProps {
  eligibleBadgeIds: string[];
  onClaimSuccess?: () => void;
}

export default function ClaimBadgeButton({
  eligibleBadgeIds,
  onClaimSuccess,
}: ClaimBadgeButtonProps) {
  const { userData, callClaimBadge } = useStacks(); // ✅ Use callClaimBadge
  const [claiming, setClaiming] = useState(false);
  const [claimingBadgeId, setClaimingBadgeId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (eligibleBadgeIds.length === 0 || !userData) {
    return null;
  }

  const handleClaim = async (badgeId: string) => {
    setClaiming(true);
    setClaimingBadgeId(badgeId);
    setError(null);

    try {
      await callClaimBadge(badgeId); // ✅ Call the hook function
      toast.success('Badge claimed!');
      
      setTimeout(() => {
        setClaiming(false);
        setClaimingBadgeId(null);
        if (onClaimSuccess) {
          onClaimSuccess();
        }
      }, 3000);
    } catch (err: unknown) {
      setClaiming(false);
      setClaimingBadgeId(null);
      const errorMsg = err instanceof Error ? err?.message : "Failed to claim badge";
      toast.error(errorMsg);
      setError(errorMsg);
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
        You&apos;re eligible to claim {eligibleBadgeIds.length === 1 ? 'this badge' : 'these badges'}!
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
                <span className="text-sm font-medium text-green-400">Claim →</span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-800 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-400">Error:</p>
            <p className="text-sm text-red-300">{error}</p>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-300 text-sm font-medium"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}