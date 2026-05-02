export type Strategy = {
  id: string;
  title: string;
  description: string;
  expectedOutcome?: string;
};

export type ResearchRow = {
  strategyId: string;
  confidenceScore: number;
  risks: string;
  verdict: string;
};

export type DevilVerdict = {
  rejectId: string;
  rejectReason: string;
  recommendId: string;
  recommendReason: string;
};

export type NewProposalsMsg = {
  type: "NEW_PROPOSALS";
  proposalId: string;
  storageKey: string;
};

export type ResearchDoneMsg = {
  type: "RESEARCH_DONE";
  proposalId: string;
  researchKey: string;
};

export type VoteReadyMsg = {
  type: "VOTE_READY";
  proposalId: string;
  verdictKey: string;
  winningStrategyId: string;
  proposalsStorageKey: string;
};

export type AgentWireMsg = NewProposalsMsg | ResearchDoneMsg | VoteReadyMsg;
