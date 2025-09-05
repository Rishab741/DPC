import type { HardhatUserConfig } from "hardhat/config";
import { configVariable } from "hardhat/config";
import "@nomicfoundation/hardhat-ignition";
import "@nomicfoundation/hardhat-toolbox-viem";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Add the standard hardhat network
    hardhat: {
      type: "http",
      url: "http://localhost:8545",
      chainId: 31337,
    },
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type:"http",
      url: configVariable("SEPOLIA_RPC_URL") || "",
      accounts: configVariable("SEPOLIA_PRIVATE_KEY") 
        ? [configVariable("SEPOLIA_PRIVATE_KEY")] 
        : [],
    },
  },
};

export default config;