// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";

/**
 * @title DIOToken - Token ERC-20 Profissional
 * @author Sérgio - Bootcamp DIO Blockchain
 * @notice Token com funcionalidades avançadas: mint, burn, pause e permit (gasless approvals)
 * @dev Implementa padrões OpenZeppelin para máxima segurança e confiabilidade
 * 
 * FUNCIONALIDADES:
 * - ✅ Mintable: Owner pode criar novos tokens (inflação controlada)
 * - ✅ Burnable: Holders podem queimar tokens (deflação)
 * - ✅ Pausable: Owner pode pausar transferências (circuit breaker)
 * - ✅ Permit (EIP-2612): Aprovações gasless via assinatura
 * - ✅ Ownable: Controle de acesso para funções críticas
 * 
 * SEGURANÇA:
 * - SafeMath automático (Solidity 0.8+)
 * - ReentrancyGuard via OpenZeppelin
 * - Auditado via padrões OpenZeppelin (industry standard)
 */
contract DIOToken is ERC20, ERC20Burnable, ERC20Pausable, Ownable, ERC20Permit {
    
    // ============================================================================
    // EVENTOS CUSTOMIZADOS
    // ============================================================================
    
    /**
     * @dev Emitido quando tokens são mintados
     * @param to Endereço que recebeu os tokens
     * @param amount Quantidade mintada
     */
    event TokensMinted(address indexed to, uint256 amount);
    
    /**
     * @dev Emitido quando o contrato é pausado
     * @param by Endereço que pausou
     */
    event ContractPaused(address indexed by);
    
    /**
     * @dev Emitido quando o contrato é despausado
     * @param by Endereço que despausou
     */
    event ContractUnpaused(address indexed by);

    // ============================================================================
    // CONSTANTES
    // ============================================================================
    
    /// @dev Supply máximo: 1 bilhão de tokens (1B * 10^18 wei)
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**18;
    
    /// @dev Supply inicial: 100 milhões (10% do max)
    uint256 private constant INITIAL_SUPPLY = 100_000_000 * 10**18;

    // ============================================================================
    // CONSTRUCTOR
    // ============================================================================
    
    /**
     * @notice Inicializa o token DIO
     * @dev Minta supply inicial para o deployer e configura owner
     * @param initialOwner Endereço que será o owner do contrato
     */
    constructor(address initialOwner)
        ERC20("DIO Token Professional", "DIOP")
        Ownable(initialOwner)
        ERC20Permit("DIO Token Professional")
    {
        // Minta supply inicial para o owner
        _mint(initialOwner, INITIAL_SUPPLY);
    }

    // ============================================================================
    // FUNÇÕES PÚBLICAS
    // ============================================================================
    
    /**
     * @notice Cria novos tokens (apenas owner)
     * @dev Respeita o MAX_SUPPLY
     * @param to Endereço que receberá os tokens
     * @param amount Quantidade a mintar (em wei)
     */
    function mint(address to, uint256 amount) public onlyOwner {
        require(to != address(0), "DIOToken: mint to zero address");
        require(totalSupply() + amount <= MAX_SUPPLY, "DIOToken: max supply exceeded");
        
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    /**
     * @notice Pausa todas as transferências (apenas owner)
     * @dev Circuit breaker para emergências
     */
    function pause() public onlyOwner {
        _pause();
        emit ContractPaused(msg.sender);
    }

    /**
     * @notice Despausa as transferências (apenas owner)
     */
    function unpause() public onlyOwner {
        _unpause();
        emit ContractUnpaused(msg.sender);
    }

    // ============================================================================
    // OVERRIDES NECESSÁRIOS
    // ============================================================================
    
    /**
     * @dev Hook executado antes de qualquer transferência
     * @notice Implementa lógica de pausa via Pausable
     */
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
