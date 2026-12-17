import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Party: cons, DEF CON/HOPE, travel, drinks, afterparties.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const partyLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("DEF CON badges get weirder every year."),
  base("HOPE in the Hotel Pennsylvania; the elevators were a social experiment."),
  base("The hallway track is the real conference."),
  base("Somebody is always running a lockpick table in the corner."),
  base("Vegas in August: bad decisions, good stories."),
  base("Afterparty etiquette: do not touch the laptop."),
  base("Con suite coffee is a controlled substance."),
  base("A good badge is a puzzle, a souvenir, and a liability."),
  base("Talks in the smoking area are often better than the scheduled ones."),
  base("HOPE's schedule always conflicts with sleep."),

  // Baseline 11-20
  base("The badge line at DEF CON is its own conference."),
  base("The hotel bar is where the CFP gets rewritten."),
  base("A week of walking and a year of follow-up."),
  base("The afterparty is where the hallway track gets honest."),
  base("Packing for DEF CON: one laptop, two adapters, no sleep."),
  base("Networking with better toys happens on the con floor."),
  base("HOPE crowds are older, louder, and just as curious."),
  base("A missed flight is how the best con stories begin."),
  base("A badge with a microcontroller was a warning about the next badge."),
  base("The quiet room at a con is a myth with chairs."),

  // Baseline 21-30
  base("Ambition and pizza define the CTF room."),
  base("The speaker's dinner is where the real questions get asked."),
  base("A temporary city with terrible coffee, that is a conference."),
  base("Rumor exchange runs on the con shuttle."),
  base("HOPE's lockpick village taught more people than the main track."),
  base("Every con has one room where the air conditioning gives up."),
  base("Afterparties improve with a whiteboard."),
  base("Vegas cab drivers know more about DEF CON than the attendees."),
  base("A con badge from 1999 is still in somebody's toolkit."),
  base("The hallway conversation is the paper that never gets published."),

  // Baseline 31-40
  base("Parties are loud; the conversations are louder."),
  base("Good shirts sell out by noon at the con store."),
  base("HOPE's elevator pitch is the pitch you give while stuck in an elevator."),
  base("A good con breakfast is coffee and a conversation about firmware."),
  base("The conference network is a test of character."),
  base("The goon squad keeps the line moving and the peace."),
  base("Con memories are better without photographic evidence."),
  base("A speaker's laptop failure is the audience's favorite talk."),
  base("HOPE's badge line is a history lesson in patience."),
  base("Afterparty circuits are a second conference with worse lighting."),

  // Baseline 41-50
  base("Vegas buffets are a strategy, not a meal."),
  base("Panels improve when the microphone breaks."),
  base("The vendor hall is a museum of questionable hardware."),
  base("Luggage carts become networking tools at a con."),
  base("The hotel lobby at 3 a.m. is the real keynote."),
  base("HOPE's crowds treat the con suite like a living room."),
  base("A good con talk leaves you with more questions than slides."),
  base("The badge lanyard is a status symbol for four days."),
  base("Music at the con is loud enough to hide a conversation."),
  base("The panel Q&A is where the con's character shows."),

  // Baseline 51-60
  base("Without a hallway track, a con is just a schedule."),
  base("HOPE's vibe is part family reunion, part argument."),
  base("Con food is whatever is still open at midnight."),
  base("A speaker's slides are never as good as the footnotes."),
  base("Ropes and patience make up the con line."),
  base("Diplomacy with snacks happens in the con suite."),
  base("A conference on a budget means sharing a room and a router."),
  base("HOPE's closing party is a goodbye and a promise."),
  base("A con that teaches you one thing has paid for itself."),
  base("The floor plan is a puzzle designed by a committee."),

  // Baseline 61-70
  base("A ticket is a license to talk to strangers."),
  base("The hotel key card is the con's most traded artifact."),
  base("HOPE's badge always has a surprise in the firmware."),
  base("The con's unofficial motto is: sleep later."),
  base("A good afterparty ends when the hotel staff asks nicely."),
  base("CTF team names get better every year."),
  base("The con hallway is where the next project starts."),
  base("HOPE's crowd can argue about radios for an hour and enjoy it."),
  base("Swag is best when it comes with a story."),
  base("Favors and coffee make up the temporary economy."),

  // Baseline 71-80
  base("Speaker lists map who is still curious."),
  base("The hotel elevator is the con's smallest panel room."),
  base("HOPE's schedule is a suggestion and a dare."),
  base("A badge is a souvenir that proves you were there."),
  base("Con advice: sit in the front and ask the dumb question."),
  base("Parties at the con are legendary and mostly about talking."),
  base("The con floor at closing time is a sea of tired smiles."),
  base("HOPE's volunteers are the reason the con works."),
  base("A good conference leaves you with a reading list and a headache."),
  base("Badge makers are artists with a deadline."),

  // Baseline 81-90
  base("The con bar tab is a measure of networking."),
  base("HOPE's talks are a mix of history, hardware, and attitude."),
  base("A con conversation starts with 'what are you working on?'"),
  base("Informal meetups are where the real introductions happen."),
  base("The community still exists; that is the promise of a con."),
  base("HOPE's closing talk is a group photo with words."),
  base("The hotel hallway smells like carpet and ambition."),
  base("Goons are serious about safety and casual about everything else."),
  base("A con with friends feels like a different con."),
  base("HOPE's crowd remembers the old cons and argues about the new ones."),

  // Baseline 91-100
  base("Con stories improve after everyone has gone home."),
  base("Village tables are a hands-on education."),
  base("The con coffee line is a networking opportunity."),
  base("HOPE's badge is a puzzle box in badge form."),
  base("The smallest party is usually the best one."),
  base("The hallway track is a masterclass in eavesdropping."),
  base("The con's quiet corner is occupied by someone reading a datasheet."),
  base("HOPE's annual argument about the con's direction is a tradition."),
  base("The con ends, but the mailing list never does."),
  base("People make the trip worth it, not the badge."),

  // Progression 1-9
  prog("Early on, the con is a maze. Follow the hallway track.", 1, 9),
  prog("Have you introduced yourself to anyone yet? That is the whole trick.", 1, 9),
  prog("The first con is about showing up and listening.", 1, 9),
  prog("At this stage, sleep is optional and curiosity is required.", 1, 9),
  prog("Can you find the quiet room? It is where the best ideas hide.", 1, 9),

  // Progression 10-19
  prog("You are far enough in to know that the afterparty is a networking event.", 10, 19),
  prog("By now, a con badge should have at least one new name on the back.", 10, 19),
  prog("Have you traded a technique with someone over coffee?", 10, 19),
  prog("The middle of the early game is where the hallway track pays off.", 10, 19),
  prog("A con without a conversation about packets is just a vacation.", 10, 19),

  // Progression 20-29
  prog("At this range, the con is a map of who knows what.", 20, 29),
  prog("Have you noticed that the best talks are often the smallest?", 20, 29),
  prog("The middle levels reward the attendee who takes notes.", 20, 29),
  prog("A party is a social engineering exercise with better lighting.", 20, 29),
  prog("Have you found the table where the old stories get told?", 20, 29),

  // Progression 30-39
  prog("Late-game conferencing is about the people you can call afterward.", 30, 39),
  prog("At this depth, the con is a trust network with a badge.", 30, 39),
  prog("Have you hosted a hallway conversation instead of attending one?", 30, 39),
  prog("The afterparty that turns into a project is the one to remember.", 30, 39),
  prog("A con's real value is the follow-up email.", 30, 39),

  // Progression 40-45
  prog("At the top, the con is a reunion for people who survived the early days.", 40, 45),
  prog("You have enough history to tell the old stories without exaggerating.", 40, 45),
  prog("The endgame is the community you help keep alive.", 40, 45),
  prog("What will you teach at the next con?", 40, 45),
  prog("When you finish, tip the hotel staff and thank the volunteers.", 40, 45),
];
