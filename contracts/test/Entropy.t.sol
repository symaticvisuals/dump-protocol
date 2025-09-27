// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import { Test, console } from "forge-std/Test.sol";
import { DumpEntropy } from "../src/Entropy.sol";

// Mock Entropy contract that properly implements the callback
contract MockEntropy {
    uint256 public fee = 0.001 ether;
    uint64 public sequenceCounter = 0;
    
    mapping(uint64 => bool) public pendingRequests;
    mapping(uint64 => address) public requesters;
    
    function setFee(uint256 _fee) external {
        fee = _fee;
    }
    
    function getFeeV2() external view returns (uint256) {
        return fee;
    }
    
    function requestV2() external payable returns (uint64) {
        require(msg.value >= fee, "Insufficient fee");
        
        sequenceCounter++;
        pendingRequests[sequenceCounter] = true;
        requesters[sequenceCounter] = msg.sender;
        
        return sequenceCounter;
    }
    
    // Function to simulate callback from entropy provider - fixed to only take sequence number
    function fulfillRequest(uint64 sequenceNumber) external {
        require(pendingRequests[sequenceNumber], "Request not found");
        
        // Generate a predictable random number for testing
        bytes32 randomNumber = keccak256(abi.encode(block.timestamp, sequenceNumber));
        address requester = requesters[sequenceNumber];
        
        // Simulate the callback by directly calling the internal function through a helper
        DumpEntropyTestHelper(requester).simulateEntropyCallback(sequenceNumber, address(this), randomNumber);
        
        pendingRequests[sequenceNumber] = false;
    }
}

// Test helper contract that exposes internal functions
contract DumpEntropyTestHelper is DumpEntropy {
    constructor(address entropyAddress) DumpEntropy(entropyAddress) {}
    
    // Expose the internal entropyCallback for testing
    function simulateEntropyCallback(uint64 sequenceNumber, address provider, bytes32 randomNumber) external {
        entropyCallback(sequenceNumber, provider, randomNumber);
    }
    
    // Expose the internal mapRandomNumber for testing
    function testMapRandomNumber(bytes32 randomNumber, int256 minRange, int256 maxRange) external pure returns (int256) {
        return mapRandomNumber(randomNumber, minRange, maxRange);
    }
}

contract DumpEntropyTest is Test {
    DumpEntropyTestHelper public dumpEntropy;
    MockEntropy public mockEntropy;
    
    address user1 = makeAddr("user1");
    address user2 = makeAddr("user2");
    address user3 = makeAddr("user3");
    
    uint256 constant FEE = 0.001 ether;
    
    function setUp() public {
        mockEntropy = new MockEntropy();
        dumpEntropy = new DumpEntropyTestHelper(address(mockEntropy));
        
        // Fund users
        vm.deal(user1, 10 ether);
        vm.deal(user2, 10 ether);
        vm.deal(user3, 10 ether);
    }
    
    function test_Constructor() public view {
        assertEq(address(dumpEntropy.entropy()), address(mockEntropy));
    }
    
    function test_RequestRandomNumber_Success() public {
        vm.startPrank(user1);
        
        uint256 initialBalance = user1.balance;
        
        // Request random number with exact fee
        uint64 sequenceNumber = dumpEntropy.requestRandomNumber{value: FEE}();
        
        // Check sequence number
        assertEq(sequenceNumber, 1);
        
        // Check balance deduction (no refund expected)
        assertEq(user1.balance, initialBalance - FEE);
        
        // Check stored result
        (uint64 seqNum, int256 randomValue, bytes32 rawRandomNumber, uint256 timestamp, address requester, bool fulfilled) = 
            dumpEntropy.randomResults(sequenceNumber);
        
        assertEq(seqNum, sequenceNumber);
        assertEq(requester, user1);
        assertEq(randomValue, 0); // Not fulfilled yet
        assertEq(rawRandomNumber, bytes32(0));
        assertFalse(fulfilled);
        assertGt(timestamp, 0);
        
        // Check user requests
        uint64[] memory userRequests = dumpEntropy.getUserRequests(user1);
        assertEq(userRequests.length, 1);
        assertEq(userRequests[0], sequenceNumber);
        
        // Check all sequence numbers
        uint64 allSeqNum = dumpEntropy.allSequenceNumbers(0);
        assertEq(allSeqNum, sequenceNumber);
        
        vm.stopPrank();
    }
    
    function test_RequestRandomNumber_WithExcessEth() public {
        vm.startPrank(user1);
        
        uint256 initialBalance = user1.balance;
        uint256 excessAmount = 0.0005 ether;
        uint256 totalSent = FEE + excessAmount;
        
        // Request with excess ETH
        uint64 sequenceNumber = dumpEntropy.requestRandomNumber{value: totalSent}();
        
        // Check that excess was refunded
        assertEq(user1.balance, initialBalance - FEE);
        
        vm.stopPrank();
    }
    
    function test_RequestRandomNumber_InsufficientFee() public {
        vm.startPrank(user1);
        
        uint256 insufficientFee = FEE - 1;
        
        vm.expectRevert(abi.encodeWithSignature("InsufficientFee()"));
        dumpEntropy.requestRandomNumber{value: insufficientFee}();
        
        vm.stopPrank();
    }
    
    function test_EntropyCallback() public {
        vm.startPrank(user1);
        
        // Request random number
        uint64 sequenceNumber = dumpEntropy.requestRandomNumber{value: FEE}();
        
        // Simulate callback from entropy provider
        vm.stopPrank();
        mockEntropy.fulfillRequest(sequenceNumber);
        
        // Check that result was updated
        DumpEntropy.RandomResult memory result = dumpEntropy.getResult(sequenceNumber);
        
        assertTrue(result.fulfilled);
        assertGt(result.randomValue, 0);
        assertLt(result.randomValue, 6); // Should be between 1-5
        assertNotEq(result.rawRandomNumber, bytes32(0));
        assertEq(result.requester, user1);
    }
    
    function test_MapRandomNumber() public view {
        // Test mapping with different random numbers
        bytes32 random1 = keccak256(abi.encode(1));
        bytes32 random2 = keccak256(abi.encode(1000));
        bytes32 random3 = keccak256(abi.encode(block.timestamp));
        
        // Test the internal function directly
        int256 result1 = dumpEntropy.testMapRandomNumber(random1, 1, 5);
        int256 result2 = dumpEntropy.testMapRandomNumber(random2, 1, 5);
        int256 result3 = dumpEntropy.testMapRandomNumber(random3, 1, 5);
        
        // All results should be between 1 and 5
        assertGe(result1, 1);
        assertLe(result1, 5);
        
        assertGe(result2, 1);
        assertLe(result2, 5);
        
        assertGe(result3, 1);
        assertLe(result3, 5);
        
        // Test different ranges
        int256 result4 = dumpEntropy.testMapRandomNumber(random1, 10, 20);
        assertGe(result4, 10);
        assertLe(result4, 20);
    }
    
    function test_GetResult_Valid() public {
        vm.startPrank(user1);
        
        uint64 sequenceNumber = dumpEntropy.requestRandomNumber{value: FEE}();
        
        // Get result before fulfillment
        DumpEntropy.RandomResult memory result = dumpEntropy.getResult(sequenceNumber);
        assertEq(result.sequenceNumber, sequenceNumber);
        assertEq(result.requester, user1);
        assertFalse(result.fulfilled);
        
        vm.stopPrank();
    }
    
    function test_GetResult_Invalid() public {
        vm.expectRevert(abi.encodeWithSignature("NoRequestFound()"));
        dumpEntropy.getResult(999); // Non-existent sequence number
    }
    
    function test_GetUserRequests() public {
        // User1 makes 2 requests
        vm.startPrank(user1);
        uint64 seq1 = dumpEntropy.requestRandomNumber{value: FEE}();
        uint64 seq2 = dumpEntropy.requestRandomNumber{value: FEE}();
        vm.stopPrank();
        
        // User2 makes 1 request
        vm.startPrank(user2);
        uint64 seq3 = dumpEntropy.requestRandomNumber{value: FEE}();
        vm.stopPrank();
        
        // Check user1 requests
        uint64[] memory user1Requests = dumpEntropy.getUserRequests(user1);
        assertEq(user1Requests.length, 2);
        assertEq(user1Requests[0], seq1);
        assertEq(user1Requests[1], seq2);
        
        // Check user2 requests
        uint64[] memory user2Requests = dumpEntropy.getUserRequests(user2);
        assertEq(user2Requests.length, 1);
        assertEq(user2Requests[0], seq3);
        
        // Check user3 requests (none)
        uint64[] memory user3Requests = dumpEntropy.getUserRequests(user3);
        assertEq(user3Requests.length, 0);
    }
    
    function test_GetLatestUserResult() public {
        vm.startPrank(user1);

        // Make first request
        uint64 seq1 = dumpEntropy.requestRandomNumber{value: FEE}();
        assertEq(seq1, 1);

        // Get latest result - should be first request (unfulfilled)
        DumpEntropy.RandomResult memory latestResult = dumpEntropy.getLatestUserResult(user1);
        assertEq(latestResult.sequenceNumber, seq1);
        assertFalse(latestResult.fulfilled); // Not fulfilled yet

        // Fulfill first request
        vm.stopPrank();
        mockEntropy.fulfillRequest(seq1);
        vm.startPrank(user1);

        // Get latest result again - should still be first request but now fulfilled
        latestResult = dumpEntropy.getLatestUserResult(user1);
        assertEq(latestResult.sequenceNumber, seq1);
        assertTrue(latestResult.fulfilled);

        // Make second request
        uint64 seq2 = dumpEntropy.requestRandomNumber{value: FEE}();
        assertEq(seq2, 2);

        // Get latest result - should be second request (unfulfilled)
        latestResult = dumpEntropy.getLatestUserResult(user1);
        assertEq(latestResult.sequenceNumber, seq2);
        assertFalse(latestResult.fulfilled);

        // Fulfill second request
        vm.stopPrank();
        mockEntropy.fulfillRequest(seq2);

        // Now latest should be second request (fulfilled)
        latestResult = dumpEntropy.getLatestUserResult(user1);
        assertEq(latestResult.sequenceNumber, seq2);
        assertTrue(latestResult.fulfilled);
    }
    
    function test_GetLatestUserResult_NoRequests() public {
        vm.expectRevert(abi.encodeWithSignature("NoRequestFound()"));
        dumpEntropy.getLatestUserResult(user3); // User with no requests
    }
    
    function test_GetAllFulfilledResults() public {
        // User1 makes 3 requests
        vm.startPrank(user1);
        uint64 seq1 = dumpEntropy.requestRandomNumber{value: FEE}();
        uint64 seq2 = dumpEntropy.requestRandomNumber{value: FEE}();
        uint64 seq3 = dumpEntropy.requestRandomNumber{value: FEE}();
        vm.stopPrank();
        
        // User2 makes 1 request
        vm.startPrank(user2);
        uint64 seq4 = dumpEntropy.requestRandomNumber{value: FEE}();
        vm.stopPrank();
        
        // Fulfill some requests
        mockEntropy.fulfillRequest(seq1);
        mockEntropy.fulfillRequest(seq3);
        mockEntropy.fulfillRequest(seq4);
        
        // Get all fulfilled results
        DumpEntropy.RandomResult[] memory fulfilledResults = dumpEntropy.getAllFulfilledResults();
        
        // Should have 3 fulfilled results
        assertEq(fulfilledResults.length, 3);
        
        // Check that all returned results are fulfilled
        for (uint i = 0; i < fulfilledResults.length; i++) {
            assertTrue(fulfilledResults[i].fulfilled);
        }
    }
    
    function test_GetRequestFee() public {
        uint256 fee = dumpEntropy.getRequestFee();
        assertEq(fee, FEE);
        
        // Test fee change
        uint256 newFee = 0.002 ether;
        mockEntropy.setFee(newFee);
        
        fee = dumpEntropy.getRequestFee();
        assertEq(fee, newFee);
    }
    
    function test_Events() public {
        vm.startPrank(user1);
        
        // Check RandomNumberRequested event
        vm.expectEmit(true, true, false, true, address(dumpEntropy));
        emit RandomNumberRequested(1, user1, FEE);
        
        uint64 sequenceNumber = dumpEntropy.requestRandomNumber{value: FEE}();
        
        vm.stopPrank();
        
        // Check RandomNumberGenerated event - we need to know what the random value will be
        bytes32 expectedRandom = keccak256(abi.encode(block.timestamp, sequenceNumber));
        int256 expectedValue = 1 + int256(uint256(expectedRandom) % 5);
        
        vm.expectEmit(true, true, false, true, address(dumpEntropy));
        emit RandomNumberGenerated(sequenceNumber, expectedValue, expectedRandom, user1);
        
        mockEntropy.fulfillRequest(sequenceNumber);
    }
    
    function test_MultipleUsersMultipleRequests() public {
        // User1 makes 2 requests
        vm.startPrank(user1);
        uint64 seq1 = dumpEntropy.requestRandomNumber{value: FEE}();
        uint64 seq2 = dumpEntropy.requestRandomNumber{value: FEE}();
        vm.stopPrank();
        
        // User2 makes 1 request
        vm.startPrank(user2);
        uint64 seq3 = dumpEntropy.requestRandomNumber{value: FEE}();
        vm.stopPrank();
        
        // Fulfill all requests
        mockEntropy.fulfillRequest(seq1);
        mockEntropy.fulfillRequest(seq2);
        mockEntropy.fulfillRequest(seq3);
        
        // Verify all results
        DumpEntropy.RandomResult memory result1 = dumpEntropy.getResult(seq1);
        DumpEntropy.RandomResult memory result2 = dumpEntropy.getResult(seq2);
        DumpEntropy.RandomResult memory result3 = dumpEntropy.getResult(seq3);
        
        assertTrue(result1.fulfilled);
        assertTrue(result2.fulfilled);
        assertTrue(result3.fulfilled);
        
        assertEq(result1.requester, user1);
        assertEq(result2.requester, user1);
        assertEq(result3.requester, user2);
        
        // Verify user requests counts
        assertEq(dumpEntropy.getUserRequests(user1).length, 2);
        assertEq(dumpEntropy.getUserRequests(user2).length, 1);
        assertEq(dumpEntropy.getUserRequests(user3).length, 0);
    }
    
    function test_RandomNumberRange() public {
        // Test that random numbers are always between 1-5
        vm.startPrank(user1);
        
        // Make multiple requests to test range
        for (uint i = 0; i < 10; i++) {
            uint64 seq = dumpEntropy.requestRandomNumber{value: FEE}();
            vm.stopPrank();
            
            mockEntropy.fulfillRequest(seq);
            vm.startPrank(user1);
            
            DumpEntropy.RandomResult memory result = dumpEntropy.getResult(seq);
            assertGe(result.randomValue, 1);
            assertLe(result.randomValue, 5);
        }
        
        vm.stopPrank();
    }
}

// Event declarations to match the contract
event RandomNumberRequested(uint64 indexed sequenceNumber, address indexed requester, uint256 fee);
event RandomNumberGenerated(uint64 indexed sequenceNumber, int256 randomValue, bytes32 rawRandomNumber, address indexed requester);