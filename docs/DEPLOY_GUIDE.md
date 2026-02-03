# 🚀 Guia Completo de Deploy - DIO Token Professional

Este guia documenta o processo completo de deploy do token DIOP na rede Sepolia Testnet.

---

## 📋 Índice

1. [Pré-requisitos](#1-pré-requisitos)
2. [Configuração de APIs](#2-configuração-de-apis)
3. [Obtendo ETH de Teste](#3-obtendo-eth-de-teste)
4. [Deploy na Sepolia](#4-deploy-na-sepolia)
5. [Verificação no Etherscan](#5-verificação-no-etherscan)
6. [Informações do Deploy](#6-informações-do-deploy)

---

## 1. Pré-requisitos

- ✅ Node.js v18+
- ✅ MetaMask configurado
- ✅ Conta no Alchemy ou Infura
- ✅ Conta no Etherscan

---

## 2. Configuração de APIs

### 2.1 Alchemy (Recomendado)

1. Acesse [alchemy.com](https://www.alchemy.com/) e crie uma conta
2. Crie um novo App:
   - **Name**: DIO Token Pro
   - **Chain**: Ethereum
   - **Network**: Sepolia
3. Copie a **API Key** ou **HTTPS URL**

### 2.2 Etherscan API

1. Acesse [etherscan.io](https://etherscan.io/) e crie uma conta
2. Vá em **API Keys** → **Add**
3. Copie a **API Key Token**

### 2.3 Configurar .env

```bash
# Copie o arquivo de exemplo
cp .env.example .env
```

Edite o `.env` com suas chaves:

```env
# Alchemy RPC URL para Sepolia
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/SUA_API_KEY_AQUI

# Private Key da sua carteira MetaMask (SEM o 0x)
# ⚠️ USE UMA CARTEIRA DE DESENVOLVIMENTO, NÃO SUA CARTEIRA PRINCIPAL!
PRIVATE_KEY=sua_private_key_aqui

# API Key do Etherscan para verificação
ETHERSCAN_API_KEY=sua_etherscan_api_key_aqui
```

> ⚠️ **IMPORTANTE**: Nunca compartilhe sua private key! Use uma carteira dedicada para testes.

---

## 3. Obtendo ETH de Teste

Você precisa de SepoliaETH para pagar o gas do deploy. É gratuito!

### Faucets Disponíveis:

| Faucet | URL | Requisitos |
|--------|-----|------------|
| **Alchemy Faucet** | [sepoliafaucet.com](https://sepoliafaucet.com/) | Conta Alchemy |
| **Infura Faucet** | [infura.io/faucet](https://www.infura.io/faucet/sepolia) | Conta Infura |
| **Google Cloud Faucet** | [cloud.google.com/web3/faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) | Conta Google |
| **QuickNode Faucet** | [faucet.quicknode.com](https://faucet.quicknode.com/ethereum/sepolia) | Conta QuickNode |

### Verificar Saldo:

```bash
# Após receber ETH, verifique executando:
npx hardhat run --network sepolia -e "
const [signer] = await ethers.getSigners();
console.log('Address:', signer.address);
console.log('Balance:', ethers.formatEther(await ethers.provider.getBalance(signer.address)), 'ETH');
"
```

---

## 4. Deploy na Sepolia

### 4.1 Compilar Contratos

```bash
npm run compile
```

Saída esperada:
```
Compiled 7 Solidity files successfully
```

### 4.2 Executar Deploy

```bash
npm run deploy:sepolia
```

Saída esperada:
```
🚀 Iniciando deploy do DIOToken...

📍 Deploying com a conta: 0xSeuEndereço
💰 Saldo: 0.5 ETH

⏳ Deploying DIOToken...
✅ DIOToken deployed to: 0xENDERECO_DO_CONTRATO

📊 Informações do Token:
   Nome: DIO Token Professional
   Símbolo: DIOP
   Decimais: 18
   Supply Inicial: 100000000.0 DIOP
   Max Supply: 1000000000.0 DIOP
   Owner: 0xSeuEndereço

⏳ Aguardando 6 confirmações para verificação...
🔍 Verificando contrato no Etherscan...
✅ Contrato verificado com sucesso!
```

---

## 5. Verificação no Etherscan

A verificação é feita automaticamente pelo script de deploy. Se falhar, você pode verificar manualmente:

```bash
npx hardhat verify --network sepolia ENDERECO_CONTRATO ENDERECO_OWNER
```

### O que a verificação permite:

- ✅ Código-fonte visível publicamente
- ✅ Qualquer pessoa pode ler e auditar
- ✅ Interface de interação no Etherscan (Read/Write Contract)
- ✅ Credibilidade profissional

---

## 6. Informações do Deploy

> 📝 **Preencha esta seção após o deploy bem-sucedido**

### Dados do Contrato
 
 | Campo | Valor |
 |-------|-------|
 | **Network** | Sepolia Testnet |
 | **Contract Address** | `0x4dA77Bc148B639E51ba63642217834C84b1bBc45` |
 | **Transaction Hash** | *Verifique no output do console ou Etherscan* |
 | **Block Number** | *Verifique no Etherscan* |
 | **Deploy Date** | 03/02/2026 |
 | **Deployer Address** | `0x112b08CA97b7C1367aAbA4E64e1578FfFee613fE` |
 
 ### Links Importantes
 
 - 🔗 **Etherscan**: `https://sepolia.etherscan.io/address/0x4dA77Bc148B639E51ba63642217834C84b1bBc45`
 - 🔗 **Token Tracker**: `https://sepolia.etherscan.io/token/0x4dA77Bc148B639E51ba63642217834C84b1bBc45`
 - 🔗 **Verificação**: `https://sepolia.etherscan.io/address/0x4dA77Bc148B639E51ba63642217834C84b1bBc45#code`

### Screenshots

> Adicione screenshots na pasta `docs/screenshots/` após o deploy

- [ ] Screenshot do Etherscan mostrando o contrato
- [ ] Screenshot da transação de deploy
- [ ] Screenshot do código verificado
- [ ] Screenshot de uma transferência de teste

---

## 🔧 Troubleshooting

### Erro: "insufficient funds"
- Obtenha mais ETH de teste nos faucets listados acima

### Erro: "nonce too low"
- Aguarde a transação anterior confirmar ou aumente o nonce

### Erro: "Already Verified"
- O contrato já foi verificado anteriormente (isso é bom!)

### Erro: "Invalid API Key"
- Verifique se a ETHERSCAN_API_KEY está correta no .env

---

## ✅ Checklist de Deploy

- [ ] APIs configuradas (Alchemy + Etherscan)
- [ ] ETH de teste obtido
- [ ] .env configurado corretamente
- [ ] Contrato compilado sem erros
- [ ] Deploy executado com sucesso
- [ ] Contrato verificado no Etherscan
- [ ] Informações documentadas acima
- [ ] Screenshots salvos

---

<p align="center">
  <b>DIO Token Professional - Bootcamp DIO Blockchain</b><br>
  Deploy realizado por Sérgio
</p>
