import { Ctx, Hears, InjectBot, On, Start, Update } from "nestjs-telegraf";
import { Context, Telegraf } from "telegraf";
import { InjectRepository } from "@nestjs/typeorm";
import { Hook } from "@hooks/hooks.entity";
import { Repository } from "typeorm";
import { Sticker } from "@elements/entities/sticker.entity";
import { Inject } from "@nestjs/common";
import { MessageCacheService } from "../cache/message.cache.service";
import { VkService } from "@vk/vk.service";

@Update()
export class TelegramUpdate {
  constructor(
    @InjectRepository(Hook) private hooksRepository: Repository<Hook>,
    @InjectRepository(Sticker) private stickersRepository: Repository<Sticker>,
    @InjectBot()
    private bot: Telegraf<Context>,
    @Inject()
    private vkService: VkService,
    @Inject()
    private messageCache: MessageCacheService,
  ) {}

  @Start()
  async start(@Ctx() ctx: Context) {
    await ctx.reply("Hello world!");
  }

  @On("message_reaction")
  async onMessageReaction(@Ctx() ctx: Context): Promise<void> {
    // const reaction = ctx.reactions;
    // const id = await this.messageCache.getVkMessagePeerId(
    //   ctx.message!.message_id,
    // );
    // if (!id) {
    //   return;
    // }
    //
    // const message = await this.vkService.getChat(id);
    // message.pe;
  }

  @Hears("!ban")
  async ban(@Ctx() ctx: Context) {
    const hook = await this.hooksRepository.findOneBy({
      telegramTopic: ctx.message?.message_thread_id,
    });
    if (hook) {
      await this.bot.telegram.deleteForumTopic(
        process.env.TELEGRAM_CHAT_ID,
        hook.telegramTopic,
      );
      hook.banned = true;
      await this.hooksRepository.save(hook);
    }
  }

  @Hears("!clear")
  async clear(@Ctx() ctx: Context) {
    const hooks = await this.hooksRepository.find();
    for (const hook of hooks) {
      try {
        await this.bot.telegram.deleteForumTopic(
          process.env.TELEGRAM_CHAT_ID,
          hook.telegramTopic,
        );
      } catch (e) {}
    }
    await this.hooksRepository.clear();
    await this.stickersRepository.clear();
  }
}
