"use client";

import BadgeDisplay from './BadgeDisplay';
import BadgeProgress from './BadgeProgress';
import ClaimBadgeButton from './ClaimBadgeButton';
import UpdateStatsButton from './UpdateStatsButton';
import { useStacks } from '@/hooks/use-stacks';
import React from 'react';

interface BadgeSectionProps {
  address: string;
  earnedBadgeIds: string[];
  eligibleBadgeIds: string[];
  transactionCount: number;
  onChainTxCount: number; 
  actualTxCount: number; 
}

export default function BadgeSection({
  address,
  earnedBadgeIds,
  eligibleBadgeIds,
  actualTxCount,
  onChainTxCount,
  transactionCount,
}: BadgeSectionProps) {
  const { userData } = useStacks(); 

  const isOwnProfile = userData?.profile.stxAddress.testnet === address;

  return (
    <div className="grid grid-cols-1 gap-6">

          {isOwnProfile && actualTxCount > onChainTxCount && (
            <UpdateStatsButton
              currentTxCount={actualTxCount}
              onChainTxCount={onChainTxCount}
              onUpdateSuccess={() => {
                window.location.reload();
              }}
            />
          )}

          {isOwnProfile && eligibleBadgeIds.length > 0 && (
            <ClaimBadgeButton
              eligibleBadgeIds={eligibleBadgeIds}
              onClaimSuccess={() => {
                window.location.reload();
              }}
            />
          )}

          <BadgeDisplay earnedBadgeIds={earnedBadgeIds} />
          <BadgeProgress earnedBadgeIds={earnedBadgeIds} transactionCount={transactionCount} />
      
    
    </div>
  );
}