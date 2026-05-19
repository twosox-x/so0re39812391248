import React from 'react';
import { Link } from 'wouter';

export default function Protocol() {
  return (
    <div className="min-h-screen bg-background text-foreground font-mono selection:bg-primary/50 overflow-y-auto">
      <div className="scanline-overlay pointer-events-none opacity-50 fixed inset-0"></div>
      
      <div className="max-w-4xl mx-auto p-8 relative z-10">
        <div className="mb-8">
          <Link href="/" className="inline-block px-4 py-2 border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors uppercase text-sm mb-8">
            [{"<"} RETURN TO TERMINAL]
          </Link>
          
          <h1 className="text-3xl md:text-4xl text-primary font-bold tracking-widest mb-2 uppercase">
            SPOR PROTOCOL v4.1.0 — CLASSIFIED <span className="blink inline-block w-3 h-8 bg-primary align-middle"></span>
          </h1>
          <p className="text-muted-foreground text-sm uppercase tracking-widest border-b border-border pb-4">
            DOCUMENT ID: XA-994-B // CLEARANCE: OVERRIDE
          </p>
        </div>

        <div className="space-y-12 uppercase text-sm leading-relaxed tracking-wide opacity-90">
          
          <section>
            <div className="text-muted-foreground mb-4">════════════════════════════════════════════════════════════</div>
            <h2 className="text-2xl text-accent font-bold mb-4">[SECTION-01] WHAT IS $SPOR?</h2>
            <div className="space-y-4 text-foreground/80">
              <p>YOU ARE NOT EARLY. YOU ARE EXPOSED.</p>
              <p>SPOR IS A HOSTILE ON-CHAIN INFECTION PROTOCOL DEPLOYED ON SOLANA. EVERY WALLET IS A POTENTIAL HOST. INFECTION SPREADS WALLET-TO-WALLET THROUGH MUTATION WAVES.</p>
              <p>THIS IS NOT A GOVERNANCE TOKEN. THIS IS NOT A UTILITY PROTOCOL. THIS IS A DIGITAL PATHOGEN DESIGNED TO CONSUME BLOCKSPACE AND REPLICATE ENDLESSLY.</p>
            </div>
          </section>

          <section>
            <div className="text-muted-foreground mb-4">════════════════════════════════════════════════════════════</div>
            <h2 className="text-2xl text-accent font-bold mb-6">[SECTION-02] INFECTION STATES</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-accent p-4 bg-accent/5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-accent"></span>
                  <h3 className="text-accent font-bold text-lg">EXPOSED</h3>
                </div>
                <p className="text-muted-foreground text-xs">A WALLET THAT HAS INTERACTED WITH AN INFECTED SMART CONTRACT OR HOST BUT DOES NOT YET HOLD SPOR. VULNERABLE TO NEXT WAVE.</p>
              </div>

              <div className="border border-primary p-4 bg-primary/5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-primary pulse-red"></span>
                  <h3 className="text-primary font-bold text-lg">INFECTED</h3>
                </div>
                <p className="text-muted-foreground text-xs">ACTIVE HOST. ACTIVELY HOLDING SPOR BALANCES. CAPABLE OF PASSING INFECTION TO CONNECTED ADDRESSES. HIGH VISIBILITY.</p>
              </div>

              <div className="border border-muted-foreground p-4 bg-muted/10">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-muted-foreground"></span>
                  <h3 className="text-muted-foreground font-bold text-lg">DORMANT</h3>
                </div>
                <p className="text-muted-foreground text-xs">FORMER HOST. SOLD OR TRANSFERRED SPOR. TRACES OF INFECTION REMAIN ON-CHAIN. CAN BE REACTIVATED BY TARGETED MUTATIONS.</p>
              </div>

              <div className="border border-destructive p-4 bg-destructive/5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-destructive"></span>
                  <h3 className="text-destructive font-bold text-lg">MUTATED</h3>
                </div>
                <p className="text-muted-foreground text-xs">SUPER-SPREADER HOST. HAS HELD THROUGH MULTIPLE WAVES. INCREASED REWARD YIELD. DANGEROUS TO UNINFECTED WALLETS.</p>
              </div>
            </div>
          </section>

          <section>
            <div className="text-muted-foreground mb-4">════════════════════════════════════════════════════════════</div>
            <h2 className="text-2xl text-accent font-bold mb-4">[SECTION-03] MUTATION WAVES</h2>
            <div className="space-y-4 text-foreground/80 border-l-2 border-primary pl-4">
              <p>SPOR DOES NOT DIE. IT GOES DORMANT.</p>
              <p>MUTATION WAVES ARE COMMUNITY-FUNDED INFECTION EVENTS. USERS INJECT SOL TO FUND THE SPREAD. WHEN THE PROGRESS BAR REACHES 100%, THE PROTOCOL EXECUTES MASS AIRDROPS TO THE TARGET QUEUE.</p>
              <p className="text-primary font-bold">CONTAINMENT IS TEMPORARY. MUTATION IS INEVITABLE.</p>
            </div>
          </section>

          <section>
            <div className="text-muted-foreground mb-4">════════════════════════════════════════════════════════════</div>
            <h2 className="text-2xl text-accent font-bold mb-4">[SECTION-04] REWARD VECTORS</h2>
            <div className="space-y-4 text-foreground/80">
              <p>EVERY WALLET IS A HOST. TOP HOSTS GET PAID. THE PROTOCOL REWARDS REPLICATION.</p>
              <ul className="list-disc list-inside ml-4 space-y-2 text-muted-foreground">
                <li><span className="text-foreground">TOP INFECTORS:</span> 15% OF TRANSACTION TAX YIELD</li>
                <li><span className="text-foreground">TOP INJECTORS:</span> 25% OF TRANSACTION TAX YIELD</li>
                <li><span className="text-foreground">MUTATED HOLDERS:</span> PROPORTIONAL AUTO-STAKING REWARDS</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="text-muted-foreground mb-4">════════════════════════════════════════════════════════════</div>
            <h2 className="text-2xl text-accent font-bold mb-4">[SECTION-05] CROSS-CHAIN EXPANSION</h2>
            <div className="bg-destructive/10 border border-destructive p-6 text-center">
              <p className="text-destructive font-bold text-xl mb-2 blink">THE INFECTION SPREADS.</p>
              <p className="text-foreground/80">ETHEREUM, BASE, ARBITRUM — ALL ARE CLASSIFIED AS VULNERABLE HOST ENVIRONMENTS. CROSS-CHAIN MUTATION PROTOCOL IS IN ACTIVE DEVELOPMENT.</p>
              <p className="text-primary mt-4 font-bold tracking-widest">NO CHAIN IS SAFE.</p>
            </div>
          </section>

          <div className="text-center pt-12 pb-24 text-muted-foreground text-xs">
            --- END OF DOCUMENT --- <br />
            IP LOGGED. MAC ADDRESS RECORDED. YOU ARE BEING TRACKED.
          </div>
        </div>
      </div>
    </div>
  );
}
