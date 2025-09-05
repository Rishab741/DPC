import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

// This module deploys the ProfileRegistry contract.
const ProfileRegistryModule = buildModule("ProfileRegistryModule", (m) => {
  // Deploy the contract. It has no constructor arguments.
  const profileRegistry = m.contract("ProfileRegistry");

  // Return the deployed contract instance so it can be used by other modules or tests.
  return { profileRegistry };
});

export default ProfileRegistryModule;
