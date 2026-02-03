const { expect } = require("chai");
const hre = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

const { ethers } = hre;

describe("DIOToken - Suite Completa de Testes", function () {

    async function deployDIOTokenFixture() {
        const [owner, addr1, addr2, addr3] = await ethers.getSigners();
        const DIOToken = await ethers.getContractFactory("DIOToken");
        const token = await DIOToken.deploy(owner.address);
        return { token, owner, addr1, addr2, addr3 };
    }

    describe("Deployment", function () {
        it("Deve configurar o owner correto", async function () {
            const { token, owner } = await loadFixture(deployDIOTokenFixture);
            expect(await token.owner()).to.equal(owner.address);
        });

        it("Deve mintar supply inicial para owner", async function () {
            const { token, owner } = await loadFixture(deployDIOTokenFixture);
            const initialSupply = ethers.parseEther("100000000");
            expect(await token.balanceOf(owner.address)).to.equal(initialSupply);
        });

        it("Deve ter nome e símbolo corretos", async function () {
            const { token } = await loadFixture(deployDIOTokenFixture);
            expect(await token.name()).to.equal("DIO Token Professional");
            expect(await token.symbol()).to.equal("DIOP");
        });

        it("Deve ter 18 decimais", async function () {
            const { token } = await loadFixture(deployDIOTokenFixture);
            expect(await token.decimals()).to.equal(18);
        });
    });

    describe("Minting", function () {
        it("Owner deve conseguir mintar tokens", async function () {
            const { token, owner, addr1 } = await loadFixture(deployDIOTokenFixture);
            const mintAmount = ethers.parseEther("1000");

            await expect(token.mint(addr1.address, mintAmount))
                .to.emit(token, "TokensMinted")
                .withArgs(addr1.address, mintAmount);

            expect(await token.balanceOf(addr1.address)).to.equal(mintAmount);
        });

        it("Não-owner NÃO deve conseguir mintar", async function () {
            const { token, addr1 } = await loadFixture(deployDIOTokenFixture);
            const mintAmount = ethers.parseEther("1000");

            await expect(
                token.connect(addr1).mint(addr1.address, mintAmount)
            ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
        });

        it("Não deve permitir mint acima do MAX_SUPPLY", async function () {
            const { token, owner } = await loadFixture(deployDIOTokenFixture);
            const maxSupply = ethers.parseEther("1000000000");
            const currentSupply = await token.totalSupply();
            const overflowAmount = maxSupply - currentSupply + ethers.parseEther("1");

            await expect(
                token.mint(owner.address, overflowAmount)
            ).to.be.revertedWith("DIOToken: max supply exceeded");
        });

        it("Não deve permitir mint para zero address", async function () {
            const { token } = await loadFixture(deployDIOTokenFixture);
            const mintAmount = ethers.parseEther("1000");

            await expect(
                token.mint(ethers.ZeroAddress, mintAmount)
            ).to.be.revertedWith("DIOToken: mint to zero address");
        });
    });

    describe("Burning", function () {
        it("Holder deve conseguir queimar seus tokens", async function () {
            const { token, owner } = await loadFixture(deployDIOTokenFixture);
            const burnAmount = ethers.parseEther("1000");
            const initialBalance = await token.balanceOf(owner.address);

            await token.burn(burnAmount);

            expect(await token.balanceOf(owner.address)).to.equal(initialBalance - burnAmount);
        });

        it("Deve reduzir totalSupply ao queimar", async function () {
            const { token } = await loadFixture(deployDIOTokenFixture);
            const burnAmount = ethers.parseEther("1000");
            const initialSupply = await token.totalSupply();

            await token.burn(burnAmount);

            expect(await token.totalSupply()).to.equal(initialSupply - burnAmount);
        });

        it("Não deve permitir queimar mais que o saldo", async function () {
            const { token, addr1 } = await loadFixture(deployDIOTokenFixture);
            const burnAmount = ethers.parseEther("1000");

            await expect(
                token.connect(addr1).burn(burnAmount)
            ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
        });
    });

    describe("Pausable", function () {
        it("Owner deve conseguir pausar o contrato", async function () {
            const { token, owner } = await loadFixture(deployDIOTokenFixture);

            await expect(token.pause())
                .to.emit(token, "ContractPaused")
                .withArgs(owner.address);

            expect(await token.paused()).to.be.true;
        });

        it("Não deve permitir transferências quando pausado", async function () {
            const { token, owner, addr1 } = await loadFixture(deployDIOTokenFixture);
            await token.pause();

            await expect(
                token.transfer(addr1.address, ethers.parseEther("100"))
            ).to.be.revertedWithCustomError(token, "EnforcedPause");
        });

        it("Owner deve conseguir despausar", async function () {
            const { token, owner } = await loadFixture(deployDIOTokenFixture);
            await token.pause();

            await expect(token.unpause())
                .to.emit(token, "ContractUnpaused")
                .withArgs(owner.address);

            expect(await token.paused()).to.be.false;
        });

        it("Transferências devem funcionar após despausar", async function () {
            const { token, owner, addr1 } = await loadFixture(deployDIOTokenFixture);
            await token.pause();
            await token.unpause();

            const amount = ethers.parseEther("100");
            await expect(token.transfer(addr1.address, amount))
                .to.emit(token, "Transfer")
                .withArgs(owner.address, addr1.address, amount);
        });

        it("Não-owner NÃO deve conseguir pausar", async function () {
            const { token, addr1 } = await loadFixture(deployDIOTokenFixture);

            await expect(
                token.connect(addr1).pause()
            ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
        });
    });

    describe("Transfers", function () {
        it("Deve transferir tokens entre contas", async function () {
            const { token, owner, addr1 } = await loadFixture(deployDIOTokenFixture);
            const amount = ethers.parseEther("100");

            await expect(token.transfer(addr1.address, amount))
                .to.emit(token, "Transfer")
                .withArgs(owner.address, addr1.address, amount);

            expect(await token.balanceOf(addr1.address)).to.equal(amount);
        });

        it("Não deve transferir mais que o saldo", async function () {
            const { token, addr1, addr2 } = await loadFixture(deployDIOTokenFixture);

            await expect(
                token.connect(addr1).transfer(addr2.address, ethers.parseEther("1"))
            ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
        });

        it("Deve atualizar saldos corretamente", async function () {
            const { token, owner, addr1 } = await loadFixture(deployDIOTokenFixture);
            const amount = ethers.parseEther("100");
            const initialOwnerBalance = await token.balanceOf(owner.address);

            await token.transfer(addr1.address, amount);

            expect(await token.balanceOf(owner.address)).to.equal(initialOwnerBalance - amount);
            expect(await token.balanceOf(addr1.address)).to.equal(amount);
        });
    });

    describe("Allowances", function () {
        it("Deve aprovar allowance", async function () {
            const { token, owner, addr1 } = await loadFixture(deployDIOTokenFixture);
            const amount = ethers.parseEther("100");

            await expect(token.approve(addr1.address, amount))
                .to.emit(token, "Approval")
                .withArgs(owner.address, addr1.address, amount);

            expect(await token.allowance(owner.address, addr1.address)).to.equal(amount);
        });

        it("Deve permitir transferFrom com allowance", async function () {
            const { token, owner, addr1, addr2 } = await loadFixture(deployDIOTokenFixture);
            const amount = ethers.parseEther("100");

            await token.approve(addr1.address, amount);

            await expect(
                token.connect(addr1).transferFrom(owner.address, addr2.address, amount)
            ).to.emit(token, "Transfer")
                .withArgs(owner.address, addr2.address, amount);

            expect(await token.balanceOf(addr2.address)).to.equal(amount);
        });

        it("Não deve permitir transferFrom sem allowance suficiente", async function () {
            const { token, owner, addr1, addr2 } = await loadFixture(deployDIOTokenFixture);

            await expect(
                token.connect(addr1).transferFrom(owner.address, addr2.address, ethers.parseEther("100"))
            ).to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
        });
    });

    describe("EIP-2612 Permit", function () {
        it("Deve ter domainSeparator configurado", async function () {
            const { token } = await loadFixture(deployDIOTokenFixture);
            const separator = await token.DOMAIN_SEPARATOR();
            expect(separator).to.not.equal(ethers.ZeroHash);
        });

        it("Nonces devem começar em 0", async function () {
            const { token, owner } = await loadFixture(deployDIOTokenFixture);
            expect(await token.nonces(owner.address)).to.equal(0);
        });
    });

    describe("Edge Cases & Security", function () {
        it("Não deve aceitar transferência para zero address", async function () {
            const { token } = await loadFixture(deployDIOTokenFixture);

            await expect(
                token.transfer(ethers.ZeroAddress, ethers.parseEther("1"))
            ).to.be.revertedWithCustomError(token, "ERC20InvalidReceiver");
        });

        it("Deve manter totalSupply consistente após múltiplas operações", async function () {
            const { token, owner, addr1 } = await loadFixture(deployDIOTokenFixture);

            const initialSupply = await token.totalSupply();
            const mintAmount = ethers.parseEther("1000");
            const burnAmount = ethers.parseEther("500");

            await token.mint(addr1.address, mintAmount);
            await token.connect(addr1).burn(burnAmount);

            expect(await token.totalSupply()).to.equal(initialSupply + mintAmount - burnAmount);
        });

        it("MAX_SUPPLY deve estar correto", async function () {
            const { token } = await loadFixture(deployDIOTokenFixture);
            expect(await token.MAX_SUPPLY()).to.equal(ethers.parseEther("1000000000"));
        });
    });
});
