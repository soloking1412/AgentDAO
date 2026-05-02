require("dotenv/config");
const hre = require("hardhat");
const { mkdirSync, writeFileSync } = require("node:fs");
const { dirname, join } = require("node:path");

async function main() {
  const { ethers } = hre;
  const treasuryEnv = process.env.TREASURY_ADDRESS ?? process.env.DEPLOYER_AS_TREASURY;
  const [deployer] = await ethers.getSigners();
  const treasury =
    treasuryEnv && treasuryEnv.length > 0 ? treasuryEnv : (await deployer.getAddress());

  const AgentDAO = await ethers.getContractFactory("AgentDAO");
  const dao = await AgentDAO.deploy(treasury);
  await dao.waitForDeployment();
  const address = await dao.getAddress();

  const receipt = await dao.deploymentTransaction()?.wait();
  const blockNumber = receipt?.blockNumber ?? 0;
  const net = await ethers.provider.getNetwork();
  const chainId = Number(process.env.ZG_CHAIN_ID ?? net.chainId);

  const artifactPath = join(process.cwd(), "deployments", "0g-testnet.json");
  mkdirSync(dirname(artifactPath), { recursive: true });
  const payload = {
    network: "0gTestnet",
    chainId,
    address,
    blockNumber,
    treasury,
    deployedAt: new Date().toISOString(),
  };
  writeFileSync(artifactPath, `${JSON.stringify(payload, null, 2)}\n`);

  console.log("AgentDAO:", address);
  console.log("Treasury:", treasury);
  console.log("Wrote", artifactPath);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
