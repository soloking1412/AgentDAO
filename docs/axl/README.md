# Gensyn AXL local mesh

Build the `node` binary from [gensyn-ai/axl](https://github.com/gensyn-ai/axl) (`make build` or `go build -o node ./cmd/node/`).

Each AgentDAO agent talks to a dedicated local HTTP bridge:

| Role | Default `api_port` | Env override |
|------|-------------------|--------------|
| proposer | 9002 | `AXL_PROPOSER_API_PORT` |
| researcher | 9012 | `AXL_RESEARCHER_API_PORT` |
| devil | 9022 | `AXL_DEVIL_API_PORT` |
| treasurer | 9032 | `AXL_TREASURER_API_PORT` |

Example second node config snippet:

```json
{
  "PrivateKeyPath": "private-2.pem",
  "Peers": [],
  "api_port": 9012,
  "tcp_port": 7001
}
```

After startup, read identities:

```bash
curl -s http://127.0.0.1:9002/topology
```

Set peer hex keys in `.env`:

- `RESEARCHER_PEER_ID`, `DEVIL_PEER_ID`, `TREASURER_PEER_ID` for sends from proposer / researcher / devil.

Send path used by `shared/axl.ts`:

- `POST http://127.0.0.1:<api_port>/send` with header `X-Destination-Peer-Id` and JSON body bytes.
- `GET .../recv` to drain inbound payloads.
- `GET .../topology` for local peer metadata.

For full offline demos use `pnpm agentdao run -- "goal"` (in-process `DirectBus`; no AXL required).
