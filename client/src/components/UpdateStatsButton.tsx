"use client";

import { useStacks } from '@/hooks/use-stacks';
import { RefreshCw, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

interface UpdateStatsButtonProps {
  currentTxCount: number;
  onChainTxCount: number;
  onUpdateSuccess?: () => void;
}

export default function UpdateStatsButton({
  currentTxCount,
  onChainTxCount,
  onUpdateSuccess,
}: UpdateStatsButtonProps) {
  const { userData, callUpdateUserStats } = useStacks();
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (currentTxCount <= onChainTxCount || !userData) {
    return null;
  }

  const handleUpdate = async () => {
    setUpdating(true);
    setError(null);

    try {
      await callUpdateUserStats(currentTxCount); 
      toast.success('Transaction submitted!');
      
      setTimeout(() => {
        setUpdating(false);
        if (onUpdateSuccess) {
          onUpdateSuccess();
        }
      }, 5000);
    } catch (err: unknown) {
      setUpdating(false);
      const errorMsg = err instanceof Error ?  err?.message : "Transaction failed";
      toast.error(errorMsg);
      setError(errorMsg);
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