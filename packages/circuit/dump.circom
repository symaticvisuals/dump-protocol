pragma circom 2.1.6;

include "poseidon.circom";
include "comparators.circom";

// ============================================================================
// UTILITY TEMPLATES
// ============================================================================

template IsZeroHash() {
    signal input hash;
    signal output isZero;
    
    component isZeroCheck = IsZero();
    isZeroCheck.in <== hash;
    isZero <== isZeroCheck.out;
}

template Equals() {
    signal input a;
    signal input b;
    signal output out;
    
    component isEqual = IsEqual();
    isEqual.in[0] <== a;
    isEqual.in[1] <== b;
    out <== isEqual.out;
}

template AND() {
    signal input a;
    signal input b;
    signal output out;
    
    out <== a * b;
}

template ANDMultiple(n) {
    signal input in[n];
    signal output out;
    
    signal partial[n];
    partial[0] <== in[0];
    
    for (var i = 1; i < n; i++) {
        partial[i] <== partial[i-1] * in[i];
    }
    
    out <== partial[n-1];
}

// ============================================================================
// CORE VERIFICATION COMPONENTS
// ============================================================================

template TimingValidation(maxHours) {
    signal input startTimestamp;
    signal input endTimestamp;
    signal input stepTimestamps[5]; // Metadata, Encryption, Sharding, Combination, Dumping
    signal output valid;
    
    // Validate process completed within maxHours
    signal duration <== endTimestamp - startTimestamp;
    component durationCheck = LessThan(32);
    durationCheck.in[0] <== duration;
    durationCheck.in[1] <== maxHours * 3600;
    
    // Validate sequential execution
    component seqChecks[4];
    signal seqValid[5];
    seqValid[0] <== 1;
    
    for (var i = 0; i < 4; i++) {
        seqChecks[i] = GreaterThan(32);
        seqChecks[i].in[0] <== stepTimestamps[i+1];
        seqChecks[i].in[1] <== stepTimestamps[i];
        seqValid[i+1] <== seqValid[i] * seqChecks[i].out;
    }
    
    valid <== durationCheck.out * seqValid[4];
}

template ProcessIntegrity() {
    signal input initialFileHash;
    signal input metadataHash;
    signal input encryptedHash; 
    signal input combinedHash;
    signal input finalHash;
    signal input processMerkleRoot;
    signal output valid;
    
    // Build hash chain using Poseidon
    component h1 = Poseidon(2);
    h1.inputs[0] <== initialFileHash;
    h1.inputs[1] <== metadataHash;
    
    component h2 = Poseidon(2);
    h2.inputs[0] <== h1.out;
    h2.inputs[1] <== encryptedHash;
    
    component h3 = Poseidon(2);
    h3.inputs[0] <== h2.out;
    h3.inputs[1] <== combinedHash;
    
    component finalChain = Poseidon(2);
    finalChain.inputs[0] <== h3.out;
    finalChain.inputs[1] <== finalHash;
    
    // Verify chain matches merkle root
    component chainCheck = IsEqual();
    chainCheck.in[0] <== finalChain.out;
    chainCheck.in[1] <== processMerkleRoot;
    
    valid <== chainCheck.out;
}

// ============================================================================
// DESTRUCTION ALGORITHM VERIFICATION
// ============================================================================

template MetadataDestructionVerify() {
    signal input originalMetaHash;
    signal input destroyedMetaHash;
    signal input destructionProofHash;
    signal output valid;
    
    // Verify metadata was actually modified
    component notEqual = IsEqual();
    notEqual.in[0] <== originalMetaHash;
    notEqual.in[1] <== destroyedMetaHash;
    signal wasModified <== 1 - notEqual.out;
    
    // Verify proof of destruction algorithm execution
    component validProof = Poseidon(2);
    validProof.inputs[0] <== originalMetaHash;
    validProof.inputs[1] <== destroyedMetaHash;
    
    component proofCheck = IsEqual();
    proofCheck.in[0] <== validProof.out;
    proofCheck.in[1] <== destructionProofHash;
    
    valid <== wasModified * proofCheck.out;
}

template EncryptionVerify() {
    signal input preEncryptionHash;
    signal input postEncryptionHash;
    signal input keyCommitment;
    signal output valid;
    
    // Basic encryption validation (output must differ from input)
    component notEqual = IsEqual();
    notEqual.in[0] <== preEncryptionHash;
    notEqual.in[1] <== postEncryptionHash;
    signal wasEncrypted <== 1 - notEqual.out;
    
    // Key commitment consistency
    component expected = Poseidon(2);
    expected.inputs[0] <== preEncryptionHash;
    expected.inputs[1] <== keyCommitment;
    
    component commitCheck = IsEqual();
    commitCheck.in[0] <== expected.out;
    commitCheck.in[1] <== postEncryptionHash;
    
    valid <== wasEncrypted * commitCheck.out;
}

// ============================================================================
// SHARDING SYSTEM VERIFICATION
// ============================================================================

template MerkleTreeChecker(totalShards) {
    signal input leafHashes[totalShards];
    signal input root;
    signal output valid;
    
    // Build Merkle tree from leaf hashes
    // This is a simplified version - production would use proper Merkle proof
    component treeHash = Poseidon(totalShards);
    for (var i = 0; i < totalShards; i++) {
        treeHash.inputs[i] <== leafHashes[i];
    }
    
    component rootCheck = IsEqual();
    rootCheck.in[0] <== treeHash.out;
    rootCheck.in[1] <== root;
    
    valid <== rootCheck.out;
}

template ShardReconstruction(totalShards) {
    signal input originalHash;
    signal input shardHashes[totalShards];
    signal input combinedHash;
    signal input orderSeed;
    signal output valid;
    
    // Merkle tree verification of shard integrity
    component merkle = MerkleTreeChecker(totalShards);
    for (var i = 0; i < totalShards; i++) {
        merkle.leafHashes[i] <== shardHashes[i];
    }
    merkle.root <== originalHash;
    
    // Verify recombination creates different output
    component notEqual = IsEqual();
    notEqual.in[0] <== originalHash;
    notEqual.in[1] <== combinedHash;
    signal wasRecombined <== 1 - notEqual.out;
    
    // Validate order seed was used (include in combination proof)
    component combineProof = Poseidon(totalShards + 1);
    for (var i = 0; i < totalShards; i++) {
        combineProof.inputs[i] <== shardHashes[i];
    }
    combineProof.inputs[totalShards] <== orderSeed;
    
    component combineCheck = IsEqual();
    combineCheck.in[0] <== combineProof.out;
    combineCheck.in[1] <== combinedHash;
    
    // Break down the triple multiplication into quadratic constraints
    signal intermediate <== merkle.valid * wasRecombined;
    valid <== intermediate * combineCheck.out;
}

// ============================================================================
// DUMPING ALGORITHM VERIFICATION
// ============================================================================

template DumpingVerify() {
    signal input algorithmId;
    signal input inputHash;
    signal input dumpingProof;
    signal input outputHash;
    signal output valid;
    
    // Algorithm-specific validation gates (1-5 supported)
    component isAlg1 = IsEqual();
    isAlg1.in[0] <== algorithmId;
    isAlg1.in[1] <== 1;
    
    component isAlg2 = IsEqual();
    isAlg2.in[0] <== algorithmId;
    isAlg2.in[1] <== 2;
    
    component isAlg3 = IsEqual();
    isAlg3.in[0] <== algorithmId;
    isAlg3.in[1] <== 3;
    
    component isAlg4 = IsEqual();
    isAlg4.in[0] <== algorithmId;
    isAlg4.in[1] <== 4;
    
    component isAlg5 = IsEqual();
    isAlg5.in[0] <== algorithmId;
    isAlg5.in[1] <== 5;
    
    signal validAlgorithm <== isAlg1.out + isAlg2.out + isAlg3.out + isAlg4.out + isAlg5.out;
    
    // Verify dumping proof matches algorithm
    component dumpProofCalc = Poseidon(2);
    dumpProofCalc.inputs[0] <== inputHash;
    dumpProofCalc.inputs[1] <== algorithmId;
    
    component proofCheck = IsEqual();
    proofCheck.in[0] <== dumpProofCalc.out;
    proofCheck.in[1] <== dumpingProof;
    
    // Verify final state is destroyed (zero hash)
    component isDestroyed = IsZeroHash();
    isDestroyed.hash <== outputHash;
    
    // Break down the triple multiplication into quadratic constraints
    signal intermediate2 <== validAlgorithm * proofCheck.out;
    valid <== intermediate2 * isDestroyed.isZero;
}

// ============================================================================
// MAIN CIRCUIT
// ============================================================================

template FileDestructionProof(totalShards, maxProcessingHours) {
    // === PUBLIC INPUTS (verifiable by anyone) ===
    signal input processId;
    signal input walletAddress;
    signal input finalMerkleRoot;
    
    // === PRIVATE INPUTS (known only to prover) ===
    signal input fileHash;
    signal input fileSize;
    signal input startTimestamp;
    signal input endTimestamp;
    
    // Step timestamps
    signal input stepTimestamps[5]; // Metadata, Encryption, Sharding, Combination, Dumping
    
    // Destruction process hashes
    signal input metadataHashPre;
    signal input metadataHashPost;
    signal input encryptedHash;
    signal input combinedHash;
    signal input finalHash;
    
    // Algorithm proofs
    signal input metadataDestructionProof;
    signal input encryptionKeyHash;
    signal input dumpingAlgorithmId;
    signal input dumpingProof;
    
    // Sharding system
    signal input shardHashes[totalShards];
    signal input shardOrderSeed;
    
    // === OUTPUTS ===
    signal output verified;
    signal output verifiedProcessId;
    signal output verifiedWalletAddress;
    
    // === COMPONENT INSTANTIATION ===
    
    // 1. Timing validation
    component timing = TimingValidation(maxProcessingHours);
    timing.startTimestamp <== startTimestamp;
    timing.endTimestamp <== endTimestamp;
    for (var i = 0; i < 5; i++) {
        timing.stepTimestamps[i] <== stepTimestamps[i];
    }
    
    // 2. Process integrity
    component integrity = ProcessIntegrity();
    integrity.initialFileHash <== fileHash;
    integrity.metadataHash <== metadataHashPost;
    integrity.encryptedHash <== encryptedHash;
    integrity.combinedHash <== combinedHash;
    integrity.finalHash <== finalHash;
    integrity.processMerkleRoot <== finalMerkleRoot;
    
    // 3. Metadata destruction
    component metaVerify = MetadataDestructionVerify();
    metaVerify.originalMetaHash <== metadataHashPre;
    metaVerify.destroyedMetaHash <== metadataHashPost;
    metaVerify.destructionProofHash <== metadataDestructionProof;
    
    // 4. Encryption verification
    component encryptVerify = EncryptionVerify();
    encryptVerify.preEncryptionHash <== metadataHashPost;
    encryptVerify.postEncryptionHash <== encryptedHash;
    encryptVerify.keyCommitment <== encryptionKeyHash;
    
    // 5. Sharding verification
    component shardVerify = ShardReconstruction(totalShards);
    shardVerify.originalHash <== encryptedHash;
    for (var i = 0; i < totalShards; i++) {
        shardVerify.shardHashes[i] <== shardHashes[i];
    }
    shardVerify.combinedHash <== combinedHash;
    shardVerify.orderSeed <== shardOrderSeed;
    
    // 6. Dumping verification
    component dumpVerify = DumpingVerify();
    dumpVerify.algorithmId <== dumpingAlgorithmId;
    dumpVerify.inputHash <== combinedHash;
    dumpVerify.dumpingProof <== dumpingProof;
    dumpVerify.outputHash <== finalHash;
    
    // === FINAL VALIDATION ===
    component allValid = ANDMultiple(6);
    allValid.in[0] <== timing.valid;
    allValid.in[1] <== integrity.valid;
    allValid.in[2] <== metaVerify.valid;
    allValid.in[3] <== encryptVerify.valid;
    allValid.in[4] <== shardVerify.valid;
    allValid.in[5] <== dumpVerify.valid;
    
    // === CIRCUIT OUTPUTS ===
    verified <== allValid.out;
    verifiedProcessId <== processId;
    verifiedWalletAddress <== walletAddress;
    
    // Logging for debugging
    log("Process ID:", processId);
    log("Wallet Address:", walletAddress);
    log("File Hash:", fileHash);
    log("File Size:", fileSize);
    log("Timing Valid:", timing.valid);
    log("Integrity Valid:", integrity.valid);
    log("Metadata Valid:", metaVerify.valid);
    log("Encryption Valid:", encryptVerify.valid);
    log("Sharding Valid:", shardVerify.valid);
    log("Dumping Valid:", dumpVerify.valid);
    log("Final Verification:", verified);
}

// Main component with 8 shards and 24 hour max processing time
component main { 
    public [
        processId,
        walletAddress,
        finalMerkleRoot
    ] 
} = FileDestructionProof(8, 24);

/* EXAMPLE INPUT JSON:
{
    "processId": "1001",
    "walletAddress": "123456789012345678901234567890",
    "finalMerkleRoot": "987654321098765432109876543210987654321098765432109876543210987654321098765432",
    "fileHash": "111111111111111111111111111111111111111111111111111111111111111111111111111111",
    "fileSize": "1048576",
    "startTimestamp": "1700000000",
    "endTimestamp": "1700010000",
    "stepTimestamps": ["1700001000", "1700003000", "1700005000", "1700007000", "1700009000"],
    "metadataHashPre": "222222222222222222222222222222222222222222222222222222222222222222222222222222",
    "metadataHashPost": "333333333333333333333333333333333333333333333333333333333333333333333333333333",
    "encryptedHash": "444444444444444444444444444444444444444444444444444444444444444444444444444444",
    "combinedHash": "555555555555555555555555555555555555555555555555555555555555555555555555555555",
    "finalHash": "0",
    "metadataDestructionProof": "666666666666666666666666666666666666666666666666666666666666666666666666666666",
    "encryptionKeyHash": "777777777777777777777777777777777777777777777777777777777777777777777777777777",
    "dumpingAlgorithmId": "1",
    "dumpingProof": "888888888888888888888888888888888888888888888888888888888888888888888888888888",
    "shardHashes": [
        "1111111111111111111111111111111111",
        "2222222222222222222222222222222222",
        "3333333333333333333333333333333333",
        "4444444444444444444444444444444444",
        "5555555555555555555555555555555555",
        "6666666666666666666666666666666666",
        "7777777777777777777777777777777777",
        "8888888888888888888888888888888888"
    ],
    "shardOrderSeed": "999999999999999999999999999999999999999999999999999999999999999999999999999999"
}

EXPECTED OUTPUTS:
- verified: 1 (if all validations pass)
- verifiedProcessId: 1001
- verifiedWalletAddress: 123456789012345678901234567890

VERIFICATION FLOW:
1. Timing: Validates process completed in <24 hours with sequential steps
2. Integrity: Verifies hash chain from initial file to final state
3. Metadata: Confirms metadata was destroyed with valid proof
4. Encryption: Validates encryption occurred with key commitment
5. Sharding: Verifies shards were created and recombined correctly
6. Dumping: Confirms final destruction using specified algorithm
7. Final: All checks must pass for verified=1
*/