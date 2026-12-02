// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title PayoutRouter
/// @notice Lets a wallet restrict whom a delegated key can pay, and how much per period.
/// A session key is granted `payout` only; `setAllowed` and `setCap` stay with the owner.
/// That separation depends on the wallet's session permissions.
/// The router never holds funds and only moves tokens from its caller.
contract PayoutRouter {
    /// @dev Periods are fixed windows counted from `start`, not rolling.
    struct Cap {
        uint256 limit;
        uint256 period;
        uint256 start;
        uint256 spent;
    }

    mapping(address wallet => mapping(address recipient => bool)) public allowed;
    mapping(address wallet => mapping(address token => Cap)) public caps;

    event RecipientSet(address indexed wallet, address indexed recipient, bool isAllowed);
    event CapSet(address indexed wallet, address indexed token, uint256 limit, uint256 period);
    event Payout(address indexed wallet, address indexed recipient, address indexed token, uint256 amount);

    error RecipientNotAllowed(address wallet, address recipient);
    error InvalidRecipient();
    error InvalidPeriod();
    error ZeroAmount();
    error CapExceeded(address token, uint256 requested, uint256 available);
    error TransferFailed(address token);

    /// @notice Adds or removes a recipient for the calling wallet only.
    function setAllowed(address recipient, bool isAllowed) external {
        if (recipient == address(0) || recipient == msg.sender) revert InvalidRecipient();
        allowed[msg.sender][recipient] = isAllowed;
        emit RecipientSet(msg.sender, recipient, isAllowed);
    }

    /// @notice Sets the calling wallet's cap for a token. A limit of 0 blocks payouts.
    /// @dev Changing only the limit keeps what was already spent; changing the period restarts it.
    function setCap(address token, uint256 limit, uint256 period) external {
        if (period == 0) revert InvalidPeriod();
        Cap storage cap = caps[msg.sender][token];
        if (cap.period != period) {
            cap.period = period;
            cap.start = block.timestamp;
            cap.spent = 0;
        }
        cap.limit = limit;
        emit CapSet(msg.sender, token, limit, period);
    }

    /// @notice What `wallet` can still pay out in `token` in the current period.
    function available(address wallet, address token) public view returns (uint256) {
        Cap storage cap = caps[wallet][token];
        if (cap.period == 0) return 0;
        uint256 spent = block.timestamp - cap.start >= cap.period ? 0 : cap.spent;
        return cap.limit > spent ? cap.limit - spent : 0;
    }

    /// @notice Pays an allowlisted recipient from the caller's balance using its allowance.
    function payout(address token, address recipient, uint256 amount) external {
        if (!allowed[msg.sender][recipient]) revert RecipientNotAllowed(msg.sender, recipient);
        if (amount == 0) revert ZeroAmount();

        uint256 free = available(msg.sender, token);
        if (amount > free) revert CapExceeded(token, amount, free);

        Cap storage cap = caps[msg.sender][token];
        uint256 elapsed = block.timestamp - cap.start;
        if (elapsed >= cap.period) {
            cap.start += (elapsed / cap.period) * cap.period;
            cap.spent = 0;
        }
        cap.spent += amount;
        emit Payout(msg.sender, recipient, token, amount);

        (bool ok, bytes memory result) = token.call(
            abi.encodeWithSignature("transferFrom(address,address,uint256)", msg.sender, recipient, amount)
        );
        // Accept tokens that return nothing; reject false and calls to addresses with no code.
        bool success = ok && (result.length == 0 ? token.code.length > 0 : abi.decode(result, (bool)));
        if (!success) revert TransferFailed(token);
    }
}
