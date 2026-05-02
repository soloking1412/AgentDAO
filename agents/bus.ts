import type { AgentWireMsg } from "../shared/messages.js";

export class DirectBus {
  readonly messages: AgentWireMsg[] = [];

  push(msg: AgentWireMsg) {
    this.messages.push(msg);
  }

  take(match: (m: AgentWireMsg) => boolean): AgentWireMsg | undefined {
    const idx = this.messages.findIndex(match);
    if (idx === -1) return undefined;
    return this.messages.splice(idx, 1)[0];
  }

  find(match: (m: AgentWireMsg) => boolean): AgentWireMsg | undefined {
    return this.messages.find(match);
  }
}
