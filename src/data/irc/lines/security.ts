import type { IrcGroupLine } from '../groupLines';

const base = (text: string): IrcGroupLine => ({ text });
const prog = (text: string, minLevel: number, maxLevel: number): IrcGroupLine => ({ text, minLevel, maxLevel });

/**
 * Security: disclosure, vendors, audits, conferences, certificates, policy.
 * 100 baseline lines + 25 progression lines (five per level band).
 */
export const securityLines: IrcGroupLine[] = [
  // Baseline 1-10
  base("Full disclosure is a negotiation tactic, and Bugtraq is the deadline."),
  base("Vendors patch what they cannot ignore."),
  base("A certificate is a promise; a certificate authority is a promise broker."),
  base("Audit the configuration before you audit the code."),
  base("A policy nobody reads is a wish, not a control."),
  base("CERT's early advice was boring, which is why it worked."),
  base("Patching is a process, not an event."),
  base("Every audit began with an inventory someone forgot to update after the last CERT alert."),
  base("A threat model is a list of things you are not willing to lose."),
  base("If the vendor will not give you a timeline, give them one."),

  // Baseline 11-20
  base("Black Hat briefings turned vendor silence into a scheduled event."),
  base("A CERT advisory was a public apology with a version number."),
  base("Certificate expiry is a policy failure with a countdown."),
  base("The audit found the obvious bug because nobody had looked."),
  base("Defense in depth is what you do when you cannot prove the outer layer works."),
  base("Bugtraq made disclosure a public argument with a scoreboard."),
  base("A policy exception is a vulnerability with paperwork."),
  base("The vendor's threat model rarely includes their own customers."),
  base("Read the advisory twice: once for the bug, once for what it omits."),
  base("A pentest is a snapshot, not a guarantee."),

  // Baseline 21-30
  base("The certificate chain is only as strong as the weakest authority."),
  base("Security teams win the arguments that have budget attached."),
  base("SecurityFocus gave the scene a place to argue about bounties and breaches."),
  base("The audit report that says nothing is usually the one nobody funded."),
  base("Every vendor says their product is secure; ask for the test plan."),
  base("A Black Hat hallway conversation ended up in an advisory six months later."),
  base("The 30-day disclosure deadline was a social contract with a calendar."),
  base("Access control is a policy problem wearing a technical hat."),
  base("The best firewall rule is the one you can explain to an auditor."),
  base("Backups are a security control until the restore fails."),

  // Baseline 31-40
  base("The vendor's patch notes are a history of what they knew."),
  base("An audit without scope is a walk in the building."),
  base("The certificate authority model works until one authority stops being careful."),
  base("Security policy is what remains after the incident review."),
  base("Bugtraq regulars argued that the researcher who reports privately is not the enemy."),
  base("A vulnerability is a fact; a risk rating is an opinion."),
  base("The RSA Conference badge says attendee; the hallway says everything else."),
  base("Patch management is a scheduling problem with consequences."),
  base("Every CERT-era audit found the same three: patches, passwords, permissions."),
  base("The best vendor response includes what is not affected."),

  // Baseline 41-50
  base("A certificate revocation is a promise withdrawn in public."),
  base("The policy says least privilege; the deployment says otherwise."),
  base("Threat modeling before code saves more than testing after."),
  base("A security review is a review of assumptions, not just functions."),
  base("The advisory's severity score is not the same as your exposure."),
  base("Usenix papers and Bugtraq threads taught vendors what the community already knew."),
  base("A compliance checkbox is not a security control."),
  base("The audit trail is the only witness that never gets tired."),
  base("If the disclosure is coordinated, someone has to coordinate."),
  base("A vendor's security page was marketing until it linked to CERT advisories."),

  // Baseline 51-60
  base("A weak random number generator is a policy failure in disguise."),
  base("The certificate is valid; the question is whether it should be."),
  base("Every security program starts with someone reading the logs."),
  base("A threat model that ignores insiders is a partial model."),
  base("A Black Hat talk is worth it when you audit your config afterward."),
  base("A policy is only as strong as the exception process."),
  base("The vendor patched the reported path and missed the sibling."),
  base("Risk acceptance is a decision, not an accident."),
  base("A security audit is a conversation with evidence."),
  base("The certificate pinning debate is really a debate about trust."),

  // Baseline 61-70
  base("A disclosure without reproduction steps is a rumor."),
  base("The industry learns more from incidents than from standards."),
  base("Audits are expensive because assumptions are expensive to find."),
  base("The policy library grows faster than the policy compliance."),
  base("A vendor's silence is a timeline of its own."),
  base("The Black Hat circuit was a rumor mill with badges."),
  base("Every certificate authority has a story about the one that got away."),
  base("Security is a property of the whole system, including the parts nobody owns."),
  base("The audit found the bug in the documentation first."),
  base("A patch window is a negotiation between uptime and exposure."),

  // Baseline 71-80
  base("A good security metric is the one that changes behavior."),
  base("The threat model should include the person who wrote the threat model."),
  base("A disclosure policy is a promise about how bad news travels."),
  base("The vendor's fix is only as good as its regression tests."),
  base("SecurityFocus columns kept the old arguments alive for the next generation."),
  base("A certificate warning is a policy question in a dialog box."),
  base("The audit's most valuable finding is the missing inventory."),
  base("Security budgets follow incidents, not evidence."),
  base("Boring change management prevents more than any scanner."),
  base("A vendor's security questionnaire is a test of your patience."),

  // Baseline 81-90
  base("Every policy has an exception; the good ones know where."),
  base("The disclosure debate never ends because trust does not scale."),
  base("An intrusion detection system is a smoke alarm, not a fire department."),
  base("The certificate is a technical object with a social meaning."),
  base("Audits should end with owners, dates, and evidence."),
  base("The vendor's fix should be tested by someone who did not write it."),
  base("A security review without a threat model is a style check."),
  base("The Black Hat bar is where the real advisory got drafted."),
  base("Access reviews are boring until the auditor asks for the list."),
  base("The policy is not the control; the practice is the control."),

  // Baseline 91-100
  base("A responsible disclosure is still a disclosure."),
  base("A vendor relationship begins with a reproducible report."),
  base("Security is everyone's job until the budget meeting."),
  base("The audit found the risk in the process, not the product."),
  base("A certificate authority is only as trustworthy as its weakest validation."),
  base("The threat model should be updated when the product changes, not after."),
  base("Usenix and Black Hat panels are where the industry remembers its history."),
  base("A security policy is a map of what the organization is willing to admit."),
  base("The vendor's security contact should be easier to find than the sales number."),
  base("An audit should end with fewer assumptions than it started with."),

  // Progression 1-9
  prog("Early on, read the advisory before you read the exploit.", 1, 9),
  prog("Start with the policy: who is allowed to do what, and why?", 1, 9),
  prog("At the first levels, a certificate warning is a good place to ask questions.", 1, 9),
  prog("Have you checked the vendor's timeline against the disclosure?", 1, 9),
  prog("The basics are boring on purpose. Boring is what survives an audit.", 1, 9),

  // Progression 10-19
  prog("You are far enough in to know that a patch is a claim, not a proof.", 10, 19),
  prog("By now, an audit should feel like a conversation with evidence.", 10, 19),
  prog("Have you compared the advisory's scope to the product's actual surface?", 10, 19),
  prog("The middle of the early game is where policy meets packet captures.", 10, 19),
  prog("A threat model without an owner is a wish list.", 10, 19),

  // Progression 20-29
  prog("At this range, disclosure is a scheduling problem with ethical edges.", 20, 29),
  prog("Have you checked whether the vendor's fix covers the sibling path?", 20, 29),
  prog("The middle levels reward the reviewer who reads the diff.", 20, 29),
  prog("A certificate chain is a trust story. Which link is doing the work?", 20, 29),
  prog("Automation helps audits only after the scope is honest.", 20, 29),

  // Progression 30-39
  prog("Late-game security is mostly about proving what is not there.", 30, 39),
  prog("At this depth, the vendor's silence tells you as much as the advisory.", 30, 39),
  prog("A policy exception in the late game is a vulnerability with a signature.", 30, 39),
  prog("Have you measured the exposure instead of accepting the severity score?", 30, 39),
  prog("The conference hallway is where the endgame arguments get settled.", 30, 39),

  // Progression 40-45
  prog("At the top, disclosure is a trust exercise under a deadline.", 40, 45),
  prog("You have enough context to audit the auditor. Will you?", 40, 45),
  prog("The endgame asks who watches the watchers and who logs the logs.", 40, 45),
  prog("What is the smallest policy change that would have prevented this?", 40, 45),
  prog("When you finish, leave the evidence trail better than you found it.", 40, 45),
];
