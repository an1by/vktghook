import { Inject, Injectable } from "@nestjs/common";
import { Cache, CACHE_MANAGER } from "@nestjs/cache-manager";
import { Message } from "@telegraf/types";
import { MessageContext } from "vk-io";
import { VkCachedMessage } from "#/types/VkCachedMessage";

@Injectable()
export class MessageCacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  public async save(
    vkContext: MessageContext,
    telegramMessages: (
      | Message.DocumentMessage
      | Message.PhotoMessage
      | Message.AudioMessage
      | Message.VideoMessage
      | Message.TextMessage
      | Message.VoiceMessage
      | null
    )[],
  ): Promise<void> {
    const telegramMessageIds = telegramMessages
      .filter((msg) => msg != null)
      .map((msg) => msg.message_id);
    await this.cacheManager.set(
      new VkCachedMessage(vkContext).toString(),
      telegramMessageIds,
      86400,
    );
  }

  public async getTelegramMessageIds(
    ctx: MessageContext,
  ): Promise<number[] | undefined> {
    const peerId = String(ctx.peerId);
    return this.cacheManager.get(peerId);
  }

  public async getVkCachedMessage(
    id: number,
  ): Promise<VkCachedMessage | undefined> {
    const keys = await this.cacheManager.store.keys();
    for (const key of keys) {
      const values = await this.cacheManager.store.get(key);
      if (values) {
        try {
          const array = values as number[];
          if (array.includes(id)) {
            return new VkCachedMessage(key);
          }
        } catch (e) {}
      }
    }
    return undefined;
  }
}
