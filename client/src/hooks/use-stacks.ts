'use client'

import {
  AppConfig,
  showConnect,
  openContractCall,
  type UserData,
  UserSession,
} from "@stacks/connect";
import { PostConditionMode } from "@stacks/transactions";
import { useEffect, useState } from "react";
import { updateUserStats, claimBadge } from "@/lib/badge-contract";

const appDetails = {
  name: "Stacks Account History",
  icon: "https://cryptologos.cc/logos/stacks-stx-logo.png",
};

const appConfig = new AppConfig(["store_write", "publish_data"]);
const userSession = new UserSession({ appConfig });

export function useStacks() {
  const [userData, setUserData] = useState<UserData | null>(null);

  function connectWallet() {
    showConnect({
      appDetails,
      onFinish: () => {
        window.location.reload();
      },
      userSession,
    });
  }

  function disconnectWallet() {
    userSession.signUserOut();
    setUserData(null);
  }

  async function callUpdateUserStats(txCount: number) {
    try {
      if (!userData) throw new Error("User not connected");
      
      const options = await updateUserStats(txCount);
      
      await openContractCall({
        ...options,
        appDetails,
        onFinish: (data) => {
          console.log("Update stats transaction submitted:", data);
        },
        postConditionMode: PostConditionMode.Allow,
      });
    } catch (_err) {
      const err = _err as Error;
      console.log(err);
      throw err;
    }
  }

  async function callClaimBadge(badgeId: string) {
    try {
      if (!userData) throw new Error("User not connected");
      
      const options = await claimBadge(badgeId);
      
      await openContractCall({
        ...options,
        appDetails,
        onFinish: (data) => {
          console.log("Claim badge transaction submitted:", data);
        },
        postConditionMode: PostConditionMode.Allow,
      });
    } catch (_err) {
      const err = _err as Error;
      console.log(err);
      throw err;
    }
  }

  useEffect(() => {
    if (userSession.isSignInPending()) {
      userSession.handlePendingSignIn().then((userData) => {
        setUserData(userData);
      });
    } else if (userSession.isUserSignedIn()) {
      setUserData(userSession.loadUserData());
    }
  }, []);

  return {
    userData,
    connectWallet,
    disconnectWallet,
    callUpdateUserStats,
    callClaimBadge,
  };
}