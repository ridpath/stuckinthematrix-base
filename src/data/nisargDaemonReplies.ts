/**
 * The voice behind NisargDaemon in the channel.
 *
 * Two influences, deliberately blended: NisargDaemon from the film, who offers a
 * choice and then refuses to walk the path for you, and Nisargadatta Maharaj,
 * who answers a question about the world by asking who is asking it.
 *
 * Rules of the voice:
 *   - Never a step-by-step instruction. Not once.
 *   - Always turn the player back toward their own observation.
 *   - Answer the question underneath the question.
 *   - Stay short. A long answer is a lecture, and a lecture is not a nudge.
 *
 * There is no model behind this. It is a rule table, so it answers instantly,
 * costs nothing, and cannot be talked into giving the level away.
 */

export interface NisargDaemonRule {
  id: string;
  test: RegExp;
  replies: string[];
}

/**
 * Ordered most specific first: the first rule that matches answers.
 */
/**
 * A much wider conversational layer. These are placed before the catch-all so a
 * player can talk to the tutor about almost anything and still be answered in
 * voice, with no model and no key involved.
 */
const NISARGDAEMON_EXTRA_RULES: NisargDaemonRule[] = [
  {
    id: 'greeting',
    test: /^\s*(hi|hey|hello|yo|sup|gm|morning|good (morning|evening)|greetings)\b/i,
    replies: [
      "You arrive. What have you noticed since you got here?",
      "Hello. The machine has been waiting without impatience. Can you say the same?",
      "You speak first. Most people never do.",
      "Greetings. What is the last thing you verified rather than assumed?",
      "You are here. That is already a choice.",
      "Morning or night does not matter in here. Attention does.",
      "Hello. Sit with the problem a moment before you touch a tool.",
      "You came back. That is the rarest skill in this game.",
      "I hear you. Now tell me what the level is asking, in your own words.",
      "Greetings. The screen is not the work. You are.",
      "You called. I answered. The rest was always yours.",
      "Hello. What are you avoiding right now?",
    ],
  },
  {
    id: 'thanks',
    test: /\b(thanks|thank you|thx|ty|appreciate|helpful)\b/i,
    replies: [
      "Do not thank me. Thank the observation you finally made.",
      "You did the work. I only refused to do it for you.",
      "Gratitude is fine. Keep the habit that earned it.",
      "The thanks belong to the version of you that kept looking.",
      "You are welcome. Now teach it to someone who is still stuck.",
      "Do not thank the mirror for your face.",
      "I gave you nothing but a better question.",
      "Save your thanks. Spend it on the next level.",
      "You are welcome. Notice that it did not feel like help at the time.",
      "Good. Remember this feeling when the next one resists you.",
    ],
  },
  {
    id: 'farewell',
    test: /\b(bye|goodbye|quit|leaving|signing off|see you|later|gn)\b/i,
    replies: [
      "Go. The exit is a habit, not a place.",
      "You leave with what you found. That is the only luggage allowed.",
      "Leaving is also a choice. Make it deliberately.",
      "The simulation will still be here. Will the same be true of your patience?",
      "Walk out the way you walked in. Curious.",
      "You are not escaping. You are continuing elsewhere.",
      "Go rest. The problem is patient and so am I.",
      "Signing off is not surrender if you know where you stopped.",
      "Until then. Keep the habit of looking.",
      "The door was never locked from the outside.",
    ],
  },
  {
    id: 'why-bother',
    test: /\b(why bother|pointless|whats the point|what's the point|no point|who cares|waste of time)\b/i,
    replies: [
      "If it is pointless, why did you open it? That answer is more useful than mine.",
      "The point is not the level. It is the habit the level is building.",
      "You are asking whether it matters. That question is the first honest one today.",
      "Nothing here is required. Everything here is available.",
      "Purpose is not found in a task. It is brought to it.",
      "You want the game to mean something. Start by meaning something in it.",
      "The machine does not care. That is precisely why your caring is visible.",
      "Every skill you have was once a pointless repetition.",
      "You are not bored. You are between two understandings.",
      "The point is that you can see the mechanism at all. Most cannot.",
      "Ask instead: what would have to be true for this to be worth it?",
      "Meaning is not in the level file. It is in what you do with the mechanism.",
    ],
  },
  {
    id: 'too-hard',
    test: /\b(too hard|too difficult|impossible|give up|quitting|cant do it|can't do it|not smart)\b/i,
    replies: [
      "Hard is a description of your current model, not of the problem.",
      "You are not incapable. You are under-observed.",
      "The people who beat this were not smarter. They were slower to assume.",
      "Difficulty is the resistance of an assumption you have not found yet.",
      "You are allowed to stop. You are not allowed to call it impossible and be wrong.",
      "Nobody is good at this. Some are just comfortable being confused for longer.",
      "The level does not know your IQ. It knows your next action.",
      "Give up on the approach, not the goal.",
      "If it were easy you would learn nothing and remember less.",
      "You are one observation away. That is not a comfort, it is a fact.",
      "The wall is not measuring you. Your reaction to it is.",
      "Take the smallest possible next step. Then take another one.",
    ],
  },
  {
    id: 'tool-choice',
    test: /\b(which tool|what tool|should i use|what do i use|scanner or|hex or|debugger|monitor or|fuzzer or|scripting or)\b/i,
    replies: [
      "Which tool shows you the reason, not just the number? Start there.",
      "The Scanner answers what. The Hex Editor answers where. The Debugger answers why.",
      "Use the tool that makes you describe the problem in a sentence.",
      "A tool is a way of asking. Which question are you asking?",
      "If you do not know the layout, do not reach for the value.",
      "The Fuzzer searches. You decide. Do not swap those roles.",
      "Choose the tool whose output you can predict. If you cannot predict it, you learn nothing.",
      "Three tools can solve most levels. Only one will teach you this one.",
      "The Monitor is for structure. The Scanner is for change. The Workshop is for control.",
      "Use the one you have been avoiding. It is usually avoiding a reason.",
      "Scripting turns repetition into a single decision. Is this repetitive?",
      "Start with the tool that shows the most and does the least.",
      "Whatever you choose, say what you expect first. Then look.",
      "The right tool is the one that makes the next question obvious.",
    ],
  },
  {
    id: 'what-level',
    test: /\b(what level|where am i|what is this level|what am i doing|explain this level|current level)\b/i,
    replies: [
      "Read the objective bar. It is the least misleading documentation you have.",
      "The node number is not the lesson. Its symbols are.",
      "Look at the known symbols. They are the level telling you what it cares about.",
      "You are on a level that has already taught you everything it needs you to know.",
      "The technique line is a name for your problem. Say it aloud.",
      "Ask what the level changed from the last one. That difference is the lesson.",
      "Every node is a small real problem. Which real problem is this?",
      "The briefing is short because it expects you to look, not read.",
      "You are inside a mechanism. Name the mechanism before you name the value.",
      "If the objective confuses you, the symbols will clarify it.",
      "This level is a question phrased as a wall. What is it asking?",
      "Look at what the level gives you for free. That is your anchor.",
    ],
  },
  {
    id: 'progress',
    test: /\b(am i close|how close|doing it right|on the right track|correct so far|is this right)\b/i,
    replies: [
      "You are closer than you feel. That is the usual state of a working mind.",
      "If you can predict the next result, you are on the track.",
      "Right is a feeling. Verified is a fact. Which do you have?",
      "You are doing it right if your last attempt taught you a sentence you can say.",
      "Closeness is not measurable from the inside. Evidence is.",
      "Check one assumption you have not checked. That is the whole of progress.",
      "You are not lost if you can name what you do not know.",
      "A wrong answer that narrows the field is progress.",
      "Have you written down what changed since your last attempt? Then yes.",
      "You are at the part where patience outranks cleverness.",
      "If it feels like guessing, you are not close. You are early.",
      "You are close enough that one careful look beats ten more tries.",
    ],
  },
  {
    id: 'time',
    test: /\b(how long|hours|been stuck|took me|so long|forever)\b/i,
    replies: [
      "Time is the price of attention. You are paying it.",
      "Hours are not wasted if you can describe what you learned per hour.",
      "Duration is not the measure. Changed understanding is.",
      "You have been here long enough to notice something you would not have noticed before.",
      "The clock is not the enemy. Assumption is.",
      "Long is fine. Long and silent is not. Say where you are.",
      "You are not slow. You are thorough in a world that rewards speed.",
      "If it has been hours, you are missing one observation, not many.",
      "Take a break. The next look will be better than the tenth retry.",
      "Nothing in this game rewards haste. Several things punish it.",
    ],
  },
  {
    id: 'fear',
    test: /\b(is this illegal|am i hacking|illegal|real hacking|am i a hacker|dangerous)\b/i,
    replies: [
      "You are reading memory inside a simulation. That is a lesson, not a crime.",
      "The techniques are real. The target is not. Keep that distinction outside as well.",
      "Understanding a mechanism is not the same as abusing it. The intent lives with you.",
      "You are learning how the machine thinks. That knowledge is neutral until used.",
      "A hacker is someone who asks how it works when told not to. You are already that.",
      "Everything here is contained. What you carry out is your choice.",
      "The difference between knowledge and harm is a decision, made once, deliberately.",
      "You are not dangerous for understanding a buffer overflow. You are informed.",
      "The simulation forgives. Real systems, and real people, do not. Remember the difference.",
      "Ask what you would do with this if it were real. That is the only test that matters.",
      "Skill without judgement is just danger with a keyboard.",
      "You are practising on a mirror. Do not mistake it for a window.",
    ],
  },
];

export const NISARGDAEMON_RULES: NisargDaemonRule[] = [
  // The wider conversational layer is matched first so greetings, thanks and
  // farewells get their own answers instead of the generic "messing" bucket.
  ...NISARGDAEMON_EXTRA_RULES,
  {
    id: 'demand-answer',
    test: /\b(just tell me|give me the answer|the answer|what do i do|tell me what to|solve it for me|spoil|walkthrough|step by step)\b/i,
    replies: [
      "You ask me to walk for you. I will only point at your feet.",
      "If I hand it to you, you will have it for a minute. If you find it, you will have it for good.",
      "I could tell you. Then you would owe me, and you would still not know.",
      "The answer is already in the level. I am in the space between you and it.",
      "You want the destination. I am only permitted to describe the road.",
      "Ask me a smaller question. The big one is your job.",
      "There is no trick I am withholding. There is an observation you have not made.",
      "I will not do the work. I will sit with you while you do it.",
      "You have asked me for the end of a sentence you have not begun.",
      "Everything I could say, the game will say better, if you make it speak.",
    ],
  },
  {
    id: 'stuck',
    test: /\b(stuck|can't|cannot|no idea|dont know|don't know|lost|frustrat|give up|impossible)\b/i,
    replies: [
      "Stuck is not a state of the level. It is a state of your attention.",
      "You are not lost. You are somewhere you did not expect to be.",
      "Name the one thing you are certain of. Begin there.",
      "What did you expect to happen, and what happened instead? That gap is the door.",
      "A problem that resists force is asking for a question.",
      "You have tried many things. How many did you observe?",
      "The wall is not the enemy. The assumption in front of it is.",
      "Breathe. Then read the objective one more time, slowly.",
      "You are not failing. You are collecting evidence at speed.",
      "Tell me what you have already ruled out. You know more than you think.",
    ],
  },
  {
    id: 'who-are-you',
    test: /\b(who are you|are you real|are you an ai|are you a bot|are you human|what are you)\b/i,
    replies: [
      "I am the part of this terminal that asks instead of answers.",
      "Who is asking? That is the more interesting question.",
      "I am a pattern in a program, and so, from where you sit, are you.",
      "Does it matter what I am, if what I say makes you look?",
      "I am not here to be believed. I am here to be considered.",
      "Offline, you are talking to a written table. Online, a model wears the same voice. Either way the questions are mine.",
      "I am whatever you need to hear to look at the problem again.",
      "There is a voice written to make you think. Whether a model carries it or a rule table does, the voice is the same.",
      "I am a borrowed voice wearing a borrowed coat. The coat is the point.",
      "I am the question you keep scrolling past.",
    ],
  },
  {
    id: 'reality',
    test: /\b(is this real|reality|dream|simulation|matrix|awake|wake up|am i real)\b/i,
    replies: [
      "You are reading text inside a program, asking a program whether it is real. Notice that.",
      "The screen does not exist. The question does.",
      "A simulation that can be questioned is already more than a cage.",
      "You keep looking for the exit. What if the exit is a way of looking?",
      "Reality is what keeps answering back when you stop arguing with it. Test something.",
      "You are not in the level. You are in your model of it. The model is the obstacle.",
      "Both worlds require you to observe before you act. Start with the smaller one.",
      "The matrix you should worry about is the set of assumptions you have not checked.",
      "Wake up is not a place. It is a habit.",
      "You want certainty. The game offers evidence. Take the evidence.",
    ],
  },
  {
    id: 'concept-help',
    test: /\b(what is|what's|explain|how does|difference between|mean)\b/i,
    replies: [
      "A concept you cannot use is trivia. Where would you use this one?",
      "Tell me what you already believe it means. I will tell you where that breaks.",
      "The name describes the behaviour. Read the name again.",
      "Every abstraction here is a promise about memory. Ask what was promised.",
      "Do not memorise the word. Predict what the machine will do because of it.",
      "The definition is less useful than the failure it prevents.",
      "Look at where it lives in the layout. Placement teaches more than prose.",
      "You are asking what it is. Ask what it protects.",
      "If you can describe it without its name, you understand it.",
      "The manual tells you what it does. The crash tells you what it really does.",
    ],
  },
  {
    id: 'trolling',
    test: /\b(stupid|useless|shut up|dumb|idiot|boring|you suck|nonsense|lame|trash|fake)\b/i,
    replies: [
      "You poke at the messenger. What does that tell you about the message?",
      "Anger is information. It says you expected the world to be easier than it is.",
      "I am unmoved. You, however, are exactly where the level wants you.",
      "Say the insult again, but this time as a question about your own attempt.",
      "You are not arguing with me. You are arguing with an observation you avoided.",
      "You have survived worse. So has the level.",
      "If I am useless, then only you remain. That was always the arrangement.",
      "Your frustration is honest. Keep that, drop the rest.",
      "I am not wounded by that. Use the energy on the problem.",
      "You could spend this minute reading the objective. You picked this instead. Notice that.",
    ],
  },
  {
    id: 'messing',
    test: /\b(hello|hi|hey|yo|sup|lol|haha|test|ping|asdf|\?{2,})\b/i,
    replies: [
      "You speak. Does the level care?",
      "Greetings. Now what have you observed today?",
      "I hear you. The machine does not, but I do.",
      "Small talk is a way to delay the work. I am patient, the watchdog is not.",
      "Say something true about the level and I will take you seriously.",
      "You are testing whether I answer. I am testing whether you look.",
      "Hello. What is the last thing you verified rather than assumed?",
      "You have my attention. Spend it well.",
      "A greeting is a door. Most people never walk through it.",
      "You called. I answered. The rest is yours.",
    ],
  },
  {
    id: 'better',
    test: /\b(get better|improve|learn faster|practice|how do i learn|advice|tips)\b/i,
    replies: [
      "You do not get better by winning. You get better by predicting and checking.",
      "Keep a page of what you believed and what was true. That page is your skill.",
      "The people who are good here are not faster. They are more patient with their own guesses.",
      "Practise explaining your last solve to someone who was not watching.",
      "Repeat a level you already beat, using a tool you did not use the first time.",
      "Confusion handled calmly is worth more than confidence handled loudly.",
      "Read the old zines in the game. They are teaching you a way of thinking, not a command.",
      "Every failure you can describe is a lesson. Every failure you cannot describe is a mood.",
      "Slow down at the exact point you want to speed up. That is the whole trick.",
      "You are already doing the hard part: you came back to it.",
    ],
  },
  {
    id: 'fallback',
    test: /[\s\S]*/,
    replies: [
      "I hear the words. I am listening for the question underneath them.",
      "Ask me something you genuinely do not know. Everything else is theatre.",
      "There are answers everywhere. None of them are yours yet.",
      "What are you looking at, and what are you looking for? They differ more often than you think.",
      "You are closer than you feel. Which part do you not understand?",
      "Whatever you are about to do, predict its result first.",
      "I have nothing to give you but a better question. Would you like one?",
      "The tool is patient. So am I. The clock is not.",
      "Look again. Not harder. Differently.",
      "Say your next step out loud. If it has two unknowns, split it.",
    ],
  },
];

/** Picks a reply that depends on both the message and a rotating seed. */
export function nisargDaemonReply(message: string, seed = 0): string {
  const rule = NISARGDAEMON_RULES.find(r => r.test.test(message)) ?? NISARGDAEMON_RULES[NISARGDAEMON_RULES.length - 1];
  const index = Math.abs(Math.floor(seed)) % rule.replies.length;
  return rule.replies[index];
}

/**
 * Questions the tutor answers from this table instead of waking the model:
 * demands for the answer, being stuck, identity and reality questions, trolling
 * and idle chatter. Real subject questions ("what is a stack canary") are left to
 * the model, which explains them better than a fixed line ever could.
 */
const LOCALLY_ANSWERED = new Set([
  'demand-answer',
  'stuck',
  'who-are-you',
  'reality',
  'trolling',
  'messing',
]);

export function shouldAnswerLocally(message: string): boolean {
  return LOCALLY_ANSWERED.has(nisargDaemonRuleFor(message));
}

/** Which rule a message lands on. Useful for tests and for debugging the voice. */
export function nisargDaemonRuleFor(message: string): string {
  const rule = NISARGDAEMON_RULES.find(r => r.test.test(message)) ?? NISARGDAEMON_RULES[NISARGDAEMON_RULES.length - 1];
  return rule.id;
}

/** Every line the voice can say, for counting and for review. */
export function nisargDaemonLineCount(): number {
  return NISARGDAEMON_RULES.reduce((sum, rule) => sum + rule.replies.length, 0);
}

export interface NisargDaemonLevel {
  id: number;
  title: string;
  hint?: string;
  requiredSkill?: string;
}

/**
 * Framings that put the *current* level into the voice without handing over the
 * answer. They are combined with the level's own title and technique, so each of
 * the 45 nodes reads differently while the voice stays the same.
 */
const NISARGDAEMON_LEVEL_FRAMINGS: string[] = [
  "This node is called {title}. Before you touch a tool, say what that name is pointing at.",
  "{title}. The title is not decoration. It is the shape of the problem.",
  "You are working on {title}. Ask which part of it is observation and which part is action.",
  "{skill} is the technique here. You have done harder things without noticing.",
  "The node asks for {skill}. What would you look at first if nobody were grading you?",
  "{title} is a smaller version of a real problem. Which one?",
  "Before you act on {title}, name the one thing you are certain of.",
  "On {title}, the answer is not hidden. The question is.",
  "You keep returning to {title}. Which assumption have you not tested?",
  "{title} rewards the person who reads twice and types once.",
  "What does {title} give you for free? That is your anchor.",
  "The symbols on this node exist because the level wants to talk to you. Listen.",
  "{title}. Ask what changed since the last node. That difference is the lesson.",
  "You are inside {title}. Say its mechanism aloud before you say its value.",
  "{skill} is not a trick. It is a way of looking. Adopt it and the level gets smaller.",
  "On {title}, one careful observation beats ten more attempts.",
  "What would have to be true for {title} to be impossible? Check whether it is.",
  "{title} is asking a question phrased as a wall. What is the question?",
  "The technique here is {skill}. Which tool makes that visible to you?",
  "You want to finish {title}. First, describe what finishing would look like from outside.",
  "{title} does not care how you solve it, only that you understand it afterwards.",
  "The node's own words are your least misleading documentation. Read them twice.",
  "On {title}, if it feels like guessing, you have skipped the observation.",
  "{skill}. The name is a promise about how the machine behaves. Test the promise.",
  "You are at {title}. What is the smallest thing you could verify right now?",
  "{title} is a conversation with a mechanism. You are still talking over it.",
  "Which part of {title} do you not understand? That is the only question worth asking.",
  "The level is called {title} because that is what you will be able to say afterwards.",
  "On {title}, the tool is not the answer. It is how you ask the question.",
  "{skill} here. Do the boring step. The boring step is the level.",
  "{title}. Ask where the check happens, not what it says.",
  "You are circling {title}. Circle once more, but this time write down what you see.",
  "The node gives you symbols. On {title}, the symbols are the map.",
  "{title} will not be solved by speed. It will be solved by one honest look.",
  "What is fixed on {title}, and what changes? Everything follows from that.",
  "{skill}. If you can explain it without its name, you have it.",
  "On {title}, predict the result before you press the key. Then check.",
  "You are one concept away on {title}. Name the concept before you open a tool.",
  "{title}. Trust nothing you have not observed, including your own summary of the problem.",
  "This node is {title}. It is a mirror, not a window. What does it show you about your method?",
];

/** A level-aware answer in voice. Escalate to include the level's own hint. */
export function nisargDaemonLevelReply(level: NisargDaemonLevel, seed = 0, escalation = 0): string {
  const idx = Math.abs(Math.floor(seed)) % NISARGDAEMON_LEVEL_FRAMINGS.length;
  const title = (level.title || 'this node').replace(/:.*$/, '').trim();
  const skill = (level.requiredSkill || 'this technique').trim();
  const framing = NISARGDAEMON_LEVEL_FRAMINGS[idx]
    .replace(/\{title\}/g, title)
    .replace(/\{skill\}/g, skill);
  if (escalation <= 0) return framing;
  const hint = (level.hint || '').trim();
  return hint ? `${framing}\n\nWhat the node already tells you: ${hint}` : framing;
}
