import { FetchAddressTransactionsArgs, FetchAddressTransactionsResponse } from "@/types/regular.dt";

export async function fetchAddressTransaction ({address, offset=0}: FetchAddressTransactionsArgs):Promise<FetchAddressTransactionsResponse | null> {
    const url = `https://api.testnet.hiro.so/extended/v2/addresses/${address}/transactions?limit=20&offset=${offset}`;
    
    try {
        console.log('Fetching transactions from:', url);
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
        });

        console.log('Fetch response:', response.status, response.ok);

        if(!response.ok) {
            console.error('Fetch failed with status:', response.status);
            return null;
        }

        const data = await response.json();
        console.log('Transaction data received:', data);
        return data as FetchAddressTransactionsResponse;
    } catch (error) {
        console.error("Error fetching transactions:", error);
        return null; // Just return null, no toast
    }
}

export function abbreviateAddress(address: string) {
    return  `${address.substring(0,5)}....${address.substring(36)}`;
}

export function abbreviateTxnId(txnId:string) {
    return `${txnId.substring(0,5)}...${txnId.substring(62)}`
}