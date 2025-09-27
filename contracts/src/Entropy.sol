// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import { IEntropyConsumer } from "@pythnetwork/entropy-sdk-solidity/IEntropyConsumer.sol";
import { IEntropyV2 } from "@pythnetwork/entropy-sdk-solidity/IEntropyV2.sol";

contract DumpEntropy is IEntropyConsumer {
    IEntropyV2 public entropy;
    
    // Struct to store random number results
    struct RandomResult {
        uint64 sequenceNumber;
        int256 randomValue;  // Value between 1-5
        bytes32 rawRandomNumber;
        uint256 timestamp;
        address requester;
        bool fulfilled;
    }
    
    // Mapping from sequence number to random result
    mapping(uint64 => RandomResult) public randomResults;
    
    // Mapping from requester address to their sequence numbers
    mapping(address => uint64[]) public userRequests;
    
    // Array to store all sequence numbers for iteration
    uint64[] public allSequenceNumbers;
    
    // Events
    event RandomNumberRequested(uint64 indexed sequenceNumber, address indexed requester, uint256 fee);
    event RandomNumberGenerated(uint64 indexed sequenceNumber, int256 randomValue, bytes32 rawRandomNumber, address indexed requester);
    
    // Errors
    error InsufficientFee();
    error NoRequestFound();
    
    constructor(address entropyAddress) {
        entropy = IEntropyV2(entropyAddress);
    }
    
    /**
     * @notice Request a random number between 1 and 5
     * @return sequenceNumber The sequence number for tracking this request
     */
    function requestRandomNumber() external payable returns (uint64) {
        // Get the fee for the request
        uint256 fee = entropy.getFeeV2();
        
        if (msg.value < fee) {
            revert InsufficientFee();
        }
        
        // Request the random number with the callback
        uint64 sequenceNumber = entropy.requestV2{ value: fee }();
        
        // Initialize the result storage
        randomResults[sequenceNumber] = RandomResult({
            sequenceNumber: sequenceNumber,
            randomValue: 0,
            rawRandomNumber: bytes32(0),
            timestamp: block.timestamp,
            requester: msg.sender,
            fulfilled: false
        });
        
        // Store the sequence number for the user
        userRequests[msg.sender].push(sequenceNumber);
        allSequenceNumbers.push(sequenceNumber);
        
        emit RandomNumberRequested(sequenceNumber, msg.sender, fee);
        
        // Refund excess ETH if any
        if (msg.value > fee) {
            (bool success, ) = msg.sender.call{value: msg.value - fee}("");
            require(success, "Refund failed");
        }
        
        return sequenceNumber;
    }
    
    /**
     * @notice Callback function called by Pyth Entropy when random number is generated
     */
    function entropyCallback(
        uint64 sequenceNumber,
        address provider,
        bytes32 randomNumber
    ) internal override {
        // Map the random number to range 1-5
        int256 mappedValue = mapRandomNumber(randomNumber, 1, 5);
        
        // Update the stored result
        RandomResult storage result = randomResults[sequenceNumber];
        result.randomValue = mappedValue;
        result.rawRandomNumber = randomNumber;
        result.fulfilled = true;
        
        emit RandomNumberGenerated(sequenceNumber, mappedValue, randomNumber, result.requester);
    }
    
    /**
     * @notice Map a random number to a specific range
     */
    function mapRandomNumber(
        bytes32 randomNumber,
        int256 minRange,
        int256 maxRange
    ) internal pure returns (int256) {
        uint256 range = uint256(maxRange - minRange + 1);
        return minRange + int256(uint256(randomNumber) % range);
    }
    
    /**
     * @notice Get the result for a specific sequence number
     */
    function getResult(uint64 sequenceNumber) external view returns (RandomResult memory) {
        RandomResult memory result = randomResults[sequenceNumber];
        if (result.requester == address(0)) {
            revert NoRequestFound();
        }
        return result;
    }
    
    /**
     * @notice Get all requests for a specific user
     */
    function getUserRequests(address user) external view returns (uint64[] memory) {
        return userRequests[user];
    }
    
    /**
     * @notice Get the latest result for a user
     */
    function getLatestUserResult(address user) external view returns (RandomResult memory) {
        uint64[] memory requests = userRequests[user];
        if (requests.length == 0) {
            revert NoRequestFound();
        }
        return randomResults[requests[requests.length - 1]];
    }
    
    /**
     * @notice Get all fulfilled results (for off-chain monitoring)
     */
    function getAllFulfilledResults() external view returns (RandomResult[] memory) {
        uint256 fulfilledCount = 0;
        
        // Count fulfilled results
        for (uint256 i = 0; i < allSequenceNumbers.length; i++) {
            if (randomResults[allSequenceNumbers[i]].fulfilled) {
                fulfilledCount++;
            }
        }
        
        // Collect fulfilled results
        RandomResult[] memory results = new RandomResult[](fulfilledCount);
        uint256 index = 0;
        for (uint256 i = 0; i < allSequenceNumbers.length; i++) {
            if (randomResults[allSequenceNumbers[i]].fulfilled) {
                results[index] = randomResults[allSequenceNumbers[i]];
                index++;
            }
        }
        
        return results;
    }
    
    /**
     * @notice Get the fee required for a random number request
     */
    function getRequestFee() external view returns (uint256) {
        return entropy.getFeeV2();
    }
    
    /**
     * @notice Required by IEntropyConsumer interface
     */
    function getEntropy() internal view override returns (address) {
        return address(entropy);
    }
}