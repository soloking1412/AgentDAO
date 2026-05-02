import { getComputeKey, getComputeUrl } from "./env.js";
import { parseJsonLoose } from "./json.js";

export async function runInference(prompt: string, model = "qwen2.5"): Promise<string> {
  const url = `${getComputeUrl().replace(/\/$/, "")}/v1/chat/completions`;
  const key = getComputeKey();
  if (!key) throw new Error("ZG_COMPUTE_KEY not set");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
      temperature: 0.2,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Compute HTTP ${res.status}: ${errText}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Compute response missing choices[0].message.content");
  return content;
}

export async function runInferenceJson<T>(prompt: string, model?: string): Promise<T> {
  const raw = await runInference(
    `${prompt}\n\nRespond with valid JSON only. No markdown fences.`,
    model,
  );
  return parseJsonLoose<T>(raw);
}
