"use client";

import { updateUserStats } from '@/lib/badge-contract';
import { RefreshCw, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';
import type { UserSession } from '@stacks/connect';
import { toast } from 'sonner';

interface UpdateStatsButtonProps {
  currentTxCount: number;
  onChainTxCount: number;
  userSession: UserSession | null;
  onUpdateSuccess?: () => void;
}

export default function UpdateStatsButton({
  currentTxCount,
  onChainTxCount,
  userSession,
  onUpdateSuccess,
}: UpdateStatsButtonProps) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Don't show button if no updates needed
  if (currentTxCount <= onChainTxCount) {
    return null;
  }

  // Don't show if no user session
  if (!userSession) {
    return null;
  }

  const handleUpdate = async () => {
    if (!userSession) {
      setError("Please connect your wallet first.");
      return;
    }

    console.log('=== 🔥 STARTING UPDATE PROCESS ===');
    console.log('Current TX Count:', currentTxCount);
    console.log('User Session:', userSession ? 'Valid' : 'Invalid');
    
    setUpdating(true);
    setError(null);

    try {
      console.log('📞 About to call updateUserStats...');
      
      // This opens the wallet and waits for user response
      await updateUserStats(currentTxCount, userSession);
      
      // Only reaches here if user approves
      console.log('✅ SUCCESS! Transaction submitted!');
      
      toast.success('Transaction submitted! Refreshing in 5 seconds...');
      
      // Keep button disabled while waiting for blockchain confirmation
      setTimeout(() => {
        setUpdating(false);
        if (onUpdateSuccess) {
          onUpdateSuccess();
        }
      }, 5000);
      
    } catch (error: any) {
      console.error('❌ ERROR CAUGHT:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      
      // CRITICAL FIX: Always reset updating state on error
      setUpdating(false);
      
      // Handle different error types
      if (error?.message?.includes("cancel") || error?.message?.includes("cancelled")) {
        toast.error("Transaction cancelled");
        setError("You cancelled the transaction");
      } else if (error?.message?.includes("timeout")) {
        toast.error("Wallet connection timeout");
        setError("Wallet took too long to respond. Please try again.");
      } else {
        const errorMsg = error?.message || "Transaction failed. Please try again.";
        toast.error(`Error: ${errorMsg}`);
        setError(errorMsg);
      }
    }
  };

  const difference = currentTxCount - onChainTxCount;

  return (
    <div className="rounded-lg border border-blue-800 bg-blue-500/10 p-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-blue-400">Stats Update Available</h3>
          <p className="text-sm text-gray-400">
            You have {difference} new transaction{difference !== 1 ? 's' : ''}. 
            Update your stats to check for new badges!
          </p>
          {updating && (
            <p className="text-xs text-yellow-400 mt-2 flex items-center gap-2">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Please complete the transaction in your wallet...
            </p>
          )}
        </div>

        <button
          onClick={handleUpdate}
          disabled={updating}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`h-4 w-4 ${updating ? 'animate-spin' : ''}`} />
          {updating ? 'Processing...' : 'Update Stats'}
        </button>
      </div>

      {/* Error message display */}
      {error && !updating && (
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