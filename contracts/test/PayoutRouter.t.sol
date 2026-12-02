// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {PayoutRouter} from "../src/PayoutRouter.sol";
import {TestToken} from "../src/testnet/TestToken.sol";

interface Vm {
    function prank(address) external;
    function startPrank(address) external;
    function stopPrank() external;
    function warp(uint256) external;
    function expectRevert(bytes calldata) external;
    function expectRevert() external;
}

contract FalseToken {
    function transferFrom(address, address, uint256) external pure returns (bool) {
        return false;
    }
}

contract SilentToken {
    function transferFrom(address, address, uint256) external {}
}

contract PayoutRouterTest {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    PayoutRouter router;
    TestToken token;

    address constant WALLET = address(0xA11CE);
    address constant ADA = address(0xADA);
    address constant STRANGER = address(0xBAD);
    uint256 constant MONTH = 30 days;

    function setUp() public {
        vm.warp(1_000_000);
        router = new PayoutRouter();
        token = new TestToken();
        token.mint(WALLET, 1000);
        vm.startPrank(WALLET);
        token.approve(address(router), 500);
        router.setAllowed(ADA, true);
        router.setCap(address(token), 300, MONTH);
        vm.stopPrank();
    }

    function _pay(uint256 amount) private {
        vm.prank(WALLET);
        router.payout(address(token), ADA, amount);
    }

    function _expectPayRevert(bytes memory reason, address asset, address to, uint256 amount) private {
        vm.prank(WALLET);
        vm.expectRevert(reason);
        router.payout(asset, to, amount);
    }

    function _overCap(uint256 requested, uint256 free) private view returns (bytes memory) {
        return abi.encodeWithSelector(PayoutRouter.CapExceeded.selector, address(token), requested, free);
    }

    function test_paysAllowedRecipientAndHoldsNothing() public {
        _pay(200);
        assert(token.balanceOf(ADA) == 200);
        assert(token.balanceOf(WALLET) == 800);
        assert(token.balanceOf(address(router)) == 0);
        assert(router.available(WALLET, address(token)) == 100);
    }

    function test_revertsForUnlistedRecipient() public {
        bytes memory reason = abi.encodeWithSelector(PayoutRouter.RecipientNotAllowed.selector, WALLET, STRANGER);
        _expectPayRevert(reason, address(token), STRANGER, 1);
    }

    function test_revertsAfterRemoval() public {
        vm.prank(WALLET);
        router.setAllowed(ADA, false);
        bytes memory reason = abi.encodeWithSelector(PayoutRouter.RecipientNotAllowed.selector, WALLET, ADA);
        _expectPayRevert(reason, address(token), ADA, 1);
    }

    function test_capAppliesAcrossPayoutsInOnePeriod() public {
        _pay(200);
        _expectPayRevert(_overCap(101, 100), address(token), ADA, 101);
        _pay(100);
        _expectPayRevert(_overCap(1, 0), address(token), ADA, 1);
    }

    function test_capResetsOnlyAtThePeriodBoundary() public {
        _pay(300);
        vm.warp(1_000_000 + MONTH - 1);
        _expectPayRevert(_overCap(1, 0), address(token), ADA, 1);
        vm.warp(1_000_000 + MONTH);
        _pay(150);
        assert(router.available(WALLET, address(token)) == 150);
    }

    /// Skipped periods must not accumulate, and windows stay aligned to the original start.
    function test_idlePeriodsDoNotAccumulate() public {
        vm.warp(1_000_000 + 3 * MONTH + 5);
        assert(router.available(WALLET, address(token)) == 300);
        _pay(1);
        (,, uint256 start,) = router.caps(WALLET, address(token));
        assert(start == 1_000_000 + 3 * MONTH);
    }

    function test_noCapMeansNoPayout() public {
        TestToken other = new TestToken();
        bytes memory reason = abi.encodeWithSelector(PayoutRouter.CapExceeded.selector, address(other), 1, 0);
        _expectPayRevert(reason, address(other), ADA, 1);
    }

    function test_editingTheLimitKeepsWhatWasSpent() public {
        _pay(200);
        vm.prank(WALLET);
        router.setCap(address(token), 250, MONTH);
        assert(router.available(WALLET, address(token)) == 50);
        vm.prank(WALLET);
        router.setCap(address(token), 100, MONTH);
        assert(router.available(WALLET, address(token)) == 0);
        _expectPayRevert(_overCap(1, 0), address(token), ADA, 1);
    }

    function test_failedTransferDoesNotConsumeCap() public {
        vm.prank(WALLET);
        token.approve(address(router), 10);
        vm.prank(WALLET);
        vm.expectRevert();
        router.payout(address(token), ADA, 11);
        assert(router.available(WALLET, address(token)) == 300);
    }

    /// A stranger's own settings must not unlock or change another wallet's.
    function test_allowlistAndCapArePerCaller() public {
        vm.startPrank(STRANGER);
        router.setAllowed(ADA, true);
        router.setCap(address(token), type(uint256).max, 1);
        vm.expectRevert();
        router.payout(address(token), ADA, 1);
        vm.stopPrank();
        assert(token.balanceOf(WALLET) == 1000);
        assert(router.available(WALLET, address(token)) == 300);
    }

    function test_allowanceStillBoundsTotalPayouts() public {
        _pay(300);
        vm.warp(1_000_000 + MONTH);
        _pay(200);
        vm.prank(WALLET);
        vm.expectRevert();
        router.payout(address(token), ADA, 1);
    }

    function test_rejectsBadInputs() public {
        _expectPayRevert(abi.encodeWithSelector(PayoutRouter.ZeroAmount.selector), address(token), ADA, 0);

        vm.startPrank(WALLET);
        vm.expectRevert(abi.encodeWithSelector(PayoutRouter.InvalidRecipient.selector));
        router.setAllowed(address(0), true);
        vm.expectRevert(abi.encodeWithSelector(PayoutRouter.InvalidRecipient.selector));
        router.setAllowed(WALLET, true);
        vm.expectRevert(abi.encodeWithSelector(PayoutRouter.InvalidPeriod.selector));
        router.setCap(address(token), 1, 0);
        vm.stopPrank();
    }

    function test_rejectsFalseReturnAndNonContractToken() public {
        address falseToken = address(new FalseToken());
        address empty = address(0x1234);
        vm.startPrank(WALLET);
        router.setCap(falseToken, 10, MONTH);
        router.setCap(empty, 10, MONTH);
        vm.stopPrank();

        _expectPayRevert(abi.encodeWithSelector(PayoutRouter.TransferFailed.selector, falseToken), falseToken, ADA, 1);
        _expectPayRevert(abi.encodeWithSelector(PayoutRouter.TransferFailed.selector, empty), empty, ADA, 1);
    }

    function test_acceptsTokenWithNoReturnValue() public {
        address silent = address(new SilentToken());
        vm.startPrank(WALLET);
        router.setCap(silent, 10, MONTH);
        router.payout(silent, ADA, 1);
        vm.stopPrank();
    }
}
