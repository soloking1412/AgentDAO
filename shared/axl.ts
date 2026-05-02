const axlBase = (port: number) => `http://127.0.0.1:${port}`;

export async function axlSend(port: number, destinationPeerIdHex: string, body: string | Uint8Array) {
  const payload = typeof body === "string" ? body : Buffer.from(body);
  const res = await fetch(`${axlBase(port)}/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Destination-Peer-Id": destinationPeerIdHex,
    },
    body: payload as BodyInit,
  });
  if (!res.ok) throw new Error(`AXL send failed ${res.status}: ${await res.text()}`);
}

export async function axlRecv(port: number): Promise<ArrayBuffer> {
  const res = await fetch(`${axlBase(port)}/recv`);
  if (!res.ok) throw new Error(`AXL recv failed ${res.status}: ${await res.text()}`);
  return res.arrayBuffer();
}

export async function axlTopology(port: number): Promise<unknown> {
  const res = await fetch(`${axlBase(port)}/topology`);
  if (!res.ok) throw new Error(`AXL topology failed ${res.status}: ${await res.text()}`);
  return res.json() as Promise<unknown>;
}

export function encodeAxlJson(msg: unknown): string {
  return JSON.stringify(msg);
}

export function decodeAxlJson(buf: ArrayBuffer): unknown {
  const text = Buffer.from(buf).toString("utf8");
  if (!text) throw new Error("Empty AXL message");
  return JSON.parse(text) as unknown;
}
