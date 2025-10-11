import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;


describe("Badge System Tests", () => {
  
  describe("User Statistics", () => {
    it("should allow user to update their stats", () => {
      const response = simnet.callPublicFn(
        "badge",  // Changed from "badge-system"
        "update-user-stats",
        [Cl.uint(5)],
        wallet1
      );
      
      expect(response.result).toBeOk(Cl.bool(true));
    });

    it("should reject invalid stats (zero transactions)", () => {
      const response = simnet.callPublicFn(
        "badge",  // Changed
        "update-user-stats",
        [Cl.uint(0)],
        wallet1
      );
      
      expect(response.result).toBeErr(Cl.uint(104));
    });
    
    it("should correctly store and retrieve user stats", () => {
      simnet.callPublicFn(
        "badge",  // Changed
        "update-user-stats",
        [Cl.uint(10)],
        wallet1
      );
      
      const stats = simnet.callReadOnlyFn(
        "badge",  // Changed
        "get-user-stats",
        [Cl.principal(wallet1)],
        wallet1
      );
      
      expect(stats.result).toBeTuple({
        'transaction-count': Cl.uint(10),
        'last-updated': Cl.uint(3)
      });
    });
  });

  describe("Badge Claiming", () => {
    it("should allow user to claim badge when eligible", () => {
      simnet.callPublicFn(
        "badge",  // Changed
        "update-user-stats",
        [Cl.uint(1)],
        wallet1
      );
      
      const response = simnet.callPublicFn(
        "badge",  // Changed
        "claim-badge",
        [Cl.stringAscii("first-tx")],
        wallet1
      );
      
      expect(response.result).toBeOk(Cl.bool(true));
    });

    it("should prevent claiming badge without meeting requirements", () => {
      const response = simnet.callPublicFn(
        "badge",  // Changed
        "claim-badge",
        [Cl.stringAscii("active-user")],
        wallet2
      );
      
      expect(response.result).toBeErr(Cl.uint(104));
    });

    it("should prevent claiming same badge twice", () => {
      simnet.callPublicFn(
        "badge",  // Changed
        "update-user-stats",
        [Cl.uint(10)],
        wallet1
      );
      
      simnet.callPublicFn(
        "badge",  // Changed
        "claim-badge",
        [Cl.stringAscii("active-user")],
        wallet1
      );
      
      const response = simnet.callPublicFn(
        "badge",  // Changed
        "claim-badge",
        [Cl.stringAscii("active-user")],
        wallet1
      );
      
      expect(response.result).toBeErr(Cl.uint(102));
    });
  });

  describe("Badge Information Retrieval", () => {
    it("should retrieve correct badge metadata", () => {
      const badgeInfo = simnet.callReadOnlyFn(
        "badge",  // Changed
        "get-badge-info",
        [Cl.stringAscii("first-tx")],
        wallet1
      );
      
      expect(badgeInfo.result).toBeSome(
        Cl.tuple({
          name: Cl.stringAscii("First Steps"),
          description: Cl.stringAscii("Made your first transaction on Stacks"),
          requirement: Cl.uint(1)
        })
      );
    });

    it("should return none for non-existent badge", () => {
      const badgeInfo = simnet.callReadOnlyFn(
        "badge",  // Changed
        "get-badge-info",
        [Cl.stringAscii("fake-badge")],
        wallet1
      );
      
      expect(badgeInfo.result).toBeNone();
    });

    it("should retrieve user's earned badges", () => {
      simnet.callPublicFn(
        "badge",  // Changed
        "update-user-stats",
        [Cl.uint(1)],
        wallet1
      );
      
      simnet.callPublicFn(
        "badge",  // Changed
        "claim-badge",
        [Cl.stringAscii("first-tx")],
        wallet1
      );
      
      const badges = simnet.callReadOnlyFn(
        "badge",  // Changed
        "get-user-badges",
        [Cl.principal(wallet1)],
        wallet1
      );
      
      expect(badges.result).toBeList([Cl.stringAscii("first-tx")]);
    });

    it("should return empty list for user with no badges", () => {
      const badges = simnet.callReadOnlyFn(
        "badge",  // Changed
        "get-user-badges",
        [Cl.principal(wallet2)],
        wallet2
      );
      
      expect(badges.result).toBeList([]);
    });
  });

  describe("Badge Eligibility", () => {
    it("should correctly identify eligible badges", () => {
      simnet.callPublicFn(
        "badge",  // Changed
        "update-user-stats",
        [Cl.uint(10)],
        wallet1
      );
      
      const isEligible = simnet.callReadOnlyFn(
        "badge",  // Changed
        "is-eligible",
        [Cl.principal(wallet1), Cl.stringAscii("active-user")],
        wallet1
      );
      
      expect(isEligible.result).toBeBool(true);
    });

    it("should return false when user doesn't meet requirements", () => {
      simnet.callPublicFn(
        "badge",  
        "update-user-stats",
        [Cl.uint(5)],
        wallet1
      );
      
      const isEligible = simnet.callReadOnlyFn(
        "badge",  // Changed
        "is-eligible",
        [Cl.principal(wallet1), Cl.stringAscii("power-user")],
        wallet1
      );
      
      expect(isEligible.result).toBeBool(false);
    });

    it("should return false after badge is already claimed", () => {
      simnet.callPublicFn(
        "badge",  // Changed
        "update-user-stats",
        [Cl.uint(1)],
        wallet1
      );
      
      simnet.callPublicFn(
        "badge",  // Changed
        "claim-badge",
        [Cl.stringAscii("first-tx")],
        wallet1
      );
      
      const isEligible = simnet.callReadOnlyFn(
        "badge",  // Changed
        "is-eligible",
        [Cl.principal(wallet1), Cl.stringAscii("first-tx")],
        wallet1
      );
      
      expect(isEligible.result).toBeBool(false);
    });
  });
});