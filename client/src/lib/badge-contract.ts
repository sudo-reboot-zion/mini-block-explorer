import { openContractCall } from "@stacks/connect";
import { 
  uintCV, 
  stringAsciiCV, 
  principalCV,
  PostConditionMode,
  fetchCallReadOnlyFunction,
  cvToValue,
  serializeCV,
} from "@stacks/transactions";
import { STACKS_TESTNET } from "@stacks/network";
import { Badge } from "@/types/regular.dt";
import type { UserSession } from "@stacks/connect";

const CONTRACT_ADDRESS = "ST30KZS9YJ5BRTM39HMDC0QBF83PXNDSQTK4FFZWJ"; 
const CONTRACT_NAME = "badge";
const network = STACKS_TESTNET;

export const AVAILABLE_BADGES: Badge[] = [
  {
    id: "first-tx",
    name: "First Steps",
    description: "Made your first transaction on Stacks",
    requirement: 1
  },
  {
    id: "active-user",
    name: "Active User",
    description: "Completed 10 transactions on Stacks",
    requirement: 10
  },
  {
    id: "power-user",
    name: "Power User",
    description: "Completed 50 transactions on Stacks",
    requirement: 50
  }
];

// Get user's earned badges
export async function getUserBadges(address: string): Promise<string[]> {
    try {
        const result = await fetchCallReadOnlyFunction({
            contractAddress: CONTRACT_ADDRESS,
            contractName: CONTRACT_NAME,
            functionName: "get-user-badges",
            functionArgs: [principalCV(address)],
            network,
            senderAddress: address
        })

        const badges = cvToValue(result);
        return badges.value || [];
    } catch (error) {
        return []
    }
}

// Get user statistics (transaction count)
export async function getUserStats(address: string) : Promise<{
    transactionCount: number;
    lastUpdated: number;
}> {
    try {
        const result = await fetchCallReadOnlyFunction({
            contractAddress: CONTRACT_ADDRESS,
            contractName: CONTRACT_NAME,
            functionName: "get-user-stats",
            functionArgs: [principalCV(address)],
            network,
            senderAddress: address,
        })
        const stats = cvToValue(result);
        return {
            transactionCount: Number(stats.value["transaction-count"]?.value || 0),
            lastUpdated: Number(stats.value["last-update"]?.value || 0)
        }
    } catch (error) {
        return {transactionCount: 0, lastUpdated: 0}
    }
}

export async function isEligibleForBadge(
  address: string, 
  badgeId: string
): Promise<boolean> {
  try {
    const result = await fetchCallReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: "is-eligible",
      functionArgs: [principalCV(address), stringAsciiCV(badgeId)],
      network,
      senderAddress: address,
    });

    return cvToValue(result).value === true;
  } catch (error) {
    console.error("Error checking eligibility:", error);
    return false;
  }
}

// Check if Leather wallet is available
function getLeatherProvider() {
  if (typeof window === 'undefined') return null;
  return (window as any).LeatherProvider || null;
}

// Update user stats - SIMPLIFIED VERSION
export async function updateUserStats(txCount: number, userSession: UserSession) {
  console.log('📝 Starting updateUserStats with count:', txCount);
  
  if (!userSession.isUserSignedIn()) {
    throw new Error("Please connect your wallet first");
  }
  
  console.log('🚀 Using simple openContractCall...');
  
  // Simple approach - just call openContractCall and let it handle everything
  return new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("No wallet response. Please ensure your wallet extension is unlocked."));
    }, 5000);
    
    try {
      openContractCall({
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName: "update-user-stats",
        functionArgs: [uintCV(txCount)],
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          clearTimeout(timeout);
          console.log("✅ Transaction submitted:", data);
          resolve();
        },
        onCancel: () => {
          clearTimeout(timeout);
          console.log("❌ User cancelled");
          reject(new Error("User cancelled the transaction"));
        },
      });
      
      console.log('⏳ Called openContractCall');
    } catch (error) {
      clearTimeout(timeout);
      console.error('💥 Error:', error);
      reject(error);
    }
  });
}

// Claim badge
export async function claimBadge(badgeId: string, userSession: UserSession) {
  console.log('🎯 Starting claimBadge for:', badgeId);
  
  if (!userSession.isUserSignedIn()) {
    throw new Error("Please connect your wallet first");
  }
  
  console.log('🚀 Calling openContractCall (auto-detect wallet)...');
  
  return new Promise<void>((resolve, reject) => {
    try {
      openContractCall({
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName: "claim-badge",
        functionArgs: [stringAsciiCV(badgeId)],
        network,
        postConditionMode: PostConditionMode.Allow,
        onFinish: (data: any) => {
          console.log("✅ Badge claimed:", data);
          resolve();
        },
        onCancel: () => {
          console.log("❌ User cancelled");
          reject(new Error("User cancelled"));
        },
      });
    } catch (error) {
      console.error('💥 Error:', error);
      reject(error);
    }
  });
}

// Call contract using Leather Provider directly
async function callContractWithLeather(
  contractAddress: string,
  contractName: string,
  functionName: string,
  functionArgs: any[]
): Promise<void> {
  const leather = getLeatherProvider();
  if (!leather) {
    throw new Error("Leather wallet not found");
  }

  console.log('🚀 Calling Leather with stx_callContract RPC...');
  
  try {
    // Use the standard JSON-RPC method that Leather supports
    
    const result = await leather.request('stx_callContract', {
      contract: `${contractAddress}.${contractName}`,
      function: functionName,
      arguments: functionArgs.map(arg => {
        // Convert Clarity Value to Leather's expected format
        if (arg.type === 'uint') {
          return arg.value.toString();
        } else if (arg.type === 'string-ascii') {
          return arg.data;
        } else if (arg.type === 'principal') {
          return arg.address;
        }
        return arg;
      }),
      network: 'testnet',
    });
    
    console.log('✅ Leather result:', result);
    return Promise.resolve();
  } catch (error: any) {
    console.error('❌ Leather error:', error);
    
    // Handle user cancellation
    if (error.code === 4001 || error.message?.includes('User rejected')) {
      throw new Error('User cancelled the transaction');
    }
    
    throw error;
  }
}

// Call contract using Stacks Connect (Hiro Wallet)
function callContractWithStacksConnect(
  contractAddress: string,
  contractName: string,
  functionName: string,
  functionArgs: any[],
  userSession: UserSession
): Promise<void> {
  console.log('🚀 Calling openContractCall...');
  
  return new Promise<void>((resolve, reject) => {
    openContractCall({
      contractAddress,
      contractName,
      functionName,
      functionArgs,
      network,
      postConditionMode: PostConditionMode.Allow,
      userSession,
      onFinish: (data) => {
        console.log("✅ Transaction submitted:", data);
        resolve();
      },
      onCancel: () => {
        console.log("❌ User cancelled");
        reject(new Error("User cancelled the transaction"));
      },
    });
  });
}