import { ethers } from "hardhat";

async function main() {
  const factory = await ethers.getContractFactory("RecipeProof")
  const contract = await factory.deploy()
  await contract.waitForDeployment()
  console.log("RecipeProof deployed to:", await contract.getAddress())
}

main().catch((e)=>{
  console.error(e); process.exit(1)
})
