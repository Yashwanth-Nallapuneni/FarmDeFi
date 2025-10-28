const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying FarmDeFi contracts...\n");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());
  console.log();

  // Deploy CreditScore contract
  console.log("📊 Deploying CreditScore contract...");
  const CreditScore = await hre.ethers.getContractFactory("CreditScore");
  const creditScore = await CreditScore.deploy();
  await creditScore.waitForDeployment();
  const creditScoreAddress = await creditScore.getAddress();
  console.log("✅ CreditScore deployed to:", creditScoreAddress);
  console.log();

  // Deploy FarmerLending contract
  console.log("🌾 Deploying FarmerLending contract...");
  const FarmerLending = await hre.ethers.getContractFactory("FarmerLending");
  const farmerLending = await FarmerLending.deploy();
  await farmerLending.waitForDeployment();
  const farmerLendingAddress = await farmerLending.getAddress();
  console.log("✅ FarmerLending deployed to:", farmerLendingAddress);
  console.log();

  // Authorize FarmerLending contract in CreditScore
  console.log("🔗 Authorizing FarmerLending contract in CreditScore...");
  await creditScore.authorizeContract(farmerLendingAddress);
  console.log("✅ Authorization complete");
  console.log();

  // Save contract addresses and ABIs
  const deploymentInfo = {
    network: hre.network.name,
    contracts: {
      FarmerLending: {
        address: farmerLendingAddress,
      },
      CreditScore: {
        address: creditScoreAddress,
      }
    },
    deployer: deployer.address,
    deployedAt: new Date().toISOString()
  };

  // Create client config directory if it doesn't exist
  const configDir = path.join(__dirname, "../client/src/contracts");
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  // Write deployment info
  fs.writeFileSync(
    path.join(configDir, "deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Copy ABIs
  const artifactsDir = path.join(__dirname, "../artifacts/contracts");
  
  const farmerLendingArtifact = require(path.join(artifactsDir, "FarmerLending.sol/FarmerLending.json"));
  fs.writeFileSync(
    path.join(configDir, "FarmerLending.json"),
    JSON.stringify(farmerLendingArtifact.abi, null, 2)
  );

  const creditScoreArtifact = require(path.join(artifactsDir, "CreditScore.sol/CreditScore.json"));
  fs.writeFileSync(
    path.join(configDir, "CreditScore.json"),
    JSON.stringify(creditScoreArtifact.abi, null, 2)
  );

  console.log("📝 Contract ABIs and addresses saved to client/src/contracts/");
  console.log();
  console.log("🎉 Deployment complete!");
  console.log("═══════════════════════════════════════════════════════");
  console.log("FarmerLending:", farmerLendingAddress);
  console.log("CreditScore:  ", creditScoreAddress);
  console.log("═══════════════════════════════════════════════════════");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

