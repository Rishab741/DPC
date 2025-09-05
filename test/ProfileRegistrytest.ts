// SPDX-License-Identifier: MIT

import { beforeEach, test, describe } from "node:test";
import assert from "node:assert";
import { network} from "hardhat";
import type { GetContractReturnType, WalletClient } from "@nomicfoundation/hardhat-viem/types";

// Use a default import for the JSON artifact
import ProfileRegistryJSON from "../artifacts/contracts/ProfileRegistry.sol/ProfileRegistry.json";
import ProfileRegistryModule from "../ignition/modules/ProfileRegistryModule.js";

describe("ProfileRegistry", () => {
  let profileRegistry: GetContractReturnType<typeof ProfileRegistryJSON.abi>;
  let publicClient: any;
  let owner: WalletClient, addr1: WalletClient, addr2: WalletClient;
  let ownerAddress: `0x${string}`, addr1Address: `0x${string}`;

  // Dummy data for tests
  const initialIpfsCID = "QmXg9Pp2ytZ14xgmQjPyLsdk2JUcg1dagN4DtSWsXAFbZY";
  const initialMetadata = ["Solidity", "React", "DeFi"];
  const updatedIpfsCID = "QmWJ3aZ6s5s9bFf8Z4F4c7E5v1b2a3d4e5f6g7h8i9j0";
  const updatedMetadata = ["Viem", "TypeScript"];

  async function deployProfileRegistryFixture() {
    // Connect to the network and get viem instance
    const { viem } = await network.connect({
      network: "hardhat",
      chainType: "hardhat",
    });
    
    const [owner, addr1, addr2] = await viem.getWalletClients();
    const publicClient = await viem.getPublicClient();
    
    // Use hre.ignition directly for deployment
    const { ignition } = await network.connect();
    const { profileRegistry } = await ignition.deploy(ProfileRegistryModule);
    
    
    return { profileRegistry, publicClient, owner, addr1, addr2 };
  }

  beforeEach(async () => {
    const { networkHelpers } = await network.connect();
    const fixtures = await networkHelpers.loadFixture(deployProfileRegistryFixture);
    profileRegistry = fixtures.profileRegistry;
    publicClient = fixtures.publicClient;
    owner = fixtures.owner;
    addr1 = fixtures.addr1;
    addr2 = fixtures.addr2;
    ownerAddress = owner.account.address;
    addr1Address = addr1.account.address;
  });

  describe("Deployment", () => {
    test("Should deploy successfully with a valid address", () => {
      assert.ok(profileRegistry.address, "Contract should have an address");
      assert.strictEqual(profileRegistry.address.length, 42);
      assert.ok(profileRegistry.address.startsWith("0x"));
    });
  });

  describe("createProfile", () => {
    test("Should allow a user to create a profile", async () => {
      const txHash = await profileRegistry.write.createProfile([initialIpfsCID, initialMetadata], {
        account: addr1.account,
      });

      const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
      assert.strictEqual(receipt.status, "success");

      const profile: any = await profileRegistry.read.profiles([addr1Address]);
      
      assert.strictEqual(profile[0], addr1Address, "Owner address should match");
      assert.strictEqual(profile[1], initialIpfsCID, "IPFS CID should match");
      assert.deepStrictEqual(profile[2], initialMetadata, "Metadata tags should match");
    });

    test("Should fail if a user tries to create a profile that already exists", async () => {
      await profileRegistry.write.createProfile([initialIpfsCID, initialMetadata], {
        account: addr1.account,
      });

      await assert.rejects(
        profileRegistry.write.createProfile(["anotherCID", ["tag"]], {
          account: addr1.account,
        }),
        (err: any) => err.message.includes("Profile already exists, use updateProfile instead"),
        "Transaction should have reverted with the correct message."
      );
    });
  });

  describe("updateProfile", () => {
    beforeEach(async () => {
      await profileRegistry.write.createProfile([initialIpfsCID, initialMetadata], {
        account: addr1.account,
      });
    });

    test("Should allow the owner to update their profile", async () => {
      await profileRegistry.write.updateProfile([updatedIpfsCID, updatedMetadata], {
        account: addr1.account,
      });

      const updatedProfile = await profileRegistry.read.profiles([addr1Address]) as [string, string, string];
      
      assert.strictEqual(updatedProfile[1], updatedIpfsCID, "IPFS CID should be updated");
      assert.deepStrictEqual(updatedProfile[2], updatedMetadata, "Metadata should be updated");
    });

    test("Should fail if another user tries to update the profile", async () => {
      await assert.rejects(
        profileRegistry.write.updateProfile([updatedIpfsCID, updatedMetadata], {
          account: addr2.account,
        }),
        (err: any) => err.cause.name === "ContractFunctionRevertedError" &&
                     err.cause.reason === "NotProfileOwner",
        "Transaction should have reverted with NotProfileOwner custom error."
      );
    });
  });

  describe("profileExists", () => {
    test("Should return true for an existing profile", async () => {
      await profileRegistry.write.createProfile([initialIpfsCID, initialMetadata], {
        account: addr1.account,
      });
      const exists = await profileRegistry.read.profileExists([addr1Address]);
      assert.strictEqual(exists, true);
    });

    test("Should return false for a non-existent profile", async () => {
      const exists = await profileRegistry.read.profileExists([addr2.account.address]);
      assert.strictEqual(exists, false);
    });
  });
});