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

  // Fetch transaction history
  const initialTransactions = await fetchAddressTransaction({ address });

  // Handle null case
  if (!initialTransactions) {
    return (
      <main className="flex min-h-[100vh-4rem] flex-col items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400">Failed to load transactions</h1>
          <p className="mt-2 text-gray-400">Please try again later</p>
        </div>
      </main>
    );
  }

  // Fetch badge data
  const earnedBadgeIds = await getUserBadges(address);
  const userStats = await getUserStats(address);

  // Check which badges are eligible to claim
  const eligibleBadgeIds: string[] = [];
  for (const badge of AVAILABLE_BADGES) {
    const eligible = await isEligibleForBadge(address, badge.id);
    if (eligible) {
      eligibleBadgeIds.push(badge.id);
    }
  }

  return (
    <main className="flex min-h-[100vh-4rem] flex-col p-8 gap-8">
      {/* Address Header */}
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold">{address}</h1>
        <Link
          href={`https://explorer.testnet.hiro.so/address/${address}`}
          target="_blank"
          className="rounded-lg flex gap-1 bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <ExternalLinkIcon className="h-4 w-4" />
          View on Hiro
        </Link>
      </div>

      {/* Badge Section */}
      <BadgeSection
        address={address}
        earnedBadgeIds={earnedBadgeIds}
        eligibleBadgeIds={eligibleBadgeIds}
        transactionCount={userStats.transactionCount}
        onChainTxCount={userStats.transactionCount}
        actualTxCount={initialTransactions.total}
      />

      <TransactionList address={address} transactions={initialTransactions} />
    </main>
  );
}