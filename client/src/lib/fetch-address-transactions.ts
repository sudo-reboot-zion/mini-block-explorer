import { FetchAddressTransactionsArgs, FetchAddressTransactionsResponse } from "@/types/regular.dt";

export async function fetchAddressTransaction ({address, offset=0}: FetchAddressTransactionsArgs):Promise<FetchAddressTransactionsResponse> {

    const url = `https://api.hiro.so/extended/v2/addresses/${address}/transactions?limit=20&offset=${offset}`;
    const response = await fetch(url);

    if(!response.ok) {
        throw new Error ("Failed to fetch address transaction")
    }

    const data = await response.json()
    return data as FetchAddressTransactionsResponse;
}

export function abbreviateAddress(address: string) {
    return  `${address.substring(0,5)}....${address.substring(36)}`;
}

export function abbreviateTxnId(txnId:string) {
    return `${txnId.substring(0,5)}...${txnId.substring(62)}`
}