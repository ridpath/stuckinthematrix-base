import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Ambient: generic period chatter for the crowd.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const ambientLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("Anyone seen my coffee mug?"),
  base("Is the file server up?"),
  base("brb, phone line."),
  base("Who has the ASCII of the week?"),
  base("Midnight and still compiling."),
  base("My modem is making that sound again."),
  base("Anyone got a spare floppy?"),
  base("The printer is jammed again."),
  base("Coffee is a food group."),
  base("Who changed the channel topic?"),

  // Baseline 11-20
  base("I think the router is warm."),
  base("Can someone check the tape backup?"),
  base("My cat is sitting on the keyboard."),
  base("What is the weather like where you are?"),
  base("I need more caffeine before I read that diff."),
  base("Anyone else hear that clicking?"),
  base("The phone line sounds like a fax."),
  base("I lost the plot somewhere around page two."),
  base("Who is on dial-up tonight?"),
  base("The terminal font is too small."),

  // Baseline 21-30
  base("Time to make tea."),
  base("Does anyone remember the sysop's name?"),
  base("The monitor is flickering again."),
  base("This keyboard is dying."),
  base("What time is it in your zone?"),
  base("Somebody is printing to the wrong queue."),
  base("The fan noise is getting louder."),
  base("I found a floppy with no label."),
  base("Anyone have a spare CRT?"),
  base("The UPS is beeping again."),

  // Baseline 31-40
  base("One page behind on everything."),
  base("Who keeps pinging the gateway?"),
  base("My chair is older than the network."),
  base("The room is too quiet without a modem."),
  base("I saved the file twice and still do not trust it."),
  base("Does anyone else smell smoke?"),
  base("The clock on the wall is wrong again."),
  base("Time to reboot and hope."),
  base("Who has the manual for this thing?"),
  base("My coffee went cold an hour ago."),

  // Baseline 41-50
  base("The tape drive is making a new noise."),
  base("The AC is broken again."),
  base("Anyone up for a food run?"),
  base("The channel is quiet tonight."),
  base("I miss the old board already."),
  base("Somebody's phone is ringing in the background."),
  base("I need a longer cable."),
  base("The screen is showing green again."),
  base("Who took the last blank disk?"),
  base("Still waiting for the download."),

  // Baseline 51-60
  base("The line dropped twice today."),
  base("Does anyone have the number for the ISP?"),
  base("This keyboard is sticky."),
  base("The office feels empty at this hour."),
  base("Who is compiling on the shared machine?"),
  base("Time to stretch my legs."),
  base("The fan in the server closet is loud."),
  base("Anyone know a good used monitor shop?"),
  base("My notes are in three different notebooks."),
  base("The clock in the corner has stopped."),

  // Baseline 61-70
  base("More coffee is required."),
  base("The wire is longer than the desk."),
  base("Someone left a disk in the drive."),
  base("The screen saver is mesmerizing."),
  base("The power went out for a second."),
  base("Who is using all the memory?"),
  base("The tape label is a lie."),
  base("I need a quieter keyboard."),
  base("Anyone else working through the night?"),
  base("The modem handshake is a lullaby."),

  // Baseline 71-80
  base("Time for glasses, I think."),
  base("The printer has opinions about paper."),
  base("Who has the spare power cable?"),
  base("The desk lamp is flickering."),
  base("Short break, back soon."),
  base("The channel never sleeps."),
  base("Someone is typing very loudly."),
  base("I forgot what I was going to say."),
  base("The computer is warm enough to heat the room."),
  base("Anyone want to trade a disk?"),

  // Baseline 81-90
  base("The modem is faster tonight."),
  base("The cat unplugged something."),
  base("Who is on the other line?"),
  base("The screen is full of text and I am happy."),
  base("Down to the last box of disks."),
  base("The coffee machine is out of order."),
  base("I am reading the manual for fun."),
  base("The network is quiet, which is suspicious."),
  base("Does anyone have a spare chair?"),
  base("The phone cord is tangled again."),

  // Baseline 91-100
  base("The fan is dying."),
  base("Who left the terminal logged in?"),
  base("The room is getting cold."),
  base("Checking the mail."),
  base("The disk drive sounds like a tiny train."),
  base("Anyone else hear the hum?"),
  base("I need a bigger desk."),
  base("The modem light is blinking again."),
  base("Looks like rain."),
  base("Good night, channel. Keep the line open."),

  // Progression 1-9
  prog("New face in the channel. Welcome to the deep end.", 1, 9),
  prog("You are early enough that the basics still feel like magic.", 1, 9),
  prog("First levels are mostly typing and patience.", 1, 9),
  prog("Anyone else remember their first night on the channel?", 1, 9),
  prog("The new crowd always asks the best questions.", 1, 9),

  // Progression 10-19
  prog("The player is moving up; the pointers are starting to make sense.", 10, 19),
  prog("Half the channel is debugging and the other half is pretending.", 10, 19),
  prog("By now the BBS stories should sound familiar.", 10, 19),
  prog("The middle of the early game is where the late nights start.", 10, 19),
  prog("Someone is actually reading the manual. Respect.", 10, 19),

  // Progression 20-29
  prog("Mid-game in the channel: everyone has an opinion about mitigations.", 20, 29),
  prog("The level grind is real, but so is the coffee.", 20, 29),
  prog("Anyone else notice the packets getting stranger?", 20, 29),
  prog("The channel gets quiet when the exploit gets close.", 20, 29),
  prog("Halfway is a feeling, not a number.", 20, 29),

  // Progression 30-39
  prog("Late game in the channel means fewer questions and longer posts.", 30, 39),
  prog("The old hands are watching the new ones carefully.", 30, 39),
  prog("Someone is talking about kernels again. Must be Tuesday.", 30, 39),
  prog("The logs are piling up and so are the stories.", 30, 39),
  prog("The channel remembers who helped and who only watched.", 30, 39),

  // Progression 40-45
  prog("Endgame in the channel. The regulars are still here.", 40, 45),
  prog("At the top, the only thing left is to teach the next person.", 40, 45),
  prog("The channel is quiet in the way that means everyone is reading.", 40, 45),
  prog("Someone will ask the question you were afraid to ask.", 40, 45),
  prog("Keep the line open; the next beginner is already dialing.", 40, 45),
];
