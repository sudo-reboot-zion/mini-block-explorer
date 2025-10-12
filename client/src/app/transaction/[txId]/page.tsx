import { ExternalLinkIcon } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

async function fetchTransactionDetails(txId: string) {
  const response = await fetch(
    `https://api.testnet.hiro.so/extended/v1/tx/${txId}`
  );

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export default async function TransactionPage({
  params,
}: {
  params: Promise<{ txId: string }>;
}) {
  const { txId } = await params;
  const txDetails = await fetchTransactionDetails(txId);

  if (!txDetails) {
    return (
      <div className="container mx-auto p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400">Transaction Not Found</h1>
          <p className="text-gray-400 mt-2">Unable to load transaction details</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Transaction Details</h1>
        <p className="text-gray-400">View complete information about this transaction</p>
      </div>

      <div className="bg-gray-900 rounded-lg p-6 space-y-6">
        {/* Transaction ID */}
        <div className="border-b border-gray-800 pb-4">
          <h2 className="text-sm text-gray-400 mb-2">Transaction ID</h2>
          <div className="flex items-center justify-between">
            <p className="font-mono text-sm break-all text-white">{txDetails.tx_id}</p>
            <Link
              href={`https://explorer.hiro.so/txid/${txDetails.tx_id}?chain=testnet`}
              target="_blank"
              className="ml-4 text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              <ExternalLinkIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Status */}
        <div className="border-b border-gray-800 pb-4">
          <h2 className="text-sm text-gray-400 mb-2">Status</h2>
          <p className={`font-medium ${
            txDetails.tx_status === 'success' ? 'text-green-400' : 'text-red-400'
          }`}>
            {txDetails.tx_status}
          </p>
        </div>

        {/* Block Info */}
        <div className="border-b border-gray-800 pb-4">
          <h2 className="text-sm text-gray-400 mb-2">Block</h2>
          <p className="font-medium text-white">#{txDetails.block_height}</p>
        </div>

        {/* Sender */}
        <div className="border-b border-gray-800 pb-4">
          <h2 className="text-sm text-gray-400 mb-2">From</h2>
          <Link
            href={`/address/${txDetails.sender_address}`}
            className="font-mono text-sm text-blue-400 hover:text-blue-300 break-all"
          >
            {txDetails.sender_address}
          </Link>
        </div>

        {/* Transaction Type Specific Info */}
        {txDetails.tx_type === 'token_transfer' && (
          <>
            <div className="border-b border-gray-800 pb-4">
              <h2 className="text-sm text-gray-400 mb-2">To</h2>
              <Link
                href={`/address/${txDetails.token_transfer.recipient_address}`}
                className="font-mono text-sm text-blue-400 hover:text-blue-300 break-all"
              >
                {txDetails.token_transfer.recipient_address}
              </Link>
            </div>
            <div className="border-b border-gray-800 pb-4">
              <h2 className="text-sm text-gray-400 mb-2">Amount</h2>
              <p className="font-medium">
                {(Number(txDetails.token_transfer.amount) / 1_000_000).toFixed(6)} STX
              </p>
            </div>
          </>
        )}

        {txDetails.tx_type === 'contract_call' && (
          <>
            <div className="border-b border-gray-800 pb-4">
              <h2 className="text-sm text-gray-400 mb-2">Contract</h2>
              <p className="font-mono text-sm text-white break-all">
                {txDetails.contract_call.contract_id}
              </p>
            </div>
            <div className="border-b border-gray-800 pb-4">
              <h2 className="text-sm text-gray-400 mb-2">Function</h2>
              <p className="font-medium text-white">{txDetails.contract_call.function_name}</p>
            </div>
          </>
        )}

        {/* Fee */}
        <div className="border-b border-gray-800 pb-4">
          <h2 className="text-sm text-gray-400 mb-2">Fee</h2>
          <p className="font-medium text-white">
            {(Number(txDetails.fee_rate) / 1_000_000).toFixed(6)} STX
          </p>
        </div>

        {/* Timestamp */}
        <div>
          <h2 className="text-sm text-gray-400 mb-2">Timestamp</h2>
          <p className="font-medium text-white">
            {new Date(txDetails.block_time * 1000).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}