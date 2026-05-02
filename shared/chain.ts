import { defineChain } from "viem";
import { getChainId, getRpcUrl } from "./env.js";

export function getZGChain() {
  const id = getChainId();
  const rpc = getRpcUrl();
  return defineChain({
    id,
    name: "ZG",
    nativeCurrency: { name: "0G", symbol: "0G", decimals: 18 },
    rpcUrls: { default: { http: [rpc] } },
  });
}
