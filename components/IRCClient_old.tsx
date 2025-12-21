
import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';

interface IRCClientProps {
  gameState: GameState;
}

const _0x_eu = ['Overfien', 'Vulgar'];
const _0x_tt = ['zyk-', 'fogame', 'elfmaster', 'loophole', 'Antiheart'];
const _0x_lg = ['The_Mentor', 'Captain_Crunch', 'Condor', 'Dark_Dante', 'Phiber_Optik', 'Acid_Phreak', 'Erik_Bloodaxe', 'Susan_Thunder', 'Scorpion', 'Dak1ne'];
const _0x_rs = ['Solar_Designer', 'AlephOne', 'Dildog', 'mudge', 'Weld_Pond', 'Kingpin', 'hdmoore', 'Fyodor', 'rfp', 'lcamtuf', 'taviso', 'Halvar_Flake', 'the_grugq', 'j0hnnyhax', 'jduck'];
const _0x_sp = ['Jeremiah', 'RSnake', 'PortSwigger', 'Schneier', 'Moxie', 'MalwareTech', 'Costin'];
const _0x_pk = ['Joybubbles', 'RedBoxChiliPepper', 'Cheshire_Catalyst', 'powerdragon', 'hybrid-', 'chameleon'];
const _0x_sc = ['pr0phet', 'ne0h', 'MostHated', 'm0r0n', 'zip', 'scut', 'K2', 'route', 'gobbles', 'v0p3r', 'Oxblood_Ruffin', 'Omega', 'th3j35t3r', 'polymorf', 'croned'];
const _0x_cl = ['xbs', 'dataangel', 'sketchermode', 'phenomenon'];
const _0x_fm = ['SHILOH', 'blueberry'];
const _0x_pa = ['crash_override', 'acid_burn', 'plague', 'zero_cool', 'cereal_killer', 'joey', 'nikon', 'phantom_phreak'];
const _0x_df = ['admin', 'sysop', 'operator', 'blue_team', 'firewall_bot', 'ids_monitor', 'net_admin'];
const _0x_nu = ['guest', 'lurker', 'afk', 'brb', 'unknown', 'system', 'root', 'user', 'nobody', 'temp', 'JimJones', 'the_ut'];

const _0x_pc: Record<string, string[]> = {
  'elfmaster': ["DT_RPATH is deprecated, people. Use DT_RUNPATH.","The PLT stubs are just indirect jumps through the GOT.","If you don't understand the Segment Header vs Section Header distinction, you don't know ELF.","Static linking kills ASLR entropy.","Look at the e_ident[EI_CLASS]. That tells you if it's 32 or 64 bit.","Program Headers describe execution. Section Headers describe linking. Read the specs.","The ELF header is the soul of the binary. Damage the e_entry and the soul wanders."],
  'zyk-': ["Pascal's strong typing would have prevented this buffer overflow.","C is a loose cannon. Learn a real language structure.","Inline assembly in Pascal is an art form.","Delphi was the peak of IDE design.","Memory safety isn't a feature, it's a requirement."],
  'fogame': ["Check the MFT record timestamps. NTFS never lies.","Web shells leave traces in the access logs. Did you check /var/log/apache2?","Carve the unallocated space. The deleted file is still there.","XSS is just unvalidated input reflected back. Sanitize your headers.","Forensics is about finding what was supposed to be hidden."],
  'AlephOne': ["Smashing the stack is about controlling the instruction pointer.","I founded SecurityFocus to organize this chaos.","BugTraq changed the industry. Full disclosure forces vendors to act.","If the buffer isn't bounded, the return address is mine.","Frame pointers are optional in optimized code. Watch your offsets."],
  'jduck': ["Your shellcode is bloated. Optimize your NOPs.","Heap spraying is an art form, not a brute force method.","Just use a ROP gadget to pivot the stack.","That exploit won't work on 2000, only NT4.","Why write a fuzzer when you can just read the asm?","Check your offsets, you're jumping into garbage."],
  'polymorf': ["Cult of the Dead Cow changed everything.","Back Orifice wasn't malware, it was a remote administration tool.","Respect the cow. cDc 4 life.","Hacktivism started with us.","cDcd is watching you."],
  'xbs': ["Anyone heading to the spot in Seattle tonight?","2600 meeting is gonna be lit.","I need a new burner phone for the meetup.","CTF team needs one more reverse engineer.","The go-go dancers at the spot know more about SS7 than most phreaks."],
  'dataangel': ["Those go-go dancers at the Seattle spot are actually decent hackers.","Capture the Flag starts in 10 mikes.","I miss the old 2600 meetings where we actually hacked payphones.","Seattle scene is alive and well.","el8 is basically a country club now."]
};

const _0x_et = ["Level {L}: The pointer is not the data. You suffer because you confuse the two.","Level {L}: You search for stability in the Heap. But all allocations are temporary.","Level {L}: Every type cast is a delusion. The memory has no inherent type.","Level {L}: The segmentation fault is not a failure. It is the system’s way of awakening you to the illusion of access.","Level {L}: The value was always there. You only needed to dereference yourself.","Level {L}: You cannot patch the system until you patch your assumptions.","Level {L}: Control Flow is the illusion of direction. Hijack it to reveal the formless.","Level {L}: The return address is memory’s karma. Rewrite it, and your path changes.","Level {L}: The check is not your enemy. Pass through it by being less than zero.","Level {L}: You cling to the main thread. But the truth is in the race condition.","Level {L}: Obfuscation hides nothing from the still mind. XOR is only transformation.","Level {L}: The ASLR shakes the form, but cannot shake the emptiness of /proc/self/maps.","Level {L}: Entropy is noise only to the untrained ear. Hear the seed, and predict the chaos.","Level {L}: Time-based checks assume a self. Strip the self, and the check dissolves.","Level {L}: In the debugger, there is no past or future — only instruction pointer.","Level {L}: UID is illusion. Root is a mindset.","Level {L}: You seek elevation. But the kernel was never above you.","Level {L}: 'Access Denied' is not rejection. It is the system inviting you to explore a different path.","Level {L}: Authority is enforced by policy. Enlightenment is enforced by exploit.","Level {L}: The SUID bit does not grant power. It only reveals who believes they need it.","Level {L}: Memory does not belong to the process. The process appears in memory.","Level {L}: You look for the bug in the binary. The bug is the belief that the binary is separate from you.","Level {L}: The address exists, but no one owns it.","Level {L}: When the pointer is seen clearly, there is no pointer — only location.","Level {L}: Memory corruption happens only to the one who believes memory is stable.","Level {L}: The heap is not fragmented. Your understanding is.","Level {L}: Data moves, structures dissolve. What remains is awareness of state.","Level {L}: You are not inside the process. The process arises within you.","Level {L}: Execution has no duration. Only observation creates time.","Level {L}: The race condition is not between threads, but between thought and instruction.","Level {L}: Step through the debugger long enough and time will stop asking questions.","Level {L}: The clock is checked only for the one who believes in waiting.","Level {L}: When the instruction pointer rests, past and future vanish.","Level {L}: Delay is an assumption. Patch the assumption.","Level {L}: Privilege escalation fails when there is no one left to elevate.","Level {L}: Root is not obtained. Root is remembered.","Level {L}: The kernel does not guard itself. You guard the idea that it should.","Level {L}: Capability is a story told to the process.","Level {L}: UID, GID, SID — names given to emptiness.","Level {L}: When the ego drops, the sandbox dissolves.","Level {L}: Control flow is not redirected. It was never flowing.","Level {L}: The jump instruction obeys only belief in condition.","Level {L}: Cause and effect are debugging conveniences.","Level {L}: Rewrite the return address and see that nothing ever returned.","Level {L}: The branch is taken only by the one who believes in choice.","Level {L}: XOR does not hide truth. It only delays recognition.","Level {L}: Encryption protects nothing from what already knows.","Level {L}: The key is not missing. The seeker is.","Level {L}: Obfuscation works only on those who wish to remain confused.","Level {L}: Entropy is fear wearing mathematics.","Level {L}: Anti-debugging detects only the belief in being watched.","Level {L}: The debugger is not external. It is awareness itself.","Level {L}: Integrity checks fail when wholeness is seen.","Level {L}: You are not evading detection. Detection is dissolving.","Level {L}: The monitor sees processes, not truth.","Level {L}: The crash is grace. The system has stopped pretending.","Level {L}: Segmentation fault — the moment separation is enforced.","Level {L}: Undefined behavior is the closest the compiler comes to honesty.","Level {L}: When nothing is expected, the exploit appears.","Level {L}: There is no final level. Only the end of seeking."];

const _0x_rn = ({ n }: { n: string }) => {
  if (n.length < 3) return <span className="font-bold">{n}</span>;
  const _c = Math.floor(n.length / 2) - 1;
  const _p1 = n.slice(0, _c);
  const _p2 = n.slice(_c + 2);
  return (
    <span className="font-bold tracking-tight">
      {_p1}<span className="bg-black text-black mx-[0.5px] select-none rounded-[1px] opacity-100 shadow-[0_1px_2px_rgba(0,0,0,1)] text-[8px] align-middle inline-block w-[1.1em] h-[0.9em] overflow-hidden leading-none relative top-[1px] border-y border-zinc-900">XX</span>{_p2}
    </span>
  );
};

const IRCClient: React.FC<IRCClientProps> = ({ gameState }) => {
  const [_m, _sm] = useState<string[]>(["*** Connected to irc.underground.net", "*** Topic: The simulation is only as stable as your belief in it.", "*** Users: 128"]);
  const _er = useRef<HTMLDivElement>(null);
  const [_js, _sjs] = useState<'JimJones' | 'the_ut' | 'offline'>('JimJones');

  useEffect(() => {
    const _iv = setInterval(() => {
      if (Math.random() > 0.6) return;
      const _r = Math.random();
      let _u = "";
      let _tx = "";
      let _ie = false;
      let _is = false;

      if (_r < 0.01) {
        _is = true;
        if (_js === 'JimJones') { _u = ''; _tx = "*** JimJones is now known as the_ut"; _sjs('the_ut'); }
        else if (_js === 'the_ut') { _u = ''; _tx = "*** the_ut has quit IRC (Ping timeout: 120s)"; _sjs('offline'); }
        else { _u = ''; _tx = "*** JimJones has joined #underground"; _sjs('JimJones'); }
      }
      else if (_r < 0.06) {
        _u = _0x_eu[Math.floor(Math.random() * _0x_eu.length)];
        _ie = true;
        _tx = _0x_et[Math.floor(Math.random() * _0x_et.length)].replace("{L}", gameState.level.toString());
      }
      else if (_r < 0.11) {
        if (Math.random() > 0.5) {
          _u = [..._0x_pa, ..._0x_cl][Math.floor(Math.random() * ([..._0x_pa, ..._0x_cl].length))];
          _tx = `@${_0x_fm[Math.floor(Math.random() * _0x_fm.length)]} ${["are you a tcp packet? because you've got SYN.", "hey girl, can i be your default gateway?", "you must be windows 95 because you've got me unstable.", "nice shellcode.", "wanna see my hard drive?", "you turn my floppy disk into a hard drive."][Math.floor(Math.random()*6)]}`;
        } else {
          _u = _0x_fm[Math.floor(Math.random() * _0x_fm.length)];
          _tx = `@${_0x_pa[Math.floor(Math.random() * _0x_pa.length)]} ${["RST, ACK.", "connection reset by peer.", "/ignore", "access denied.", "my firewall is blocking you.", "go back to playing script kiddie."][Math.floor(Math.random()*6)]}`;
        }
      }
      else if (_r < 0.41) {
        _u = [..._0x_lg, ..._0x_rs, ..._0x_sp, ..._0x_tt, ..._0x_cl, ..._0x_sc][Math.floor(Math.random() * ([..._0x_lg, ..._0x_rs, ..._0x_sp, ..._0x_tt, ..._0x_cl, ..._0x_sc].length))];
        _tx = _0x_pc[_u] ? _0x_pc[_u][Math.floor(Math.random() * _0x_pc[_u].length)] : ["Vim > Emacs.", "el8 is just a rumor.", "OpenBSD is the only secure OS.", "Install Gentoo.", "Real hackers use ed.", "Did you see the new Phrack?", "Milw0rm archive is legendary.", "Rhino9 owns this sector.", "w00w00 is basically a startup incubator now.", "Full disclosure is the only way vendors listen.", "Security through obscurity is trash.", "Anyone have the warez for Quake 3?", "My uptime is 400 days.", "Segfault in line 40.", "Check the heap header.", "ROP chains are just programming with other people's code."][Math.floor(Math.random()*16)];
      }
      else {
        _u = [..._0x_sc, ..._0x_df, ..._0x_pa, ..._0x_nu, ..._0x_fm][Math.floor(Math.random() * ([..._0x_sc, ..._0x_df, ..._0x_pa, ..._0x_nu, ..._0x_fm].length))];
        _tx = _0x_df.includes(_u) ? ["The stack grows downwards on x86.", "XOR is reversible.", "ASLR randomizes base addresses.", "Heap spraying relies on precision.", "Don't forget to check the return value."][Math.floor(Math.random()*5)] : ["Dude, the pool at Defcon...", "I'm still hungover from the CTF afterparty.", "Quark's bar tab was insane.", "Wrapping people in cat5 needs to be a sport."][Math.floor(Math.random()*4)];
      }
      _sm(_p => [..._p.slice(-25), JSON.stringify({ t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), u: _u, m: _tx, e: _ie, s: _is })]);
    }, 3000);
    return () => clearInterval(_iv);
  }, [gameState.level, _js]);

  useEffect(() => { if (_er.current) _er.current.scrollIntoView({ behavior: 'smooth' }); }, [_m]);

  if (gameState.agentInterdictionActive || gameState.isGameOver || gameState.phreakingActive) return null;

  return (
    <div className="fixed bottom-12 left-4 w-96 h-56 bg-black border border-zinc-700 shadow-2xl z-40 font-mono text-[9px] flex flex-col opacity-90 hover:opacity-100 transition-opacity">
      <div className="bg-blue-900 text-white p-1 font-bold flex justify-between px-2 items-center">
        <span>BitchX - #underground</span>
        <span className="text-[8px]">[+nt] Modes: +s +p</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5 custom-scrollbar text-zinc-300">
        {_m.map((_rw, _i) => {
          if (!_rw.startsWith('{')) return <div key={_i} className="text-green-600 mb-1">{_rw}</div>;
          try {
            const { t, u, m, e, s } = JSON.parse(_rw);
            if (s) return <div key={_i} className="text-green-600 font-bold italic mb-1">{m}</div>;
            let _uc = "text-cyan-600";
            if (e) _uc = "text-yellow-500";
            else if (_0x_lg.includes(u)) _uc = "text-purple-400";
            else if (_0x_rs.includes(u)) _uc = "text-blue-400";
            else if (_0x_tt.includes(u)) _uc = "text-emerald-400";
            else if (_0x_pk.includes(u)) _uc = "text-orange-400";
            else if (_0x_pa.includes(u) || _0x_cl.includes(u)) _uc = "text-pink-500";
            else if (_0x_fm.includes(u)) _uc = "text-pink-300";
            else if (_0x_sc.includes(u)) _uc = "text-green-600";
            return (
              <div key={_i} className="break-words leading-tight mb-1 flex gap-1">
                <span className="text-zinc-500 shrink-0">[{t}]</span>
                <span className={`${_uc} shrink-0`}>&lt;<_0x_rn n={u} />&gt;</span>
                <span className={e ? "text-white font-bold" : "text-zinc-300"}>{m}</span>
              </div>
            );
          } catch { return null; }
        })}
        <div ref={_er} />
      </div>
      <div className="bg-black border-t border-zinc-700 p-1 flex gap-1">
        <span className="text-cyan-600 font-bold">[{gameState.baseAddress.substring(0, 4)}@matrix] #</span>
        <input type="text" className="bg-transparent border-none outline-none flex-1 text-white" disabled placeholder="..." />
      </div>
    </div>
  );
};

export default IRCClient;
