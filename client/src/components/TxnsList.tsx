"use client"

import { fetchAddressTransaction } from '@/lib/fetch-address-transactions'
import { TransactionsListProps } from '@/types/regular.dt'
import React, { useState } from 'react'
import { TransactionDetail } from './TxnDetails'
import { toast } from 'sonner'

function TransactionList( {address, transactions}:TransactionsListProps) {
    const [allTxns, setAllTxns] = useState(transactions)
    const [loading, setLoading] = useState(false)

    async function loadMoreTxns() {
        setLoading(true);
        try {
            const newTxns = await fetchAddressTransaction({
                address,
                offset: allTxns.offset + allTxns.limit
            });

            if (!newTxns) {
                toast.error("Failed to load more transactions");
                return;
            }

            setAllTxns({
                ...newTxns,
                results: [...allTxns.results, ...newTxns.results]
            })
        } catch (error) {
            console.error("Error loading more transactions:", error);
            toast.error("Failed to load more transactions");
        } finally {
            setLoading(false);
        }
    }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col border rounded-md divide-y border-gray-800 divide-gray-800">
        {allTxns.results.map((tx) => (
          <div key={tx.tx.tx_id}>
            <TransactionDetail result={tx} />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="px-4 py-2 rounded-lg w-fit border border-gray-800 mx-auto text-center hover:bg-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={loadMoreTxns}
        disabled={loading}
      >
        {loading ? 'Loading...' : 'Load More'}
      </button>
    </div>
  );
}

export default TransactionList