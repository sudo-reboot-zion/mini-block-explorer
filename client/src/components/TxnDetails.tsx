import { abbreviateAddress, abbreviateTxnId } from "@/lib/fetch-address-transactions";
import { Transaction, TransactionDetailProps, TransactionInformationByType } from "@/types/regular.dt";
import {
    ActivityIcon,
    ArrowLeftRightIcon,
    BlocksIcon,
    CodeSquareIcon,
    FunctionSquareIcon,
    type LucideIcon
} from "lucide-react"
import Link from 'next/link'


const TxTypeIcon: Record<Transaction["tx_type"], LucideIcon>={
    coinbase: BlocksIcon,
    token_transfer: ArrowLeftRightIcon,
    smart_contract: CodeSquareIcon,
    contract_call: FunctionSquareIcon,
    poison_microblock: ActivityIcon
}

function getTransactionInformationByType(
    result: TransactionDetailProps["result"]
): TransactionInformationByType {
    if (result.tx.tx_type === "coinbase") {
        return {
            primaryTitle: `Block #${result.tx.block_height}`,
            secondaryTitle: "",
            tags: ["Coinbase"]
        }
    }

    if(result.tx.tx_type === "token_transfer") {
        return {
            primaryTitle: `Transfer ${(
                Number.parseFloat(result.tx.token_transfer.amount) / 1_000_000
            ).toFixed(2)} STX`,
            secondaryTitle: "",
            tags: ["Token Transfer"]
        }
    }

    if (result.tx.tx_type === 'smart_contract') {
        return {
            primaryTitle: result.tx.smart_contract.contract_id,
            secondaryTitle: "",
            tags: ["Contract Deployment"]
        };
    }

    if (result.tx.tx_type === 'contract_call') {
        return {
            primaryTitle: result.tx.contract_call.function_name,
            secondaryTitle: result.tx.contract_call.contract_id.split(".")[1],
            tags: ["Contract call"]
        }
    }

    if (result.tx.tx_type === "poison_microblock") {
        return {
            primaryTitle: "Microblock",
            secondaryTitle: "",
            tags: ["Microblock"],
        };
    }

    return {
        primaryTitle: "",
        secondaryTitle: "",
        tags: []
    }
}



export function TransactionDetail({ result }: TransactionDetailProps) {
  const Icon = TxTypeIcon[result.tx.tx_type];
  const { primaryTitle, secondaryTitle, tags } =
    getTransactionInformationByType(result);

  return (
    <Link 
      href={`/transaction/${result.tx.tx_id}`}
      className="flex items-center p-4 border-l-2 border-transparent hover:border-blue-500 hover:bg-gray-900/50 transition-all justify-between cursor-pointer"
    >
      <div className="flex items-center gap-4">
        <Icon className="h-10 w-10 rounded-full p-2 border border-gray-700" />

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">{primaryTitle}</span>
            {secondaryTitle && (
              <span className="text-gray-500">({secondaryTitle})</span>
            )}
          </div>
          <div className="flex items-center gap-1 font-bold text-xs text-gray-500">
            {tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
            <span>•</span>
            <span className="font-normal">
              By{" "}
              <span
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                className="hover:underline hover:text-blue-400 transition-all cursor-pointer"
              >{`${abbreviateAddress(result.tx.sender_address)}`}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <span>{abbreviateTxnId(result.tx.tx_id)}</span>
          <span>•</span>
          <span suppressHydrationWarning>
            {new Date(result.tx.block_time * 1000).toLocaleTimeString()}
          </span>
        </div>

        <div className="flex items-center gap-1 font-bold text-xs text-gray-500">
          <span>Block #{result.tx.block_height}</span>
          <span>•</span>
          <span>Nonce {result.tx.nonce}</span>
        </div>
      </div>
    </Link>
  );
}