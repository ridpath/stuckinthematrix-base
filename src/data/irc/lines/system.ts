import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * System: logs, firewalls, IDS, sysadmin, uptime, authority.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const systemLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("Check the logs before you blame the daemon."),
  base("Uptime was a badge on the old boards and a liability in the server room."),
  base("A firewall rule you cannot explain is a rule you should not keep."),
  base("IDS alerts are questions, not verdicts."),
  base("The sysop giveth and the sysop taketh away."),
  base("Patch windows are a negotiation with the users."),
  base("The audit trail remembers what the shell forgets."),
  base("A log line without a timestamp is a rumor."),
  base("Backups are a promise the restore has to keep."),
  base("The system is only as stable as its least documented change."),

  // Baseline 11-20
  base("A firewall is a policy written in packet form."),
  base("Every daemon has an owner, even if nobody admits it."),
  base("The root account is a responsibility, not a reward."),
  base("Disk space is a security control nobody budgets for."),
  base("A process that will not die is a lesson in priorities."),
  base("The network is down until the monitor says otherwise."),
  base("Always know which terminal you are in."),
  base("A cron job is a promise; the LISA conference was where you admitted it broke."),
  base("A sysadmin's best day is the one where nobody calls."),
  base("Uptime was measured in days; trust was measured in restores after the raid."),

  // Baseline 21-30
  base("A core dump is a postcard from the crash."),
  base("The firewall logs and the CERT advisory told the same story from different sides."),
  base("IDS noise is a signal that your tuning is wrong."),
  base("A user who cannot log in is a support ticket and a clue."),
  base("After the raid, the system clock was the root of all forensic truth."),
  base("A hostname is a promise that DNS may not keep."),
  base("Patch management is a calendar with consequences."),
  base("Every service has a port, and every port has a story."),
  base("The console is the last place that tells the truth."),
  base("A broken symlink is a small lesson in trust."),

  // Baseline 31-40
  base("The CERT advisory warned about logs; retention policy decided what survived the raid."),
  base("Changing a firewall without a rollback is a dare."),
  base("A good alert tells you what to do."),
  base("After the raid, root's history file read like a confession or a comedy."),
  base("A packet capture is an argument with evidence."),
  base("Every reboot is a small admission of defeat."),
  base("The kernel ring buffer is the machine's morning paper."),
  base("A failed mount is usually a permissions problem or a prayer."),
  base("Capacity planning is the art of buying time."),
  base("The backup tape in the drawer is either hope or theater."),

  // Baseline 41-50
  base("A system with no monitoring is a rumor with a power cord."),
  base("The firewall's default policy is its real opinion."),
  base("A service account with a shell is a liability with a name."),
  base("The logs will tell you who was curious and when."),
  base("A good runbook is a map for the person who is not you."),
  base("The network is a shared resource and a shared risk."),
  base("Every host has a clock, and no two clocks agree."),
  base("A daemon restart is not a fix; it is a delay."),
  base("The audit log is only as good as its clock."),
  base("A CERT advisory about weak passwords was not a policy; it was a warning."),

  // Baseline 51-60
  base("The IDS is a smoke detector, not a sprinkler."),
  base("Allowing everything through the firewall is a policy of surrender."),
  base("Good uptime is the kind nobody notices."),
  base("A disk failure is a test of your documentation."),
  base("The console cable is the most honest network connection."),
  base("A host with no backups is a science experiment."),
  base("The system's trust boundary is wherever you stopped reading."),
  base("A log entry is a witness that never changes its story."),
  base("The root cause is usually three small causes in a trench coat."),
  base("A scheduled downtime is better than an unscheduled lesson."),

  // Baseline 61-70
  base("The firewall is only as good as its rule order."),
  base("A service that starts on boot is a promise with a delay."),
  base("The IDS log is a list of questions the network asked."),
  base("A user with sudo is a user with a story."),
  base("The system does not care about your intentions; it cares about your inputs."),
  base("An unpatched host named in a CERT advisory was a tourniquet waiting to fail."),
  base("A CERT advisory on the pager was the only monitoring that mattered at 3 a.m."),
  base("A package manager is a trust exercise with a checksum."),
  base("The network's health is a sum of small, boring checks."),
  base("A stale lock file is a ghost with a process ID."),

  // Baseline 71-80
  base("The system's memory is a shared resource and a shared secret."),
  base("A bad cron job is a time bomb with a schedule."),
  base("The logs are the only employees that never call in sick."),
  base("Removing a firewall rule in a hurry is a ticket waiting to happen."),
  base("The best patch was the one applied before the Bugtraq thread went public."),
  base("A server room is a library with better air conditioning."),
  base("The power strip is the single point of failure nobody documents."),
  base("A host that pings is not necessarily a host that works."),
  base("The system's first line of defense is a clear policy."),
  base("A user's mistake is a design problem in disguise."),

  // Baseline 81-90
  base("The firewall's log is a diary written by packets."),
  base("A service restart at 3 a.m. is a lesson in change control."),
  base("The kernel does not forgive a bad module."),
  base("An alert without an owner is a notification, not a control."),
  base("A filesystem check is a conversation with your past decisions."),
  base("The network map is always older than the network."),
  base("A system with no rollback plan is a system with no plan."),
  base("Incident response starts before the incident."),
  base("A root shell is a loaded question."),
  base("The logs remember the password you typed into the wrong prompt."),

  // Baseline 91-100
  base("Firewall policy is a budget: every allow costs attention."),
  base("The system's uptime is a function of its boring parts."),
  base("A monitored host is a host with a witness."),
  base("The sysadmin's job is to make the interesting things boring."),
  base("A failed patch is better than an unpatched failure."),
  base("The network is a chain of assumptions with cables."),
  base("A clean shutdown is an apology the machine accepts."),
  base("After the raid, the audit found the change because the change was logged."),
  base("A system is secure when the boring checks are still running."),
  base("The console prompt is the quietest place in the building."),

  // Progression 1-9
  prog("Early on, learn to read the log before you learn to write the rule.", 1, 9),
  prog("Have you found the timestamp that explains the last outage?", 1, 9),
  prog("At this stage, a clean reboot is not a diagnosis.", 1, 9),
  prog("Can you explain what the firewall is protecting and from whom?", 1, 9),
  prog("The first lesson is that the system tells you what it needs if you read it.", 1, 9),

  // Progression 10-19
  prog("You are far enough in to know that IDS alerts are questions.", 10, 19),
  prog("By now, the uptime number should feel like a responsibility.", 10, 19),
  prog("Have you checked the permissions before blaming the daemon?", 10, 19),
  prog("The middle of the early game is where logs become evidence.", 10, 19),
  prog("A good runbook is a gift to the next sysadmin.", 10, 19),

  // Progression 20-29
  prog("At this range, automation is a policy with a schedule.", 20, 29),
  prog("Have you tuned the alert so it only wakes you for something real?", 20, 29),
  prog("The middle levels reward the admin who documents the rollback.", 20, 29),
  prog("A firewall rule is a decision. Can you defend it?", 20, 29),
  prog("Have you measured the system's normal before chasing the abnormal?", 20, 29),

  // Progression 30-39
  prog("Late-game administration is mostly about what you refuse to change.", 30, 39),
  prog("At this depth, the audit trail is your best witness.", 30, 39),
  prog("Have you tested the backup restore without breaking production?", 30, 39),
  prog("The kernel's version of events is usually the most honest.", 30, 39),
  prog("A late-game sysadmin plans for the failure, not the uptime.", 30, 39),

  // Progression 40-45
  prog("At the top, authority is a service, not a privilege.", 40, 45),
  prog("You have enough experience now to make the boring choices correct.", 40, 45),
  prog("The endgame is surveillance and accountability. Whose logs are you keeping?", 40, 45),
  prog("What will you leave in the runbook for the person after you?", 40, 45),
  prog("When you finish, make sure the quiet checks are still running.", 40, 45),
];
