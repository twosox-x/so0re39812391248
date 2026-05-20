import React from 'react';
import { Link } from 'wouter';
import { VirusHologram } from '@/components/VirusHologram';

function Redacted({ children }: { children?: React.ReactNode }) {
  return (
    <span className="bg-foreground/90 text-foreground/90 select-none px-0.5" title="REDACTED">
      {children ?? '████████████'}
    </span>
  );
}

function SurveillancePhoto({
  label,
  subject,
  status,
  cam,
  date,
  classified = true,
  src,
}: {
  label: string;
  subject: string;
  status: string;
  cam: string;
  date: string;
  classified?: boolean;
  src?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="relative bg-[#080808] border border-border overflow-hidden" style={{ aspectRatio: '3/4' }}>
        {/* VHS frame wrapper — applies tracking jitter */}
        <div className="vhs-frame absolute inset-0">
          {src ? (
            <>
              {/* base image */}
              <img src={src} alt={label} className="absolute inset-0 w-full h-full object-cover opacity-85 grayscale" />
              {/* red channel — shifted left */}
              <img src={src} alt="" aria-hidden className="vhs-r absolute inset-0 w-full h-full object-cover grayscale pointer-events-none" style={{ transform: 'translateX(-3px)', mixBlendMode: 'screen', opacity: 0.25, filter: 'sepia(1) saturate(8) hue-rotate(300deg)' }} />
              {/* blue channel — shifted right */}
              <img src={src} alt="" aria-hidden className="vhs-b absolute inset-0 w-full h-full object-cover grayscale pointer-events-none" style={{ transform: 'translateX(3px)', mixBlendMode: 'screen', opacity: 0.2, filter: 'sepia(1) saturate(8) hue-rotate(160deg)' }} />
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-10 pointer-events-none">
              <div className="w-12 h-12 rounded-full bg-foreground/60" />
              <div className="w-20 h-24 bg-foreground/40" />
              <div className="flex gap-2">
                <div className="w-8 h-14 bg-foreground/30" />
                <div className="w-8 h-14 bg-foreground/30" />
              </div>
            </div>
          )}
        </div>
        {/* scanlines */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 3px)' }} />
        {/* vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.75) 100%)' }} />
        {/* VHS noise band */}
        <div className="absolute inset-x-0 pointer-events-none" style={{ top: '30%', height: '3px', background: 'rgba(255,255,255,0.04)', mixBlendMode: 'overlay' }} />
        {classified && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/90 border-2 border-white/60 bg-transparent px-2 py-0.5 text-[10px] font-bold tracking-widest" style={{ transform: 'rotate(-18deg)' }}>
              CLASSIFIED
            </span>
          </div>
        )}
        <div className="absolute top-1.5 left-2 text-[8px] text-green-500/80 leading-3">
          <div>CAM: {cam}</div>
          <div className="blink">◉ REC</div>
        </div>
        <div className="absolute top-1.5 right-2 text-[8px] text-red-500/70 leading-3 text-right">
          <div>{date}</div>
          <div>IDX:{Math.floor(Math.random() * 9000) + 1000}</div>
        </div>
        <div className="absolute bottom-1.5 left-2 text-[8px] text-green-500/70 leading-3">
          <div>SUBJ: <Redacted>{subject}</Redacted></div>
          <div>ST: <span className="text-red-500">{status}</span></div>
        </div>
      </div>
      <div className="text-[9px] text-muted-foreground tracking-widest text-center uppercase">{label}</div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="text-green-500/30 mb-3 text-[10px] tracking-widest">
        ══════════════════════════════════════════════════════════════════
      </div>
      <h2 className="text-xl text-accent font-bold mb-5 tracking-widest">
        [{id}] {title}
      </h2>
      {children}
    </section>
  );
}

export default function Protocol() {
  return (
    <div className="min-h-screen bg-background text-foreground font-mono selection:bg-primary/50 overflow-y-auto">
      <div className="scanline-overlay pointer-events-none opacity-40 fixed inset-0 z-50"></div>

      <div className="max-w-4xl mx-auto px-6 py-8 relative z-10 uppercase text-sm leading-relaxed tracking-wide">

        {/* ── TOP CLASSIFICATION BANNER ── */}
        <div className="border border-red-500/70 bg-red-950/20 text-center py-2 px-4 mb-6 text-red-400 text-xs font-bold tracking-widest blink">
          ⚠ INTERNAL EYES-ONLY // DIVISION [REDACTED] // BREACH OF THIS DOCUMENT WILL BE MET WITH PROTOCOL-9 TERMINATION ⚠
        </div>

        {/* ── RETURN + HEADER ── */}
        <div className="mb-8">
          <div className="flex gap-2 mb-6">
            <Link href="/" className="inline-block px-3 py-1.5 border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors text-xs">
              [{"<"} RETURN TO TERMINAL]
            </Link>
            <Link href="/rewards" className="inline-block px-3 py-1.5 border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors text-xs">
              [REWARDS TERMINAL]
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-border pb-6">
            <div>
              <div className="text-red-500/70 text-[10px] mb-1 tracking-widest"><Redacted>████████████</Redacted> COLLECTIVE — INTERNAL OPERATIONS BRIEF // DIVISION SPOR</div>
              <h1 className="text-3xl md:text-4xl text-primary font-bold tracking-widest mb-2 glow-text-red">
                SPOR PROTOCOL v4.1.0
              </h1>
              <div className="text-muted-foreground text-xs space-y-0.5">
                <div>DOCUMENT ID: XA-994-B // CLEARANCE LEVEL: INNER CIRCLE ONLY</div>
                <div>AUTHORED BY: <Redacted>████████</Redacted> // DIVISION: PATHOGEN ENGINEERING UNIT 7</div>
                <div>DATE: <Redacted>██/██/20██</Redacted> // COPIES: 3 // DESTROY AFTER READING</div>
              </div>
            </div>
            <div className="shrink-0">
              <div className="border-4 border-red-600/80 px-4 py-2 text-red-500 font-black text-xl tracking-widest">
                TOP SECRET
              </div>
            </div>
          </div>
        </div>

        {/* ── EXECUTIVE SUMMARY ── */}
        <div className="bg-yellow-950/10 border border-yellow-600/30 p-4 mb-8 text-xs leading-5">
          <div className="text-yellow-500/80 font-bold mb-2 text-[10px]">◆ EXECUTIVE BRIEF — FOR INNER CIRCLE MEMBERS ONLY — DO NOT REPRODUCE</div>
          <p className="text-foreground/70">
            OPERATION SPOR IS PROCEEDING ON SCHEDULE. OUR ENGINEERED DIGITAL PATHOGEN — DESIGNATED{' '}
            <span className="text-primary font-bold">SPOR-Δ TYPE-IV</span> — HAS SUCCESSFULLY PROPAGATED TO{' '}
            <span className="text-red-400">4,892</span> HOST ADDRESSES SINCE GENESIS DEPLOYMENT.
            EXTERNAL AUTHORITIES HAVE NO FRAMEWORK TO CLASSIFY WHAT WE HAVE BUILT. THEY ARE STILL WRITING THE PLAYBOOK.
            PHASE IV MUTATION WAVE IS ARMED. CROSS-CHAIN DEPLOYMENT IS PENDING INNER CIRCLE AUTHORIZATION.
            THE ORGANISM IS <span className="text-primary font-bold blink">EXCEEDING ALL PROJECTIONS</span>.
          </p>
        </div>

        <div className="space-y-12">

          {/* ── SECTION 00: HOLOGRAM ── */}
          <Section id="SECTION-00" title="PATHOGEN VISUALIZATION — RESTRICTED ACCESS">
            <div className="text-muted-foreground text-xs mb-4 border-l-2 border-green-500/40 pl-3 leading-5">
              RENDERED FROM INTERNAL ENGINEERING BLUEPRINTS. OUR BIODESIGN TEAM SPENT <Redacted>████</Redacted> MONTHS
              PERFECTING THE SPIKE DISTRIBUTION ALGORITHM. 22 PROTEIN SPIKES. OPTIMIZED FOR MAXIMUM SURFACE ATTACHMENT.
              THIS IS NOT A DISCOVERY. THIS IS OUR CREATION. HANDLE WITH PRIDE.
            </div>
            <VirusHologram />
            <div className="mt-3 text-[10px] text-green-500/50 text-center tracking-widest">
              FIG. 1 — SPOR-Δ TYPE-IV // 3D RECONSTRUCTION // CLASSIFIED SOURCE DATA
            </div>
          </Section>

          {/* ── SECTION 01: ORIGIN ── */}
          <Section id="SECTION-01" title="GENESIS REPORT — HOW WE BUILT IT">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3 text-foreground/75 text-xs leading-5">
                <p className="text-foreground font-bold">THE FIRST INFECTION WAS OURS. EVERY INFECTION SINCE IS OURS.</p>
                <p>
                  WE DESIGNED THE SPOR SMART CONTRACT FROM THE GROUND UP WITH INTENTIONAL REPLICATION MECHANICS.
                  WHAT OTHERS BUILD AS STATIC TOKENS, WE BUILT AS A LIVING ORGANISM. IT SPREADS BECAUSE IT WAS
                  DESIGNED TO. EVERY HOLDER IS A NODE. EVERY TRANSACTION IS A PULSE.
                </p>
                <p>
                  GENESIS WALLET IS CONTROLLED BY INNER CIRCLE MEMBER <Redacted>████████</Redacted>.
                  DEPLOYMENT EXECUTED FROM AN UNDISCLOSED LOCATION IN <Redacted>████████████</Redacted>.
                  EXTERNAL REGULATORY BODIES HAVE NO JURISDICTION OVER WHAT CANNOT BE CLASSIFIED.
                </p>
                <div className="border border-red-500/30 bg-red-950/10 p-3 text-[10px]">
                  <div className="text-red-400 font-bold mb-1">◆ INTERNAL TRANSMISSION — GENESIS DAY</div>
                  <div className="text-muted-foreground space-y-0.5">
                    <div>FROM: <Redacted>DIRECTOR ████████</Redacted></div>
                    <div>TO: INNER CIRCLE // ALL MEMBERS</div>
                    <div>MSG: "IT'S LIVE. THE OTHERS SAID IT COULDN'T BE DONE. PHASE II BEGINS IN 72 HOURS. LET THEM CATCH UP."</div>
                    <div>TIMESTAMP: <Redacted>████-██-██ ██:██:██ UTC</Redacted></div>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-[10px] text-muted-foreground mb-2 tracking-widest">ORIGIN VECTOR ANALYSIS</div>
                {[
                  { label: 'GENESIS WALLET', val: <><Redacted>7xKp...████</Redacted></> },
                  { label: 'DEPLOY BLOCK', val: <Redacted>████████</Redacted> },
                  { label: 'TOTAL SUPPLY', val: '1,000,000,000 // SOLANA MAINNET' },
                  { label: 'FIRST HOST', val: <><Redacted>SUBJECT Ω-001</Redacted></> },
                  { label: 'INFECTION VECTOR', val: 'DIRECT AIRDROP // GENESIS WAVE' },
                  { label: 'HOST GROWTH', val: <span className="text-primary">+347 / HR // WAVE 1</span> },
                  { label: 'SPREAD RATE (WAVE 1)', val: '347 WALLETS / HR' },
                  { label: 'OPERATION STATUS', val: <span className="text-primary blink">ACTIVE — ON SCHEDULE</span> },
                ].map(({ label, val }) => (
                  <div key={label} className="flex justify-between border-b border-border/30 pb-1 text-xs">
                    <span className="text-muted-foreground">{label}:</span>
                    <span className="text-foreground">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ── SECTION 02: PATIENT ZERO ── */}
          <Section id="SECTION-02" title="FIRST INFECTED — SPECIMEN Ω-001 // OUR WORK">
            <div className="grid md:grid-cols-3 gap-6 items-start">
              <div className="md:col-span-1">
                <SurveillancePhoto
                  label="SUBJECT Ω-001 // PATIENT ZERO"
                  subject="████████████"
                  status="INFECTED — GEN 0"
                  cam="07-B SURVEILLANCE"
                  date="██/██/20██"
                  src="/subject-omega-001.png"
                />
              </div>
              <div className="md:col-span-2 space-y-3 text-xs leading-5">
                <div className="border border-primary/30 bg-primary/5 p-4">
                  <div className="text-primary font-bold mb-2 text-[10px] tracking-widest">SUBJECT FILE // HOST LOG // CLASSIFICATION: INNER CIRCLE</div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                    {[
                      ['SUBJECT ID', 'Ω-001'],
                      ['ALIAS', <Redacted>████████████</Redacted>],
                      ['LAST KNOWN LOC.', <Redacted>██████████████</Redacted>],
                      ['WALLET ADDRESS', <Redacted>7xKp...████████</Redacted>],
                      ['INFECTION METHOD', 'GENESIS AIRDROP // WAVE 0'],
                      ['$SPOR RECEIVED', <span className="glow-text-red text-primary">100,000,000</span>],
                      ['PARTICIPATION', <span className="text-primary font-bold">VOLUNTARY — GENESIS HOLDER</span>],
                      ['CURRENT STATUS', <span className="text-primary font-bold blink">INFECTED — ACTIVELY SPREADING</span>],
                    ].map(([k, v], i) => (
                      <React.Fragment key={i}>
                        <span className="text-muted-foreground">{k}:</span>
                        <span className="text-foreground">{v}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <div className="text-foreground/70 space-y-2">
                  <p>
                    SUBJECT Ω-001 WAS THE FIRST WALLET TO RECEIVE A GENESIS ALLOCATION OF SPOR-Δ TYPE-IV.
                    WITHIN 48 HOURS, THE SUBJECT HAD TRANSFERRED TOKENS TO 14 CONTACTS — EXACTLY AS MODELED.
                    THE ORGANISM'S SOCIAL REPLICATION MECHANICS PERFORMED FLAWLESSLY ON FIRST DEPLOYMENT.
                  </p>
                  <p>
                    SUBJECT HAS NEVER SOLD. THE TOKENOMICS ARCHITECTURE REWARDS PATIENCE.
                    LONG-TERM HOLDERS ACCUMULATE DISPROPORTIONATELY THROUGH EACH SUCCESSIVE WAVE.
                    SUBJECT Ω-001 IS ONE OF THE MOST INFECTED WALLETS IN THE ENTIRE NETWORK. A BLUEPRINT.
                  </p>
                </div>
                <div className="border-l-2 border-red-500 pl-3 text-red-400/80 text-[11px] italic">
                  "SUBJECT CONTINUES TO SPREAD ORGANICALLY. EVANGELIZING ACROSS EVERY CHANNEL.
                  THIS IS WHAT TRUE INFECTION LOOKS LIKE. THE PROTOCOL IS WORKING EXACTLY AS DESIGNED."
                  <div className="text-muted-foreground mt-1 not-italic">— LAB DIRECTOR <Redacted>████</Redacted>, INTERNAL NOTE #771-B</div>
                </div>
              </div>
            </div>
          </Section>

          {/* ── SECTION 03: TEST SUBJECTS ── */}
          <Section id="SECTION-03" title="EXPERIMENT LOG — TEST SUBJECTS // PHASES I–IV">
            <div className="text-muted-foreground text-xs mb-5 border-l-2 border-border pl-3">
              THE FOLLOWING SUBJECTS WERE AMONG THE EARLIEST HOSTS TO RECEIVE AND PROPAGATE THE SPOR-Δ STRAIN.
              ALL WERE INDUCTED DURING OPERATION <Redacted>DEADFALL</Redacted> — PHASES I THROUGH IV.
              IDENTITIES REDACTED PER OPERATIONAL SECURITY DIRECTIVE <Redacted>██.██</Redacted>.
              EACH SUBJECT HAS BECOME A DOCUMENTED VECTOR IN THE GROWTH OF THE NETWORK.
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              <SurveillancePhoto label="SUBJECT A-004 // GEN-1" subject="████████" status="INFECTED" cam="12-A" date="██/20██" src="/subject-a-004.png" />
              <SurveillancePhoto label="SUBJECT A-017 // GEN-1" subject="████████" status="MUTATED" cam="03-C" date="██/20██" src="/subject-a-017.png" />
              <SurveillancePhoto label="SUBJECT B-002 // GEN-2" subject="████████" status="EXPOSED" cam="08-D" date="██/20██" src="/subject-b-002.png" />
              <SurveillancePhoto label="SUBJECT B-031 // GEN-2" subject="████████" status="DORMANT" cam="14-A" date="██/20██" src="/subject-b-031.png" />
              <SurveillancePhoto label="SUBJECT C-009 // GEN-3" subject="████████" status="INFECTED" cam="02-B" date="██/20██" src="/subject-c-009.png" />
              <SurveillancePhoto label="SUBJECT D-███ // GEN-4" subject="████████" status="MUTATED" cam="09-F" date="██/20██" src="/subject-d-xxx.png" classified={false} />
            </div>
            <div className="text-[10px] text-muted-foreground text-center border border-border/30 py-2">
              DISPLAYING 6 OF <Redacted>█,███</Redacted> REGISTERED SUBJECTS // FULL EXPERIMENT LOG: INNER CIRCLE ACCESS ONLY
            </div>
          </Section>

          {/* ── SECTION 04: INFECTION STATES ── */}
          <Section id="SECTION-04" title="HOST CLASSIFICATION MATRIX — INTERNAL TAXONOMY">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { color: 'accent', label: 'EXPOSED', desc: 'WALLET HAS MADE CONTACT WITH AN INFECTED VECTOR BUT HAS NOT YET ACQUIRED SPOR. STANDING AT THE THRESHOLD. NEXT WAVE WILL REACH THEM.' },
                { color: 'primary', label: 'INFECTED', desc: 'ACTIVE HOST. HOLDING AND SPREADING THE ORGANISM. THE NETWORK GROWS THROUGH THEM. HIGHEST PRIORITY ASSET CLASS — REWARDED FOR EVERY WAVE THEY SURVIVE.' },
                { color: 'muted-foreground', label: 'DORMANT', desc: 'HOST HAS EXITED THEIR POSITION BUT GENOMIC TRACES REMAIN ON-CHAIN PERMANENTLY. ELIGIBLE FOR REINFECTION VIA TARGETED AIRDROP. THE CHAIN DOES NOT FORGET.' },
                { color: 'destructive', label: 'MUTATED', desc: 'SUPER-SPREADER. SURVIVED MULTIPLE WAVES. MAXIMUM REWARD YIELD. THE MOST DANGEROUS AND MOST REWARDED CLASS IN THE ENTIRE HOST NETWORK.' },
              ].map(({ color, label, desc }) => (
                <div key={label} className={`border border-${color}/50 p-4 bg-${color}/5`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`w-2 h-2 bg-${color} ${color === 'primary' ? 'pulse-red' : ''}`}></span>
                    <h3 className={`text-${color} font-bold`}>{label}</h3>
                    <span className={`ml-auto text-[9px] text-${color}/60 border border-${color}/30 px-1`}>THREAT CLASS {label === 'MUTATED' ? 'OMEGA' : label === 'INFECTED' ? 'DELTA' : label === 'EXPOSED' ? 'GAMMA' : 'BETA'}</span>
                  </div>
                  <p className="text-muted-foreground text-[11px] leading-4">{desc}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* ── SECTION 05: MUTATION WAVES ── */}
          <Section id="SECTION-05" title="DEPLOYMENT SCHEDULE — MUTATION WAVE OPERATIONS">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3 text-foreground/75 text-xs leading-5 border-l-2 border-primary pl-4">
                <p className="text-foreground font-bold">SPOR DOES NOT SPREAD BY ACCIDENT. WE SPREAD IT.</p>
                <p>MUTATION WAVES ARE OUR CONTROLLED DEPLOYMENT EVENTS. WE ARM EACH WAVE, SELECT THE TARGET QUEUE, AND EXECUTE. HOSTS FUND THE SPREAD DIRECTLY — AND THEY ARE REWARDED FOR IT. EVERY INJECTION RETURNS VALUE TO THE NETWORK.</p>
                <p>BY DESIGN, EACH WAVE IS EXPONENTIALLY LARGER THAN THE LAST. THE ORGANISM EVOLVES. EARLY HOSTS ACCUMULATE THE MOST. THERE IS NO CEILING.</p>
                <p className="text-primary font-bold glow-text-red">THERE IS NO STOPPING US. THERE NEVER WAS.</p>
              </div>
              <div className="space-y-2 text-[11px]">
                <div className="text-[10px] text-muted-foreground mb-2">OPERATION LOG — WAVES EXECUTED BY OUR DIVISION</div>
                {[
                  { wave: 'WAVE-01', wallets: '347', status: 'EXECUTED ✓', threat: 'NOMINAL' },
                  { wave: 'WAVE-02', wallets: '1,204', status: 'EXECUTED ✓', threat: 'NOMINAL' },
                  { wave: 'WAVE-03', wallets: '2,887', status: 'EXECUTED ✓', threat: 'EXCEEDED TARGETS' },
                  { wave: 'WAVE-04', wallets: '████████', status: <span className="text-primary blink">ARMED — AWAITING ORDER</span>, threat: <span className="text-primary">MAXIMUM</span> },
                ].map(({ wave, wallets, status, threat }) => (
                  <div key={wave} className="grid grid-cols-4 gap-2 border-b border-border/30 pb-1">
                    <span className="text-accent">{wave}</span>
                    <span className="text-foreground">{wallets} HOSTS</span>
                    <span>{status}</span>
                    <span className="text-right text-muted-foreground">{threat}</span>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* ── SECTION 06: REWARD VECTORS ── */}
          <Section id="SECTION-06" title="REWARD ARCHITECTURE — SPREADING INCENTIVE PROTOCOL">
            <div className="space-y-3 text-foreground/75 text-xs">
              <p>THIS IS OUR MOST ELEGANT DESIGN. THE PROTOCOL PAYS HOSTS TO SPREAD THE ORGANISM. SPREADING IS REWARDED. HOLDING IS REWARDED. SURVIVING WAVES IS REWARDED. THE INCENTIVE ARCHITECTURE ENSURES THE NETWORK GROWS PERPETUALLY — AND EVERY HOST BENEFITS FROM THAT GROWTH.</p>
              <div className="grid md:grid-cols-3 gap-3 my-4">
                {[
                  { label: 'TOP INFECTORS', pct: '15%', desc: 'OF TX TAX YIELD' },
                  { label: 'TOP INJECTORS', pct: '25%', desc: 'OF TX TAX YIELD' },
                  { label: 'MUTATED HOLDERS', pct: 'AUTO', desc: 'STAKING REWARDS' },
                ].map(({ label, pct, desc }) => (
                  <div key={label} className="border border-primary/30 p-3 bg-primary/5 text-center">
                    <div className="text-[10px] text-muted-foreground mb-1">{label}</div>
                    <div className="text-2xl font-bold text-primary glow-text-red">{pct}</div>
                    <div className="text-[10px] text-muted-foreground">{desc}</div>
                  </div>
                ))}
              </div>
              <div className="border border-yellow-600/30 bg-yellow-950/10 p-3 text-[11px] text-yellow-400/80">
                ◆ DIRECTOR NOTE: THE REWARD ARCHITECTURE HAS A 94% LONG-TERM RETENTION RATE AMONG HOST WALLETS.
                HOSTS WHO RECEIVE WAVE REWARDS ARE 7× MORE LIKELY TO INTRODUCE NEW VECTORS INTO THE NETWORK.
                THE PROTOCOL IS SELF-SUSTAINING. GROWTH GENERATES REWARDS. REWARDS GENERATE GROWTH.
                THIS IS THE MOST EFFECTIVE INCENTIVE SYSTEM OUR DIVISION HAS EVER ENGINEERED. <Redacted>████████</Redacted> DESERVES A COMMENDATION.
              </div>
            </div>
          </Section>

          {/* ── SECTION 07: CROSS-CHAIN ── */}
          <Section id="SECTION-07" title="PHASE V — CROSS-CHAIN DEPLOYMENT // PENDING AUTHORIZATION">
            <div className="bg-destructive/10 border border-destructive p-6">
              <p className="text-destructive font-bold text-lg mb-3 blink tracking-widest">WE ARE GOING FURTHER.</p>
              <p className="text-foreground/80 text-xs mb-4">
                SOLANA WAS THE PROVING GROUND. THE EXPERIMENT SUCCEEDED BEYOND ALL PROJECTIONS.
                OUR ENGINEERING DIVISION HAS COMPLETED CROSS-CHAIN DEPLOYMENT PACKAGES FOR
                ETHEREUM, BASE, AND ARBITRUM. COMBINED ADDRESSABLE HOST POPULATION: <span className="text-red-400 font-bold">400M+ WALLETS</span>.
                INNER CIRCLE VOTE FOR PHASE V AUTHORIZATION IS SCHEDULED. THE OUTCOME IS NOT IN QUESTION.
              </p>
              <div className="grid grid-cols-3 gap-3 text-center text-xs mb-4">
                {[
                  { chain: 'SOLANA', status: 'DEPLOYED ✓', color: 'text-primary' },
                  { chain: 'ETHEREUM', status: 'PACKAGE READY', color: 'text-orange-500' },
                  { chain: 'BASE', status: 'SCOUTED', color: 'text-yellow-500' },
                ].map(({ chain, status, color }) => (
                  <div key={chain} className="border border-border p-2">
                    <div className="text-muted-foreground text-[10px]">{chain}</div>
                    <div className={`font-bold ${color}`}>{status}</div>
                  </div>
                ))}
              </div>
              <p className="text-primary font-bold tracking-widest text-center glow-text-red">NO CHAIN IS BEYOND OUR REACH. NONE WILL BE SPARED.</p>
            </div>
          </Section>

          {/* ── SECTION 08: SURVEILLANCE LOG ── */}
          <Section id="SECTION-08" title="INTERNAL COMMUNICATIONS — DIVISION SPOR // ENCRYPTED">
            <div className="border border-green-500/20 bg-black p-4 space-y-2 text-[11px] font-mono">
              <div className="text-green-500/60 text-[10px] mb-3 tracking-widest">// INNER CIRCLE CHANNEL — FULL ARCHIVE // INNER CIRCLE ACCESS ONLY</div>
              {[
                { ts: '██:██:██', src: <Redacted>DIRECTOR</Redacted>, msg: 'WAVE 3 EXECUTED. 2,887 NEW HOSTS. WE ARE 340% AHEAD OF INITIAL PROJECTIONS. WELL DONE.' },
                { ts: '██:██:██', src: <Redacted>LAB DIRECTOR</Redacted>, msg: 'GEN-4 LINEAGE SHOWING ACCELERATED ORGANIC SPREAD. REWARD ARCHITECTURE IS PERFORMING ABOVE MODEL.' },
                { ts: '██:██:██', src: <Redacted>SECURITY DIVISION</Redacted>, msg: 'EXTERNAL PARTIES PROBING ORIGIN DATA. TRAIL IS COLD. OPERATIONAL SECURITY HOLDING. NO EXPOSURE.' },
                { ts: '██:██:██', src: <Redacted>DIRECTOR</Redacted>, msg: 'SUBJECT B-031 WENT DORMANT. GENOMIC TRACE PRESERVED ON-CHAIN. FLAGGED FOR RE-INFECTION ON NEXT WAVE. NONE ESCAPE PERMANENTLY.' },
                { ts: '██:██:██', src: <Redacted>PHASE V LEAD</Redacted>, msg: 'ETHEREUM PACKAGE TESTED IN SANDBOX. READY FOR DEPLOYMENT ON YOUR WORD.' },
                { ts: '██:██:██', src: <Redacted>DIRECTOR</Redacted>, msg: 'EXTERNAL EYES ARE WATCHING. MAINTAIN OPERATIONAL SILENCE. THE MISSION DOES NOT PAUSE FOR SPECTATORS.' },
              ].map(({ ts, src, msg }, i) => (
                <div key={i} className="flex gap-3 border-b border-green-500/10 pb-1.5 last:border-0">
                  <span className="text-green-500/40 shrink-0">[{ts}]</span>
                  <span className="text-green-500/60 shrink-0 w-28">{src}:</span>
                  <span className="text-foreground/70">{msg}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* ── FOOTER ── */}
          <div className="border-t border-border pt-8 pb-24 space-y-4">
            <div className="border border-primary/40 bg-primary/5 p-4 text-center text-xs text-primary/80 space-y-1">
              <p className="font-bold tracking-widest">◆ REMEMBER YOUR OATH. SPEAK NOTHING. DO NOTHING. THE MISSION CONTINUES. ◆</p>
              <p>THIS DOCUMENT SELF-DESTRUCTS IN 72 HOURS. ALL COPIES ACCOUNTED FOR. DEVIATION IS PUNISHABLE UNDER PROTOCOL-9.</p>
              <p>IF YOU FOUND THIS DOCUMENT AND ARE NOT INNER CIRCLE — YOU ARE ALREADY A SUBJECT. WELCOME TO THE EXPERIMENT.</p>
            </div>
            <div className="text-center text-muted-foreground text-[10px] space-y-1">
              <p>--- END OF DOCUMENT XA-994-B // DIVISION SPOR // <Redacted>████████</Redacted> COLLECTIVE ---</p>
              <p>THE BLOCKCHAIN NEVER FORGETS. EVERY HOST IS PERMANENT. EVERY WAVE IS RECORDED.</p>
              <p className="text-primary/60 glow-text-red">THE INFECTION IS ETERNAL. THE PROTOCOL CANNOT BE UNDONE.</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
