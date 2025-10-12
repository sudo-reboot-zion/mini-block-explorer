
export interface UserData {
  addresses?: {
    stx?: { address: string }[];
  };
}

// Input to our function
export interface FetchAddressTransactionsArgs {
    address: string;
    offset?: number;
}

// Output from our function
export interface FetchAddressTransactionsResponse {
    limit: number;
    offset: number;
    total:number;
    results: Array<{
        tx: Transaction;
        stx_sent: string;
        stx_received: string;
        events: {
            stx: TransactionEvent;
            ft: TransactionEvent;
            nft: TransactionEvent;
        };
    }>;
}

interface BaseTransaction {
    tx_id: string;
    nonce: number;
    sender_address: string;
    block_hash: string;
    parent_block_hash: string;
    block_height: number;
    block_time: number;
    tx_status: string;
    tx_type:
    | "coinbase"
    | "token_transfer"
    | "smart_contract"
    | "contract_call"
    | "poison_microblock"
}


interface CoinbaseTransaction extends BaseTransaction {
    tx_type: "coinbase"
}

interface TokenTransferTransaction extends BaseTransaction {
    tx_type: "token_transfer";
    token_transfer: {
        recipient_address: string;
        amount: string;
    }
}

interface SmartContractTransaction extends BaseTransaction {
    tx_type: "smart_contract";
    smart_contract: {
        clarity_version: number;
        contract_id: string;
    }
}


interface ContractCallTransaction extends BaseTransaction {
    tx_type: "contract_call";
    contract_call: {
        contract_id: string;
        function_name: string;
    }
}


interface PoisonMicroblockTransaction extends BaseTransaction {
    tx_type: "poison_microblock";
}


export type Transaction = CoinbaseTransaction | TokenTransferTransaction | SmartContractTransaction | ContractCallTransaction | PoisonMicroblockTransaction

interface TransactionEvent {
    transfer: number;
    mint: number;
    burn: number;
}


export interface TransactionDetailProps{
    result: FetchAddressTransactionsResponse["results"][number]
}

export type TransactionInformationByType = {
    primaryTitle: string;
    secondaryTitle: string;
    tags: string[]
}


export interface TransactionsListProps {
    address: string;
    transactions: FetchAddressTransactionsResponse
}


export interface Badge {
  id: string;
  name: string;
  description: string;
  requirement: number;
}

export interface UserBadgeData {
  earnedBadges: string[]; 
  stats: {
    transactionCount: number;
    lastUpdated: number;
  };
}

export interface BadgeProgress {
  badge: Badge;
  isEarned: boolean;
  isEligible: boolean; 
  progress: number;
  progressPercentage: number; 
}


export interface BadgeDisplayProps {
  earnedBadgeIds: string[];
}


export interface UserStats {
  transactionCount: number;
  lastUpdated: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  requirement: number;
}