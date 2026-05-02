require("dotenv/config");
const hre = require("hardhat");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

async function main() {
  const { ethers } = hre;
  const [owner] = await ethers.getSigners();
  const agentAddr = process.env.AGENT_ADDR ?? owner.address;
  const depPath = join(process.cwd(), "deployments", "0g-testnet.json");
  const { address } = JSON.parse(readFileSync(depPath, "utf8"));
  const dao = await ethers.getContractAt("AgentDAO", address);
  const tx = await dao.registerAgent(agentAddr);
  await tx.wait();
  console.log("registered agent", agentAddr, "on", address);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
