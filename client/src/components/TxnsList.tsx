"use client"

import { fetchAddressTransaction } from '@/lib/fetch-address-transactions'
import { TransactionsListProps } from '@/types/regular.dt'
import React, { useState } from 'react'
import { TransactionDetail } from './TxnDetails'

function TransactionList( {address, transactions}:TransactionsListProps) {
    const [allTxns, setAllTxns] = useState(transactions)

    async function loadMoreTxns() {
        const newTxns = await fetchAddressTransaction({
            address,
            offset: allTxns.offset + allTxns.limit
        });

        setAllTxns({
            ...newTxns,
            results: [...allTxns.results, ...newTxns.results]
        })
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
        className="px-4 py-2 rounded-lg w-fit border border-gray-800 mx-auto text-center hover:bg-gray-900 transition-all"
        onClick={loadMoreTxns}
      >
        Load More
      </button>
    </div>
  );
}

export default TransactionList