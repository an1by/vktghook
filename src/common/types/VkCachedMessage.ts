import { MessageContext } from "vk-io";

export class VkCachedMessage {
  peerId: number;
  conversationMessageId: number;

  constructor(ctx: MessageContext | string) {
    if (typeof ctx === "string") {
      const split = ctx.split("_");
      this.peerId = Number(split[0]);
      this.conversationMessageId = Number(split[1]);
    } else {
      this.peerId = ctx.peerId;
      this.conversationMessageId = ctx.conversationMessageId!;
    }
  }

  toString() {
    return `${this.peerId}_${this.conversationMessageId}`;
  }
}
