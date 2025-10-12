import {
  principalCV,
  uintCV,
  stringAsciiCV,
  fetchCallReadOnlyFunction,
} from "@stacks/transactions";
import { STACKS_TESTNET } from "@stacks/network";
import { Badge, UserStats } from "@/types/regular.dt";

const BADGE_CONTRACT_ADDRESS = "ST30KZS9YJ5BRTM39HMDC0QBF83PXNDSQTK4FFZWJ";
const BADGE_CONTRACT_NAME = "badge";
// const BADGE_CONTRACT_PRINCIPAL = `${BADGE_CONTRACT_ADDRESS}.${BADGE_CONTRACT_NAME}`;

export const AVAILABLE_BADGES: Badge[] = [
  {
    id: "first-tx",
    name: "First Steps",
    description: "Made your first transaction on Stacks",
    requirement: 1,
  },
  {
    id: "active-user",
    name: "Active User",
    description: "Completed 10 transactions on Stacks",
    requirement: 10,
  },
  {
    id: "power-user",
    name: "Power User",
    description: "Completed 50 transactions on Stacks",
    requirement: 50,
  },
];

// export async function getUserBadges(address: string): Promise<string[]> {
//   try {
//     console.log("Fetching user badges for:", address);

//     const result = await fetchCallReadOnlyFunction({
//       contractAddress: BADGE_CONTRACT_ADDRESS,
//       contractName: BADGE_CONTRACT_NAME,
//       functionName: "get-user-badges",
//       functionArgs: [principalCV(address)],
//       senderAddress: BADGE_CONTRACT_ADDRESS,
//       network: STACKS_TESTNET,
//     });

//     if (result.type !== "list") {
//       return [];
//     }

    

//     const badges = (result as any).value
//       .map((item: any) => (item.type === "ascii" ? item.value : null))
//       .filter((badge: string | null) => badge !== null);

//     return badges;
//   } catch (error) {
//     console.error("Error fetching user badges:", error);
//     return [];
//   }
// }

// export async function getUserStats(address: string): Promise<UserStats> {
//   try {
//     console.log("Fetching user stats for:", address);

//     const result = await fetchCallReadOnlyFunction({
//       contractAddress: BADGE_CONTRACT_ADDRESS,
//       contractName: BADGE_CONTRACT_NAME,
//       functionName: "get-user-stats",
//       functionArgs: [principalCV(address)],
//       senderAddress: BADGE_CONTRACT_ADDRESS,
//       network: STACKS_TESTNET,
//     });

//     if (result.type !== "tuple") {
//       return { transactionCount: 0, lastUpdated: 0 };
//     }

//     const data = (result as any).value;
//     const transactionCount = parseInt(data["transaction-count"].value.toString());
//     const lastUpdated = parseInt(data["last-updated"].value.toString());

//     return { transactionCount, lastUpdated };
//   } catch (error) {
//     console.error("Error fetching user stats:", error);
//     return { transactionCount: 0, lastUpdated: 0 };
//   }
// }




// Only showing the fixed functions

export async function getUserBadges(address: string): Promise<string[]> {
  try {
    console.log("Fetching user badges for:", address);

    const result = await fetchCallReadOnlyFunction({
      contractAddress: BADGE_CONTRACT_ADDRESS,
      contractName: BADGE_CONTRACT_NAME,
      functionName: "get-user-badges",
      functionArgs: [principalCV(address)],
      senderAddress: BADGE_CONTRACT_ADDRESS,
      network: STACKS_TESTNET,
    });

    if (result.type !== "list") {
      return [];
    }

    type ListValue = { type: string; value: unknown };
    const badges = (result.value as ListValue[])
      .map((item) => (item.type === "ascii" ? (item.value as string) : null))
      .filter((badge): badge is string => badge !== null);

    return badges;
  } catch (error) {
    console.error("Error fetching user badges:", error);
    return [];
  }
}

export async function getUserStats(address: string): Promise<UserStats> {
  try {
    console.log("Fetching user stats for:", address);

    const result = await fetchCallReadOnlyFunction({
      contractAddress: BADGE_CONTRACT_ADDRESS,
      contractName: BADGE_CONTRACT_NAME,
      functionName: "get-user-stats",
      functionArgs: [principalCV(address)],
      senderAddress: BADGE_CONTRACT_ADDRESS,
      network: STACKS_TESTNET,
    });

    if (result.type !== "tuple") {
      return { transactionCount: 0, lastUpdated: 0 };
    }

    type TupleValue = {
      value: Record<string, { value: { toString(): string } }>;
    };
    const data = (result as TupleValue).value;
    const transactionCount = parseInt(
      data["transaction-count"].value.toString()
    );
    const lastUpdated = parseInt(data["last-updated"].value.toString());

    return { transactionCount, lastUpdated };
  } catch (error) {
    console.error("Error fetching user stats:", error);
    return { transactionCount: 0, lastUpdated: 0 };
  }
}


export async function isEligibleForBadge(
  address: string,
  badgeId: string
): Promise<boolean> {
  try {
    const result = await fetchCallReadOnlyFunction({
      contractAddress: BADGE_CONTRACT_ADDRESS,
      contractName: BADGE_CONTRACT_NAME,
      functionName: "is-eligible",
      functionArgs: [principalCV(address), stringAsciiCV(badgeId)],
      senderAddress: BADGE_CONTRACT_ADDRESS,
      network: STACKS_TESTNET,
    });

    return result.type === "true";
  } catch (error) {
    console.error("Error checking badge eligibility:", error);
    return false;
  }
}

export async function updateUserStats(txCount: number) {
  return {
    contractAddress: BADGE_CONTRACT_ADDRESS,
    contractName: BADGE_CONTRACT_NAME,
    functionName: "update-user-stats",
    functionArgs: [uintCV(txCount)],
  };
}

export async function claimBadge(badgeId: string) {
  return {
    contractAddress: BADGE_CONTRACT_ADDRESS,
    contractName: BADGE_CONTRACT_NAME,
    functionName: "claim-badge",
    functionArgs: [stringAsciiCV(badgeId)],
  };
}