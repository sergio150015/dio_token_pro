const hre = require("hardhat");
require("dotenv").config();

async function main() {
    console.log("🔍 --- DIAGNÓSTICO DE AMBIENTE --- \n");

    const rpcUrl = process.env.SEPOLIA_RPC_URL;
    const privateKey = process.env.PRIVATE_KEY;
    const etherscanKey = process.env.ETHERSCAN_API_KEY;

    console.log(`1. RPC URL Detectada? ${rpcUrl ? "✅ SIM" : "❌ NÃO"}`);
    if (rpcUrl) console.log(`   Valor (parcial): ${rpcUrl.substring(0, 15)}...`);

    console.log(`2. Private Key Detectada? ${privateKey ? "✅ SIM" : "❌ NÃO"}`);
    if (privateKey) {
        console.log(`   Tamanho da chave: ${privateKey.length} caracteres`);
        console.log(`   Começa com 0x? ${privateKey.startsWith("0x") ? "SIM" : "NÃO"}`);
    }

    console.log(`3. Etherscan Key Detectada? ${etherscanKey ? "✅ SIM" : "❌ NÃO"}`);

    if (!privateKey) {
        console.log("\n⚠️  PROBLEMA: Chave privada não encontrada!");
        console.log("   Verifique se você salvou o arquivo .env (Ctrl+S)");
    } else if (privateKey.length < 60) {
        console.log("\n⚠️  PROBLEMA: Chave privada parece curta demais (deve ter ~64 chars)");
    } else {
        console.log("\n✅ Tudo parece correto com as variáveis!");

        try {
            const [deployer] = await hre.ethers.getSigners();
            if (deployer) {
                console.log(`✅ Hardhat conseguiu gerar a conta: ${deployer.address}`);
                const balance = await hre.ethers.provider.getBalance(deployer.address);
                console.log(`💰 Saldo na Sepolia: ${hre.ethers.formatEther(balance)} ETH`);
            } else {
                console.log("❌ Hardhat retornou lista de signers vazia.");
            }
        } catch (error) {
            console.log(`❌ Erro ao conectar com RPC: ${error.message}`);
        }
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
