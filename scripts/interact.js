const hre = require("hardhat");

async function main() {
    const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    const DIOToken = await hre.ethers.getContractFactory("DIOToken");
    const token = await DIOToken.attach(contractAddress);

    console.log("🔍 --- INICIANDO TOUR DE INTERAÇÃO --- \n");

    // 1. Dados Básicos
    const name = await token.name();
    const symbol = await token.symbol();
    const totalSupply = await token.totalSupply();
    console.log(`📌 Token: ${name} (${symbol})`);
    console.log(`📊 Supply Total: ${hre.ethers.formatEther(totalSupply)} ${symbol}`);

    // 2. Contas
    const [owner, addr1] = await hre.ethers.getSigners();
    console.log(`\n👨‍💼 Owner: ${owner.address}`);
    console.log(`👤 Usuário Teste: ${addr1.address}`);

    // 3. Saldo Inicial
    let balanceOwner = await token.balanceOf(owner.address);
    console.log(`💰 Saldo Inicial Owner: ${hre.ethers.formatEther(balanceOwner)} ${symbol}`);

    // 4. MINTING (Criação)
    console.log(`\n✨ Mintando 5.000 tokens para Usuário Teste...`);
    const mintTx = await token.mint(addr1.address, hre.ethers.parseEther("5000"));
    await mintTx.wait();

    let balanceAddr1 = await token.balanceOf(addr1.address);
    console.log(`✅ Saldo Usuário Teste: ${hre.ethers.formatEther(balanceAddr1)} ${symbol}`);

    // 5. TRANSFERÊNCIA
    console.log(`\n💸 Transferindo 1.000 tokens do Usuário Teste de volta para o Owner...`);
    const transferTx = await token.connect(addr1).transfer(owner.address, hre.ethers.parseEther("1000"));
    await transferTx.wait();
    console.log(`✅ Transferência concluída!`);

    // 6. BURNING (Queima)
    console.log(`\n🔥 Queimando 500 tokens da conta do Owner (Deflação)...`);
    const burnTx = await token.burn(hre.ethers.parseEther("500"));
    await burnTx.wait();

    const newTotalSupply = await token.totalSupply();
    console.log(`📊 Novo Supply Total: ${hre.ethers.formatEther(newTotalSupply)} ${symbol}`);

    console.log("\n✅ --- TOUR FINALIZADO COM SUCESSO ---");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
