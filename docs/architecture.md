# AgentDAO architecture

```mermaid
flowchart TB
  subgraph ui [frontend]
    Next[Next.js dashboard]
  end
  subgraph agents [agent processes]
    P[proposer]
    R[researcher]
    D[devil]
    T[treasurer]
  end
  subgraph axl [Gensyn AXL nodes]
    N1[node api_port 9002]
    N2[node api_port 9012]
    N3[node api_port 9022]
    N4[node api_port 9032]
  end
  subgraph chain [0G testnet EVM]
    C[AgentDAO.sol]
  end
  subgraph ext [external services]
    ZS[0G Storage indexer]
    ZC[0G Compute API]
    ENS[ENS mainnet]
    KH[KeeperHub API]
    UQ[Uniswap quote API]
  end
  Next --> C
  P --> ZC
  P --> ZS
  P --> C
  P --> N1
  R --> ZC
  R --> ZS
  R --> N2
  D --> ZC
  D --> ZS
  D --> ENS
  D --> C
  D --> N3
  T --> ZS
  T --> C
  T --> KH
  T --> UQ
  T --> N4
  N1 <-->|mesh| N2
  N2 <-->|mesh| N3
  N3 <-->|mesh| N4
```

## Message flow

1. **Proposer** produces strategies (0G Compute), uploads JSON (0G Storage), `createProposal(contentHash)` on-chain, broadcasts `NEW_PROPOSALS` via AXL or in-process bus.
2. **Researcher** loads strategies by root hash, scores risks (Compute), uploads research blob, sends `RESEARCH_DONE`.
3. **Devil** merges proposals + research, picks reject/recommend (Compute), uploads verdict, sends `VOTE_READY`, optionally casts an on-chain vote.
4. **Treasurer** validates winner, votes, runs execution (KeeperHub preferred, direct 0-value tx fallback), optional Uniswap quote path, `markExecuted`, appends audit log to Storage.
