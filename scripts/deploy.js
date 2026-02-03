const hre = require("hardhat");

async function main() {
    console.log("🚀 Iniciando deploy do DIOToken...\n");

    const [deployer] = await hre.ethers.getSigners();
    console.log(`📍 Deploying com a conta: ${deployer.address}`);
    console.log(`💰 Saldo: ${hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address))} ETH\n`);

    const DIOToken = await hre.ethers.getContractFactory("DIOToken");
    console.log("⏳ Deploying DIOToken...");

    const token = await DIOToken.deploy(deployer.address);
    await token.waitForDeployment();

    const contractAddress = await token.getAddress();
    console.log(`✅ DIOToken deployed to: ${contractAddress}\n`);

    console.log("📊 Informações do Token:");
    console.log(`   Nome: ${await token.name()}`);
    console.log(`   Símbolo: ${await token.symbol()}`);
    console.log(`   Decimais: ${await token.decimals()}`);
    console.log(`   Supply Inicial: ${hre.ethers.formatEther(await token.totalSupply())} DIOP`);
    console.log(`   Max Supply: ${hre.ethers.formatEther(await token.MAX_SUPPLY())} DIOP`);
    console.log(`   Owner: ${await token.owner()}\n`);

    if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
        console.log("⏳ Aguardando 6 confirmações para verificação...");
        await token.deploymentTransaction().wait(6);

        console.log("🔍 Verificando contrato no Etherscan...");
        try {
            await hre.run("verify:verify", {
                address: contractAddress,
                constructorArguments: [deployer.address],
            });
            console.log("✅ Contrato verificado com sucesso!");
        } catch (error) {
            console.log("⚠️  Erro na verificação:", error.message);
        }
    }

    console.log("\n📝 Comandos úteis:");
    console.log(`   Verificar no Etherscan: npx hardhat verify --network ${hre.network.name} ${contractAddress} ${deployer.address}`);
    console.log(`   Interagir: npx hardhat console --network ${hre.network.name}`);

    return contractAddress;
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
