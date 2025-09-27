export const entropyAbi = [
  {
    inputs: [
      { internalType: "address", name: "entropyAddress", type: "address" },
    ],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  { inputs: [], name: "InsufficientFee", type: "error" },
  { inputs: [], name: "NoRequestFound", type: "error" },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint64",
        name: "sequenceNumber",
        type: "uint64",
      },
      {
        indexed: false,
        internalType: "int256",
        name: "randomValue",
        type: "int256",
      },
      {
        indexed: false,
        internalType: "bytes32",
        name: "rawRandomNumber",
        type: "bytes32",
      },
      {
        indexed: true,
        internalType: "address",
        name: "requester",
        type: "address",
      },
    ],
    name: "RandomNumberGenerated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint64",
        name: "sequenceNumber",
        type: "uint64",
      },
      {
        indexed: true,
        internalType: "address",
        name: "requester",
        type: "address",
      },
      { indexed: false, internalType: "uint256", name: "fee", type: "uint256" },
    ],
    name: "RandomNumberRequested",
    type: "event",
  },
  {
    inputs: [
      { internalType: "uint64", name: "sequence", type: "uint64" },
      { internalType: "address", name: "provider", type: "address" },
      { internalType: "bytes32", name: "randomNumber", type: "bytes32" },
    ],
    name: "_entropyCallback",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "allSequenceNumbers",
    outputs: [{ internalType: "uint64", name: "", type: "uint64" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "entropy",
    outputs: [
      { internalType: "contract IEntropyV2", name: "", type: "address" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getAllFulfilledResults",
    outputs: [
      {
        components: [
          { internalType: "uint64", name: "sequenceNumber", type: "uint64" },
          { internalType: "int256", name: "randomValue", type: "int256" },
          { internalType: "bytes32", name: "rawRandomNumber", type: "bytes32" },
          { internalType: "uint256", name: "timestamp", type: "uint256" },
          { internalType: "address", name: "requester", type: "address" },
          { internalType: "bool", name: "fulfilled", type: "bool" },
        ],
        internalType: "struct DumpEntropy.RandomResult[]",
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getLatestUserResult",
    outputs: [
      {
        components: [
          { internalType: "uint64", name: "sequenceNumber", type: "uint64" },
          { internalType: "int256", name: "randomValue", type: "int256" },
          { internalType: "bytes32", name: "rawRandomNumber", type: "bytes32" },
          { internalType: "uint256", name: "timestamp", type: "uint256" },
          { internalType: "address", name: "requester", type: "address" },
          { internalType: "bool", name: "fulfilled", type: "bool" },
        ],
        internalType: "struct DumpEntropy.RandomResult",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getRequestFee",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint64", name: "sequenceNumber", type: "uint64" },
    ],
    name: "getResult",
    outputs: [
      {
        components: [
          { internalType: "uint64", name: "sequenceNumber", type: "uint64" },
          { internalType: "int256", name: "randomValue", type: "int256" },
          { internalType: "bytes32", name: "rawRandomNumber", type: "bytes32" },
          { internalType: "uint256", name: "timestamp", type: "uint256" },
          { internalType: "address", name: "requester", type: "address" },
          { internalType: "bool", name: "fulfilled", type: "bool" },
        ],
        internalType: "struct DumpEntropy.RandomResult",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getUserRequests",
    outputs: [{ internalType: "uint64[]", name: "", type: "uint64[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint64", name: "", type: "uint64" }],
    name: "randomResults",
    outputs: [
      { internalType: "uint64", name: "sequenceNumber", type: "uint64" },
      { internalType: "int256", name: "randomValue", type: "int256" },
      { internalType: "bytes32", name: "rawRandomNumber", type: "bytes32" },
      { internalType: "uint256", name: "timestamp", type: "uint256" },
      { internalType: "address", name: "requester", type: "address" },
      { internalType: "bool", name: "fulfilled", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "requestRandomNumber",
    outputs: [{ internalType: "uint64", name: "", type: "uint64" }],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "", type: "address" },
      { internalType: "uint256", name: "", type: "uint256" },
    ],
    name: "userRequests",
    outputs: [{ internalType: "uint64", name: "", type: "uint64" }],
    stateMutability: "view",
    type: "function",
  },
];
