async function main() {
  const Escrow = await ethers.getContractFactory("LioraEscrow");
  const escrow = await Escrow.deploy();

  await escrow.waitForDeployment();

  console.log("LioraEscrow deployed to:", await escrow.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
