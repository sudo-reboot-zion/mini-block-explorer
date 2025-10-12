import TransactionList from '@/components/TxnsList';
import BadgeSection from '@/components/BadgeSection';
import { fetchAddressTransaction } from '@/lib/fetch-address-transactions';
import { getUserBadges, getUserStats, isEligibleForBadge, AVAILABLE_BADGES } from '@/lib/badge-contract';
import { ExternalLinkIcon } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

export default async function Activity({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;

  const transactionResponse = await fetchAddressTransaction({ address, offset: 0 });

  // Handle null response or empty results
  if (!transactionResponse || !transactionResponse.results || transactionResponse.results.length === 0) {
    return (
      <div className="container mx-auto p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 break-all">{address}</h1>
          <Link
            href={`https://explorer.hiro.so/address/${address}?chain=testnet`}
            target="_blank"
            className="text-blue-400 hover:text-blue-300 flex items-center gap-1 text-sm"
          >
            View on Hiro <ExternalLinkIcon className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-lg border border-yellow-800 bg-yellow-500/10 p-6">
          <h3 className="font-semibold text-yellow-400 mb-2">No Transactions Found</h3>
          <p className="text-sm text-gray-400">
            {transactionResponse === null 
              ? "There was an error fetching transaction data. Please try again later."
              : "This address has no transaction history yet."}
          </p>
        </div>
      </div>
    );
  }

  const earnedBadgeIds = await getUserBadges(address);
  const userStats = await getUserStats(address);

  const eligibleBadgeIds: string[] = [];
  for (const badge of AVAILABLE_BADGES) {
    const eligible = await isEligibleForBadge(address, badge.id);
    if (eligible) {
      eligibleBadgeIds.push(badge.id);
    }
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 break-all">{address}</h1>
        <Link
          href={`https://explorer.hiro.so/address/${address}?chain=testnet`}
          target="_blank"
          className="text-blue-400 hover:text-blue-300 flex items-center gap-1 text-sm"
        >
          View on Hiro <ExternalLinkIcon className="h-3 w-3" />
        </Link>
      </div>

      <BadgeSection
        address={address}
        earnedBadgeIds={earnedBadgeIds}
        eligibleBadgeIds={eligibleBadgeIds}
        actualTxCount={transactionResponse.total} 
        onChainTxCount={userStats.transactionCount}
        transactionCount={userStats.transactionCount}
      />

      <TransactionList 
        address={address}
        transactions={transactionResponse}
      />
    </div>
  );
}