import { GameState } from '../../types';
import { factPoolFor, pickFact } from '../data/irc/factPools';
import { 
  BotLesson, 
  BOT_PERSONALITIES, 
  IRC_BOT_LESSONS, 
  AI_TUTOR_HINTS,
  getBotLessonsForLevel,
  getBotLessonByKeyword,
  getProgressiveHint,
  getPartyMessage,
  getEasterEggResponse,
  getTimeBasedMessage,
  getTriviaQuestion,
  getDare,
  getShoutout,
  getReputationTitle,
  generateNickname,
  BotConversation,
  BOT_CONVERSATIONS,
  getRandomConversation,
  getBotMentionResponse
} from '../data/ircBots';
import { levelIrcHint } from '../data/levelPedagogy';

export interface IRCMessage {
  timestamp: string;
  bot: string;
  message: string;
  isEducational: boolean;
  isSystem: boolean;
  color?: string;
}

export class IRCBotService {
  private lastHintTime: number = 0;
  private hintCooldown: number = 120000;
  private hintCursor: number = 0;
  private lessonQueue: BotLesson[] = [];
  private messageHistory: IRCMessage[] = [];
  private drunkBots: Set<string> = new Set();
  private lastPartyTime: number = 0;
  private partyCooldown: number = 300000;
  private lastTimeBasedEvent: number = 0;
  private timeBasedEventCooldown: number = 600000;
  private activeTriviaQuestion: any = null;
  private lastChaosEvent: number = 0;
  private chaosEventCooldown: number = 900000;
  private lastConversationTime: number = 0;
  private conversationCooldown: number = 240000;
  private activeConversation: BotConversation | null = null;
  private conversationMessageQueue: Array<{ bot: string; message: string; delay: number }> = [];

  constructor() {
    this.initializeLessonQueue();
    this.initializePartyMode();
  }

  private initializePartyMode(): void {
    setInterval(() => {
      this.maybeToggleDrunkState();
    }, 180000);
  }

  private maybeToggleDrunkState(): void {
    const partyBots = ['DarkTangent', 'Dual_Core', 'YTCracker', 'Phreak_Nic', 'Warez_Dood'];
    
    partyBots.forEach(bot => {
      const personality = BOT_PERSONALITIES[bot];
      if (personality && personality.canGetDrunk) {
        if (Math.random() < 0.3) {
          if (this.drunkBots.has(bot)) {
            this.drunkBots.delete(bot);
          } else {
            this.drunkBots.add(bot);
          }
        }
      }
    });
  }

  private initializeLessonQueue(): void {
    this.lessonQueue = IRC_BOT_LESSONS
      .filter(lesson => lesson.difficulty === 'beginner')
      .sort(() => Math.random() - 0.5)
      .slice(0, 10);
  }

  public generateMessage(gameState: GameState): IRCMessage | null {
    const now = Date.now();
    const random = Math.random();

    if (random < 0.02 && now - this.lastConversationTime > this.conversationCooldown) {
      const condition = this.determineConversationCondition();
      const conv = this.startConversation(condition);
      if (conv) {
        this.lastConversationTime = now;
        return conv;
      }
    }

    if (random < 0.05 && now - this.lastChaosEvent > this.chaosEventCooldown) {
      const chaos = this.generateChaosEvent();
      if (chaos) {
        this.lastChaosEvent = now;
        return chaos;
      }
    }

    if (random < 0.07 && now - this.lastTimeBasedEvent > this.timeBasedEventCooldown) {
      const timeEvent = this.generateTimeBasedEvent();
      if (timeEvent) {
        this.lastTimeBasedEvent = now;
        return timeEvent;
      }
    }

    if (random < 0.10 && now - this.lastPartyTime > this.partyCooldown) {
      const party = this.generatePartyMessage();
      if (party) {
        this.lastPartyTime = now;
        return party;
      }
    }

    if (random < 0.12) {
      const drunk = this.generateDrunkMessage();
      if (drunk) return drunk;
    }

    if (random < 0.14 && now - this.lastHintTime > this.hintCooldown) {
      const hint = this.generateHint(gameState);
      if (hint) {
        this.lastHintTime = now;
        return hint;
      }
    }

    if (random < 0.24) {
      return this.generateEducationalMessage(gameState);
    }

    if (random < 0.34) {
      return this.generateLevelContextualMessage(gameState);
    }

    if (random < 0.37) {
      return this.generateBotArgument();
    }

    if (random < 0.40) {
      return this.generateCultureMessage();
    }

    return null;
  }

  private generateHint(gameState: GameState): IRCMessage | null {
    const timeSinceStart = Date.now() - gameState.levelStartTime;
    const attempts = gameState.attemptHistory.incorrectAttempts;

    const ladderHint = getProgressiveHint(gameState.level, timeSinceStart, attempts);
    if (!ladderHint) return null;

    const tutorBots: Array<'Overfien' | 'Vulgar'> = ['Overfien', 'Vulgar'];
    const bot = tutorBots[this.hintCursor % tutorBots.length];
    this.hintCursor += 1;
    const step = Math.max(0, (Number(gameState.attemptHistory.hintsUsed) || 0) + (attempts > 2 ? 1 : 0));
    const hintText = levelIrcHint(gameState.level, bot, step) || ladderHint;

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: hintText,
      isEducational: true,
      isSystem: false,
      color: bot === 'Vulgar' ? 'text-red-400' : 'text-yellow-500'
    };
  }

  private generateEducationalMessage(gameState: GameState): IRCMessage | null {
    const lessons = getBotLessonsForLevel(gameState.level, 20);
    
    if (lessons.length === 0) return null;

    const lesson = lessons[Math.floor(Math.random() * lessons.length)];

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: lesson.bot,
      message: lesson.message,
      isEducational: lesson.personality === 'educational' || lesson.personality === 'mentor',
      isSystem: false,
      color: this.getBotColor(lesson.bot)
    };
  }

  private generateLevelContextualMessage(gameState: GameState): IRCMessage | null {
    let category: string = 'general';
    
    if (gameState.level >= 31 && gameState.level <= 45) {
      category = 'buffer_overflow';
    } else if (gameState.level >= 21 && gameState.level <= 30) {
      category = 'reverse_engineering';
    } else if (gameState.level >= 11 && gameState.level <= 20) {
      category = 'assembly';
    } else if (gameState.level >= 1 && gameState.level <= 10) {
      category = 'exploitation';
    }

    const categoryLessons = IRC_BOT_LESSONS.filter(lesson =>
      !lesson.id.startsWith('hint_') &&
      lesson.category === category &&
      (!lesson.level || lesson.level <= gameState.level)
    );

    if (categoryLessons.length === 0) return null;

    const lesson = categoryLessons[Math.floor(Math.random() * categoryLessons.length)];

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: lesson.bot,
      message: lesson.message,
      isEducational: lesson.personality === 'educational' || lesson.personality === 'mentor',
      isSystem: false,
      color: this.getBotColor(lesson.bot)
    };
  }

  public handleMention(mention: string, gameState: GameState): IRCMessage | null {
    const keywords = mention.toLowerCase().split(' ');
    // Reply to the player's chosen handle (never a literal placeholder nick).
    const playerNick = gameState.lore?.handle || 'guest';

    // NisargDaemon does not speak in this channel. The regulars point people at the
    // tutor panel instead, which keeps the AI in one place and the channel human.
    const wantsNisargDaemon = keywords.some(k =>
      ['nisargdaemon', '@nisargdaemon', 'neo', '@neo', 'oracle'].includes(k.replace(/[,:!?]+$/, ''))
    );
    if (wantsNisargDaemon) {
      const redirects = [
        'NisargDaemon does not take questions in here. Open the AI Tutor window; he answers there.',
        'Wrong room. NisargDaemon sits in the AI Tutor window. Go ask him yourself.',
        'He is not in this channel. AI Tutor window, top bar. You will find him.',
        'You want the one who asks the questions back. AI Tutor window.',
        'Ask the Source, not us. AI Tutor window; he is already waiting.',
        'We do not do riddles in here. NisargDaemon does. AI Tutor window.',
      ];
      return {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bot: 'Vulgar',
        message: `@${playerNick} ${redirects[Math.floor(Math.random() * redirects.length)]}`,
        isEducational: true,
        isSystem: false,
        color: this.getBotColor('Vulgar')
      };
    }

    const botNames = Object.keys(BOT_PERSONALITIES);
    
    let mentionedBot = '';
    for (const keyword of keywords) {
      const matchedBot = botNames.find(bot => 
        bot.toLowerCase() === keyword.toLowerCase() || 
        `@${bot.toLowerCase()}` === keyword.toLowerCase()
      );
      if (matchedBot) {
        mentionedBot = matchedBot;
        break;
      }
    }

    if (mentionedBot) {
      const isDrunk = this.drunkBots.has(mentionedBot);
      const hintKeywords = ['hint', 'help', 'stuck', 'how'];
      const sarcasticKeywords = ['stupid', 'dumb', 'easy'];
      
      let context = 'normal';
      if (keywords.some(kw => hintKeywords.includes(kw))) {
        context = 'helpful';
      } else if (keywords.some(kw => sarcasticKeywords.includes(kw))) {
        context = 'sarcastic';
      }
      
      const response = getBotMentionResponse(mentionedBot, isDrunk, context);

      const relevantLesson = getBotLessonByKeyword(keywords.join(' '), gameState.level);
      let finalMessage = `@${playerNick} ${response}`;

      if (context === 'helpful' && (mentionedBot === 'Overfien' || mentionedBot === 'Vulgar')) {
        const step = Math.max(0, Number(gameState.attemptHistory?.hintsUsed) || 0);
        const levelLine = levelIrcHint(gameState.level, mentionedBot, step);
        if (levelLine) finalMessage += ` ${levelLine}`;
      } else if (relevantLesson && relevantLesson.bot === mentionedBot && context === 'helpful') {
        finalMessage += ` ${relevantLesson.message}`;
      } else if ((mentionedBot === 'jduck' || mentionedBot === 'Schneier') && /\b(fact|facts|knowledge|trivia|tell me something|random)\b/i.test(mention)) {
        const pool = factPoolFor(mentionedBot);
        if (pool) finalMessage += ` ${pickFact(pool)}`;
      }
      
      return {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bot: mentionedBot,
        message: finalMessage,
        isEducational: context === 'helpful',
        isSystem: false,
        color: this.getBotColor(mentionedBot)
      };
    }

    const hintKeywords = ['hint', 'help', 'stuck', 'how', 'what', 'where'];
    if (keywords.some(kw => hintKeywords.includes(kw))) {
      const hints = AI_TUTOR_HINTS[gameState.level];
      if (hints && hints.length > 0) {
        const bot: 'Overfien' | 'Vulgar' = this.hintCursor % 2 === 0 ? 'Overfien' : 'Vulgar';
        this.hintCursor += 1;
        const hintIndex = Math.min(
          Number(gameState.attemptHistory.hintsUsed) || 0,
          hints.length - 1
        );
        const levelLine = levelIrcHint(gameState.level, bot, hintIndex) || hints[hintIndex];
        const isDrunk = this.drunkBots.has(bot);
        const greeting = getBotMentionResponse(bot, isDrunk, 'helpful');

        return {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bot,
          message: `@${playerNick} ${greeting} ${levelLine}`,
          isEducational: true,
          isSystem: false,
          color: bot === 'Vulgar' ? 'text-red-400' : 'text-yellow-500'
        };
      }
    }

    for (const keyword of keywords) {
      if (keyword.length < 3) continue;

      const lesson = getBotLessonByKeyword(keyword, gameState.level);
      if (lesson) {
        const isDrunk = this.drunkBots.has(lesson.bot);
        const greeting = getBotMentionResponse(lesson.bot, isDrunk, 'helpful');
        
        return {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bot: lesson.bot,
          message: `@${playerNick} ${greeting} ${lesson.message}`,
          isEducational: true,
          isSystem: false,
          color: this.getBotColor(lesson.bot)
        };
      }
    }

    const isDrunkVulgar = this.drunkBots.has('Vulgar');
    const vulgarResponse = getBotMentionResponse('Vulgar', isDrunkVulgar, 'sarcastic');
    
    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: 'Vulgar',
      message: `@${playerNick} ${vulgarResponse}`,
      isEducational: false,
      isSystem: false,
      color: 'text-red-500'
    };
  }

  public getChannelBotMessages(channel: string, gameState: GameState): IRCMessage[] {
    const messages: IRCMessage[] = [];

    if (channel === '#underground') {
      messages.push({
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bot: 'System',
        message: '*** Welcome to #underground - Where the real hackers gather',
        isEducational: false,
        isSystem: true
      });

      const lessons = getBotLessonsForLevel(gameState.level, 5);
      lessons.forEach(lesson => {
        messages.push({
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bot: lesson.bot,
          message: lesson.message,
          isEducational: lesson.personality === 'educational' || lesson.personality === 'mentor',
          isSystem: false,
          color: this.getBotColor(lesson.bot)
        });
      });
    }

    if (channel === '#the_underground' && gameState.mentorChannelUnlocked) {
      messages.push({
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bot: 'The_Mentor',
        message: 'Welcome to the inner circle. Here, we share knowledge the world isnt ready for.',
        isEducational: true,
        isSystem: false,
        color: 'text-purple-400'
      });

      const advancedLessons = IRC_BOT_LESSONS.filter(lesson =>
        !lesson.id.startsWith('hint_') &&
        (lesson.difficulty === 'expert' || lesson.difficulty === 'advanced')
      ).slice(0, 10);

      advancedLessons.forEach(lesson => {
        messages.push({
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bot: lesson.bot,
          message: lesson.message,
          isEducational: true,
          isSystem: false,
          color: this.getBotColor(lesson.bot)
        });
      });
    }

    if (channel === '#sacramento_bridge' && gameState.sacBridgeUnlocked) {
      messages.push({
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bot: 'System',
        message: '*** #sacramento_bridge — fictional relay transcript. The 916 tape is a carrier recording, not the parley.',
        isEducational: false,
        isSystem: true
      });

      const historicalMessages = [
        { bot: 'BridgeRelay', message: 'Relay tape 916: this is a recorded line, not the off-the-record room.' },
        { bot: 'BridgeRelay', message: 'No flags on the bridge. Bring an argument, not a recruiting pitch.' },
        { bot: 'BridgeRelay', message: 'The charter is a reading-room draft. Nothing was signed by either crew.' }
      ];

      historicalMessages.forEach(msg => {
        messages.push({
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bot: msg.bot,
          message: msg.message,
          isEducational: true,
          isSystem: false,
          color: this.getBotColor(msg.bot)
        });
      });
    }

    return messages;
  }

  private getBotColor(botName: string): string {
    const colorMap: Record<string, string> = {
      'Overfien': 'text-yellow-500',
      'Vulgar': 'text-red-500',
      'AlephOne': 'text-blue-400',
      'elfmaster': 'text-emerald-400',
      'jduck': 'text-cyan-600',
      'The_Mentor': 'text-purple-400',
      'fogame': 'text-green-600',
      'Schneier': 'text-blue-400',
      'Captain_Crunch': 'text-orange-400',
      'Condor': 'text-purple-400',
      'Phiber_Optik': 'text-purple-400',
      'Dark_Dante': 'text-purple-400',
      'Solar_Designer': 'text-blue-400',
      'DarkTangent': 'text-blue-400',
      'hdmoore': 'text-blue-400',
      'Fyodor': 'text-blue-400',
      'Dual_Core': 'text-pink-500',
      'YTCracker': 'text-purple-500',
      'Phreak_Nic': 'text-green-400',
      'Warez_Dood': 'text-orange-500',
      'Script_Kiddie': 'text-gray-400',
      'mudge': 'text-blue-300'
    };

    return colorMap[botName] || 'text-cyan-600';
  }

  public shouldSendMessage(personality: string): boolean {
    const config = BOT_PERSONALITIES[personality];
    if (!config) return Math.random() < 0.15;
    
    return Math.random() < config.messageFrequency;
  }

  public getLessonsByCategory(category: string, level: number): BotLesson[] {
    return IRC_BOT_LESSONS.filter(lesson =>
      !lesson.id.startsWith('hint_') &&
      lesson.category === category &&
      (!lesson.level || lesson.level <= level)
    ).slice(0, 20);
  }

  public getLessonsByDifficulty(difficulty: string, count: number = 10): BotLesson[] {
    return IRC_BOT_LESSONS
      .filter(lesson => !lesson.id.startsWith('hint_') && lesson.difficulty === difficulty)
      .sort(() => Math.random() - 0.5)
      .slice(0, count);
  }

  public getRandomLesson(): BotLesson {
    const lessons = IRC_BOT_LESSONS.filter(lesson => !lesson.id.startsWith('hint_'));
    return lessons[Math.floor(Math.random() * lessons.length)];
  }

  public addToHistory(message: IRCMessage): void {
    this.messageHistory.push(message);
    if (this.messageHistory.length > 100) {
      this.messageHistory.shift();
    }
  }

  public getHistory(): IRCMessage[] {
    return this.messageHistory;
  }

  public clearHistory(): void {
    this.messageHistory = [];
  }

  private generatePartyMessage(): IRCMessage | null {
    const categories = ['con_announcements', 'music_culture', 'phreaking_stories', 'bbs_nostalgia', 'warez_talk'];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const message = getPartyMessage(category);
    
    if (!message) return null;

    const partyBots = ['DarkTangent', 'Dual_Core', 'YTCracker', 'Phreak_Nic', 'Warez_Dood'];
    const bot = partyBots[Math.floor(Math.random() * partyBots.length)];

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: message,
      isEducational: false,
      isSystem: false,
      color: this.getBotColor(bot)
    };
  }

  private generateDrunkMessage(): IRCMessage | null {
    if (this.drunkBots.size === 0) return null;

    const drunkBotArray = Array.from(this.drunkBots);
    const bot = drunkBotArray[Math.floor(Math.random() * drunkBotArray.length)];
    const message = getPartyMessage('drunk_messages');

    if (!message) return null;

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: message,
      isEducational: false,
      isSystem: false,
      color: 'text-pink-400'
    };
  }

  private generateBotArgument(): IRCMessage | null {
    const message = getPartyMessage('arguments');
    if (!message) return null;

    const argumentBots = ['jduck', 'mudge', 'elfmaster', 'AlephOne', 'Schneier'];
    const bot = argumentBots[Math.floor(Math.random() * argumentBots.length)];

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: message,
      isEducational: false,
      isSystem: false,
      color: 'text-orange-400'
    };
  }

  private generateCultureMessage(): IRCMessage | null {
    const categories = ['music_culture', 'phreaking_stories', 'bbs_nostalgia'];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const message = getPartyMessage(category);
    
    if (!message) return null;

    let bot = 'Dual_Core';
    if (category === 'phreaking_stories') bot = 'Phreak_Nic';
    if (category === 'bbs_nostalgia') bot = 'Warez_Dood';

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: message,
      isEducational: false,
      isSystem: false,
      color: this.getBotColor(bot)
    };
  }

  private generateTimeBasedEvent(): IRCMessage | null {
    const message = getTimeBasedMessage();
    if (!message) return null;

    const bot = 'DarkTangent';

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: message,
      isEducational: false,
      isSystem: true,
      color: 'text-cyan-400'
    };
  }

  private generateChaosEvent(): IRCMessage | null {
    const message = getPartyMessage('chaos_events');
    if (!message) return null;

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: 'System',
      message: message,
      isEducational: false,
      isSystem: true,
      color: 'text-red-400'
    };
  }

  public handleEasterEgg(command: string): IRCMessage[] {
    const responses = getEasterEggResponse(command);
    if (responses.length === 0) return [];

    return responses.map((msg, index) => ({
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: index === 0 ? 'System' : ['DarkTangent', 'Dual_Core', 'YTCracker'][index % 3],
      message: msg,
      isEducational: false,
      isSystem: index === 0,
      color: index === 0 ? 'text-green-400' : 'text-cyan-400'
    }));
  }

  public startTrivia(): IRCMessage | null {
    const question = getTriviaQuestion();
    if (!question) return null;

    this.activeTriviaQuestion = question;

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: 'DarkTangent',
      message: `🎮 TRIVIA TIME! ${question.q} [Difficulty: ${question.difficulty}]`,
      isEducational: false,
      isSystem: false,
      color: 'text-yellow-400'
    };
  }

  public checkTriviaAnswer(answer: string): IRCMessage | null {
    if (!this.activeTriviaQuestion) return null;

    const isCorrect = answer.toLowerCase().includes(this.activeTriviaQuestion.a.toLowerCase());
    const response = isCorrect 
      ? `🎉 CORRECT! The answer was: ${this.activeTriviaQuestion.a}`
      : `❌ Wrong! The answer was: ${this.activeTriviaQuestion.a}`;

    this.activeTriviaQuestion = null;

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: 'DarkTangent',
      message: response,
      isEducational: false,
      isSystem: false,
      color: isCorrect ? 'text-green-400' : 'text-red-400'
    };
  }

  public sendDare(): IRCMessage | null {
    const dare = getDare();
    if (!dare) return null;

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: 'jduck',
      message: dare,
      isEducational: false,
      isSystem: false,
      color: 'text-purple-400'
    };
  }

  public sendTrashTalk(): IRCMessage | null {
    const message = getPartyMessage('trash_talk');
    if (!message) return null;

    const bot = 'jduck';

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: message,
      isEducational: false,
      isSystem: false,
      color: 'text-red-400'
    };
  }

  public sendShoutout(level: number, handle?: string | null): IRCMessage | null {
    const message = getShoutout(level, handle || 'guest');
    if (!message) return null;

    const bot = 'DarkTangent';

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: message,
      isEducational: false,
      isSystem: false,
      color: 'text-green-400'
    };
  }

  public getPlayerReputation(level: number): string {
    return getReputationTitle(level);
  }

  public generatePlayerNickname(): string {
    return generateNickname();
  }

  public sendReputationUpdate(level: number): IRCMessage {
    const title = getReputationTitle(level);
    
    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: 'System',
      message: `🎖️ Your reputation has been updated: ${title}`,
      isEducational: false,
      isSystem: true,
      color: 'text-yellow-400'
    };
  }

  private determineConversationCondition(): string {
    const hasDrunkBots = this.drunkBots.size > 0;
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay();
    const isFridayNight = day === 5 && hour >= 18;
    
    if (hasDrunkBots && Math.random() < 0.3) {
      return 'drunk';
    }
    
    if (isFridayNight && Math.random() < 0.4) {
      return 'party';
    }
    
    if (Math.random() < 0.35) {
      return 'educational';
    }
    
    if (Math.random() < 0.3) {
      return 'argument';
    }
    
    return 'random';
  }

  private startConversation(condition?: string): IRCMessage | null {
    const conversation = getRandomConversation(condition);
    if (!conversation) return null;
    
    this.activeConversation = conversation;
    
    if (conversation.messages.length === 0) return null;
    
    const firstMessage = conversation.messages[0];
    
    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: firstMessage.bot,
      message: firstMessage.message,
      isEducational: conversation.triggerCondition === 'educational',
      isSystem: false,
      color: this.getBotColor(firstMessage.bot)
    };
  }

  public getConversationMessages(): Array<{ bot: string; message: string; delay: number }> {
    if (!this.activeConversation) return [];
    
    const messages = this.activeConversation.messages.slice(1).map((msg, index) => ({
      bot: msg.bot,
      message: msg.message,
      delay: msg.delay || 2000
    }));
    
    this.activeConversation = null;
    
    return messages;
  }

  public triggerConversationByType(type: 'party' | 'drunk' | 'educational' | 'argument'): IRCMessage | null {
    return this.startConversation(type);
  }

  public isBotDrunk(botName: string): boolean {
    return this.drunkBots.has(botName);
  }

  public getDrunkBots(): string[] {
    return Array.from(this.drunkBots);
  }
}

export const ircBotService = new IRCBotService();
