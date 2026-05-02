// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AgentDAO {
    struct Proposal {
        uint256 id;
        string contentHash;
        uint256 votesFor;
        uint256 votesAgainst;
        bool executed;
        address winner;
    }

    address public immutable treasury;
    address public owner;

    mapping(uint256 => Proposal) public proposals;
    mapping(address => bool) public registeredAgents;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    uint256 public proposalCount;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event AgentRegistered(address indexed agent);
    event ProposalCreated(uint256 indexed id, string contentHash);
    event Voted(uint256 indexed proposalId, address indexed agent, bool support);
    event Executed(uint256 indexed proposalId, address indexed executor, address indexed winner);

    error NotOwner();
    error NotAgent();
    error AlreadyVoted();
    error InvalidProposal();
    error AlreadyExecuted();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyAgent() {
        if (!registeredAgents[msg.sender]) revert NotAgent();
        _;
    }

    constructor(address treasury_) {
        treasury = treasury_;
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        owner = newOwner;
        emit OwnershipTransferred(msg.sender, newOwner);
    }

    function registerAgent(address agent) external onlyOwner {
        registeredAgents[agent] = true;
        emit AgentRegistered(agent);
    }

    function createProposal(string calldata contentHash) external onlyAgent returns (uint256 id) {
        id = proposalCount++;
        proposals[id] = Proposal({
            id: id,
            contentHash: contentHash,
            votesFor: 0,
            votesAgainst: 0,
            executed: false,
            winner: address(0)
        });
        emit ProposalCreated(id, contentHash);
    }

    function vote(uint256 proposalId, bool support) external onlyAgent {
        if (proposalId >= proposalCount) revert InvalidProposal();
        if (hasVoted[proposalId][msg.sender]) revert AlreadyVoted();
        hasVoted[proposalId][msg.sender] = true;
        if (support) proposals[proposalId].votesFor++;
        else proposals[proposalId].votesAgainst++;
        emit Voted(proposalId, msg.sender, support);
    }

    function markExecuted(uint256 proposalId, address winner) external onlyAgent {
        if (proposalId >= proposalCount) revert InvalidProposal();
        Proposal storage p = proposals[proposalId];
        if (p.executed) revert AlreadyExecuted();
        p.executed = true;
        p.winner = winner;
        emit Executed(proposalId, msg.sender, winner);
    }

    function getProposal(uint256 id) external view returns (Proposal memory) {
        return proposals[id];
    }
}
