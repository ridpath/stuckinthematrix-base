import { GameState } from '../../types';
import { 
  BotLesson, 
  BOT_PERSONALITIES, 
  IRC_BOT_LESSONS, 
  AI_TUTOR_HINTS,
  getBotLessonsForLevel,
  getBotLessonByKeyword,
  getProgressiveHint
} from '../data/ircBots';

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
  private lessonQueue: BotLesson[] = [];
  private messageHistory: IRCMessage[] = [];

  constructor() {
    this.initializeLessonQueue();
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

    if (random < 0.05 && now - this.lastHintTime > this.hintCooldown) {
      const hint = this.generateHint(gameState);
      if (hint) {
        this.lastHintTime = now;
        return hint;
      }
    }

    if (random < 0.15) {
      return this.generateEducationalMessage(gameState);
    }

    if (random < 0.25) {
      return this.generateLevelContextualMessage(gameState);
    }

    return null;
  }

  private generateHint(gameState: GameState): IRCMessage | null {
    const timeSinceStart = Date.now() - gameState.levelStartTime;
    const attempts = gameState.attemptHistory.incorrectAttempts;

    const hintText = getProgressiveHint(gameState.level, timeSinceStart, attempts);
    
    if (!hintText) return null;

    const tutorBots = ['Overfien', 'Vulgar'];
    const bot = tutorBots[Math.floor(Math.random() * tutorBots.length)];

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: bot,
      message: hintText,
      isEducational: true,
      isSystem: false,
      color: 'text-yellow-500'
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

    for (const keyword of keywords) {
      if (keyword.length < 3) continue;

      const lesson = getBotLessonByKeyword(keyword);
      if (lesson) {
        return {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bot: lesson.bot,
          message: `@player ${lesson.message}`,
          isEducational: true,
          isSystem: false,
          color: this.getBotColor(lesson.bot)
        };
      }
    }

    const hintKeywords = ['hint', 'help', 'stuck', 'how', 'what', 'where'];
    if (keywords.some(kw => hintKeywords.includes(kw))) {
      const hints = AI_TUTOR_HINTS[gameState.level];
      if (hints && hints.length > 0) {
        const hintIndex = Math.min(
          gameState.attemptHistory.hintsUsed,
          hints.length - 1
        );
        
        return {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bot: 'Overfien',
          message: `@player ${hints[hintIndex]}`,
          isEducational: true,
          isSystem: false,
          color: 'text-yellow-500'
        };
      }
    }

    const botNames = Object.keys(BOT_PERSONALITIES);
    for (const keyword of keywords) {
      const matchedBot = botNames.find(bot => 
        bot.toLowerCase() === keyword.toLowerCase()
      );
      
      if (matchedBot) {
        const personality = BOT_PERSONALITIES[matchedBot];
        const relevantLessons = IRC_BOT_LESSONS.filter(lesson => 
          lesson.bot === matchedBot &&
          (!lesson.level || lesson.level <= gameState.level)
        );
        
        if (relevantLessons.length > 0) {
          const lesson = relevantLessons[Math.floor(Math.random() * relevantLessons.length)];
          return {
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            bot: matchedBot,
            message: `@player ${lesson.message}`,
            isEducational: true,
            isSystem: false,
            color: this.getBotColor(matchedBot)
          };
        }
      }
    }

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bot: 'Vulgar',
      message: '@player What the hell are you asking? Be more specific or RTFM.',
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
        lesson.difficulty === 'expert' || lesson.difficulty === 'advanced'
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
        message: '*** 916 represent. This is where legends were born.',
        isEducational: false,
        isSystem: true
      });

      const historicalMessages = [
        { bot: 'Captain_Crunch', message: 'The original blue box frequency was 2600 Hz. AT&T never saw it coming.' },
        { bot: 'The_Mentor', message: 'We made a world that you never understood. A world of electrons and switches.' },
        { bot: 'Condor', message: 'Kevin Mitnick here. Social engineering is still the most powerful exploit.' },
        { bot: 'Phiber_Optik', message: 'MOD vs LOD... those were the days. Real hacking, real skills.' }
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
      'Fyodor': 'text-blue-400'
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
      lesson.category === category &&
      (!lesson.level || lesson.level <= level)
    ).slice(0, 20);
  }

  public getLessonsByDifficulty(difficulty: string, count: number = 10): BotLesson[] {
    return IRC_BOT_LESSONS
      .filter(lesson => lesson.difficulty === difficulty)
      .sort(() => Math.random() - 0.5)
      .slice(0, count);
  }

  public getRandomLesson(): BotLesson {
    return IRC_BOT_LESSONS[Math.floor(Math.random() * IRC_BOT_LESSONS.length)];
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
}

export const ircBotService = new IRCBotService();
