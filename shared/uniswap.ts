import type { Address } from "viem";

export type QuoteExactIn = {
  quoteDecimals?: string;
  quote?: string;
  amountOut?: string;
};

export async function quoteExactIn(params: {
  tokenIn: Address;
  tokenOut: Address;
  amountIn: bigint;
  chainId?: number;
}): Promise<{ amountOut: bigint; raw: unknown } | null> {
  const base = process.env.UNISWAP_API ?? "https://api.uniswap.org/v2";
  const chainId = params.chainId ?? Number(process.env.ZG_CHAIN_ID ?? "16602");
  const q = new URLSearchParams({
    tokenInAddress: params.tokenIn,
    tokenOutAddress: params.tokenOut,
    amount: params.amountIn.toString(),
    type: "exactIn",
    chainId: String(chainId),
  });

  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/quote?${q.toString()}`);
    if (!res.ok) return null;
    const raw = await res.json();
    const obj = raw as QuoteExactIn & Record<string, unknown>;
    const outStr = obj.amountOut ?? obj.quote ?? obj.quoteDecimals;
    if (!outStr) return null;
    return { amountOut: BigInt(String(outStr).split(".")[0] ?? outStr), raw };
  } catch {
    return null;
  }
}

export function applySlippageBps(amountOut: bigint, slippageBps: bigint): bigint {
  return (amountOut * (10000n - slippageBps)) / 10000n;
}
