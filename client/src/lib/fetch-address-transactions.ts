import { FetchAddressTransactionsArgs, FetchAddressTransactionsResponse } from "@/types/regular.dt";

export async function fetchAddressTransaction({
  address,
  offset = 0
}: FetchAddressTransactionsArgs): Promise<FetchAddressTransactionsResponse | null> {
  const limit = 20;
  const url = `https://api.testnet.hiro.so/extended/v2/addresses/${address}/transactions?limit=${limit}&offset=${offset}`;
  
  const maxRetries = 3;
  const retryDelay = 1000;

  async function fetchWithRetry(retries = maxRetries): Promise<Response> {
    try {
      console.log(`Fetching transactions from: ${url} (attempt ${maxRetries - retries + 1}/${maxRetries})`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        next: { revalidate: 60 }, 
      });

      console.log('Fetch response:', response.status, response.ok);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response;
    } catch (error) {
      if (retries > 0) {
        console.log(`Fetch failed, retrying in ${retryDelay}ms... (${maxRetries - retries + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
        return fetchWithRetry(retries - 1);
      }
      throw error;
    }
  }

  try {
    const response = await fetchWithRetry();
    const data = await response.json();
    
    console.log('Transaction data received:', {
      total: data.total,
      results: data.results?.length || 0,
      offset: data.offset
    });

    // Validate the response structure
    if (!data.results || !Array.isArray(data.results)) {
      console.error('Invalid response structure:', data);
      return null;
    }

    return data as FetchAddressTransactionsResponse;
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return null;
  }
}

export function abbreviateAddress(address: string) {
  return `${address.substring(0, 5)}....${address.substring(36)}`;
}

export function abbreviateTxnId(txnId: string) {
  return `${txnId.substring(0, 5)}...${txnId.substring(62)}`;
}