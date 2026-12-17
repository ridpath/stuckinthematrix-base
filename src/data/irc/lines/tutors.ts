import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Tutors: teaching memory, pointers, debugging, and patience.
 * Every line is an answer-free question; the voice never dumps a level
 * answer or a step-by-step procedure.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const tutorsLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("What does the pointer actually point at?"),
  base("What does the debugger know that you do not?"),
  base("What does the stack look like when the crash lands?"),
  base("What does the allocator do with the block after you release it?"),
  base("What does the return address tell you about the caller?"),
  base("What is the difference between the address and the value at that address?"),
  base("What is the smallest input that still causes the problem?"),
  base("What is the difference between a crash and a hang?"),
  base("What is the difference between a leak and a dangling pointer?"),
  base("What is the canary protecting, and what is it not protecting?"),

  // Baseline 11-20
  base("What would you check first if you could only check one thing?"),
  base("What would happen if the buffer were one byte larger?"),
  base("What would make the bug impossible by design?"),
  base("What would you change if you could not change the code?"),
  base("What would you try if the obvious path were blocked?"),
  base("Which line changed behavior, and how do you know?"),
  base("Which register holds the value you are looking for?"),
  base("Which assumption would you bet the least on?"),
  base("Which check is missing, and why did nobody add it?"),
  base("Which thread is doing the unexpected thing?"),

  // Baseline 21-30
  base("Have you read the error message, or only the word 'error'?"),
  base("Have you looked at the memory map, not only the source?"),
  base("Have you compared the working build with the failing one?"),
  base("Have you run the test on the slowest machine you have?"),
  base("Have you kept a record of what you already ruled out?"),
  base("Can you explain the bug to someone who is not a computer?"),
  base("Can you point to the boundary the program thought it enforced?"),
  base("Can you describe the memory layout without looking anything up?"),
  base("Can you teach the last thing you learned to someone else?"),
  base("Can you defend the smallest reliable result you have?"),

  // Baseline 31-40
  base("Could you draw the stack frame from memory?"),
  base("Could you explain why the offset matters more than the payload?"),
  base("Could you reproduce the crash from a clean state?"),
  base("Could you measure the mitigation instead of trusting its name?"),
  base("Could you show where the program stops trusting the input?"),
  base("Would you bet on the logs or on the console at three in the morning?"),
  base("Would you trust a fix that has no regression test?"),
  base("Would you notice if the program read one byte past the end?"),
  base("Would you keep a workaround that hides the cause?"),
  base("Would you ship the exploit before you understand the primitive?"),

  // Baseline 41-50
  base("Did you read the first error and stop, or read all of them?"),
  base("Did you check the return value of the last call?"),
  base("Did you compare the byte order of the source and the data?"),
  base("Did you try an input that is longer than you think is legal?"),
  base("Did you ask the program for more information and less noise?"),
  base("Do you know which function owns the memory when it is freed?"),
  base("Do you check the alignment before you cast the structure?"),
  base("Do you expect the second run to agree with the first?"),
  base("Do you trust the trace, or only the source?"),
  base("Do you have a smaller input that still fails?"),

  // Baseline 51-60
  base("Why does the crash move when you change the input?"),
  base("Why does the compiler optimize away your assumption?"),
  base("Why does the allocator care about the request size?"),
  base("Why does the canary sit between the buffer and the return address?"),
  base("Why does the kernel treat userland as impolite?"),
  base("Why is the stack frame a contract?"),
  base("Why is the offset wrong when the struct looks right?"),
  base("Why is the bug invisible under the debugger?"),
  base("Why is the heap quiet until the third allocation?"),
  base("Why is the simplest input the hardest to explain?"),

  // Baseline 61-70
  base("Where is the buffer's end, and who decided it?"),
  base("Where is the value stored after the free?"),
  base("Where is the check that should have stopped this?"),
  base("Where is the log line that proves the order of events?"),
  base("Where is the boundary between your bytes and the allocator's?"),
  base("Where does the program go after the return?"),
  base("Where does the loader place the segment before main runs?"),
  base("Where does the trace disagree with the source?"),
  base("Where does the kernel keep the state you are looking for?"),
  base("Where does the panic start, and where does it end?"),

  // Baseline 71-80
  base("When does the race window actually open?"),
  base("When does the program read the clock, and why then?"),
  base("When does the heap metadata change hands?"),
  base("When does the signal arrive relative to the fault?"),
  base("When does the debugger stop being a witness?"),
  base("How does the program know the length of the input?"),
  base("How does the stack grow, and why in that direction?"),
  base("How does the loader resolve the symbol at startup?"),
  base("How does the kernel enforce the permission check?"),
  base("How does the exploit primitive survive the mitigation?"),

  // Baseline 81-90
  base("How would you prove the loop bound is one off?"),
  base("How would you separate the symptom from the cause?"),
  base("How would you make the bug fail faster?"),
  base("How would you test the behavior when input arrives in pieces?"),
  base("How would you explain the chain without hand-waving?"),
  base("Is the pointer's type the same as the data it addresses?"),
  base("Is the crash reproducible on a machine with a different heap?"),
  base("Is the canary value random, or just unfamiliar?"),
  base("Is the kernel version part of your threat model?"),
  base("Is the simplest explanation still consistent with the logs?"),

  // Baseline 91-100
  base("Is there a check between the read and the use?"),
  base("Is there a path where the input never reaches the parser?"),
  base("Is there a reason the allocator reused that exact block?"),
  base("Is there a log entry that contradicts the timeline?"),
  base("Is there a smaller proof than a full shell?"),
  base("Are you debugging the program or your theory about it?"),
  base("Are you sure the input is the same on both runs?"),
  base("Are you testing the boundary or only the middle?"),
  base("Are you reading the disassembly around the fault address?"),
  base("Are you ready to teach this bug to someone else?"),

  // Progression 1-9
  prog("Early in the game, how would you explain the pointer to yourself?", 1, 9),
  prog("At this stage, what did you expect to happen?", 1, 9),
  prog("Does the first error tell you more than the last one?", 1, 9),
  prog("Before the next level, can you describe the memory layout?", 1, 9),
  prog("What if the simplest input were the whole answer?", 1, 9),

  // Progression 10-19
  prog("Now that you know the bounds, did you check them anyway?", 10, 19),
  prog("By the middle of the early game, is debugging a habit yet?", 10, 19),
  prog("Can the heap and the stack be compared without confusion?", 10, 19),
  prog("Review the packet that told you the most; what did it leave out?", 10, 19),
  prog("With the pointer understood, how would you teach it to someone else?", 10, 19),

  // Progression 20-29
  prog("At this range, is anti-debugging a conversation or a wall?", 20, 29),
  prog("Since the mitigation is measured, what does the number tell you?", 20, 29),
  prog("What kept the last assumption alive after the test?", 20, 29),
  prog("Can the boring part be automated without hiding the interesting part?", 20, 29),
  prog("If the obvious path is blocked, what is the next question?", 20, 29),

  // Progression 30-39
  prog("Late in the game, are you still asking the simplest questions?", 30, 39),
  prog("After the kernel version, what else changes the picture?", 30, 39),
  prog("Does the canary protect you, or are you protecting it?", 30, 39),
  prog("Can the chain be explained without a single hand-wave?", 30, 39),
  prog("What result is small enough to defend?", 30, 39),

  // Progression 40-45
  prog("At the top, what are you still missing?", 40, 45),
  prog("Could the thing that took you longest be taught in one question?", 40, 45),
  prog("When the trail is your own, what does surveillance see?", 40, 45),
  prog("Without the notes, how would you solve it again?", 40, 45),
  prog("What will you leave behind for the next student?", 40, 45),
];
