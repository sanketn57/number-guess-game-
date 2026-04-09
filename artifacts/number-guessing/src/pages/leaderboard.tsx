import { Layout } from "@/components/layout";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { Loader2, Trophy, Medal, Award } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useGetLeaderboard();

  return (
    <Layout>
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-6xl font-black mb-4 uppercase italic tracking-tighter text-accent drop-shadow-[0_0_15px_rgba(255,222,0,0.5)] flex items-center justify-center gap-4">
            <Trophy className="w-10 h-10 md:w-16 md:h-16" strokeWidth={3} /> Hall of Fame
          </h1>
          <p className="text-muted-foreground text-lg font-mono">
            The elite players who beat the machine.
          </p>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
          </div>
        ) : (
          <div className="w-full space-y-4">
            {leaderboard?.entries.length === 0 ? (
              <div className="text-center py-16 bg-card/50 rounded-2xl border-2 border-border border-dashed">
                <p className="text-xl font-mono text-muted-foreground uppercase tracking-widest">No scores yet.</p>
                <p className="mt-2 text-primary font-bold">Be the first to set a record!</p>
              </div>
            ) : (
              leaderboard?.entries.map((entry, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex items-center justify-between p-5 rounded-xl border-2 transition-all hover:scale-[1.01]",
                    i === 0 ? "bg-accent/10 border-accent shadow-[0_0_20px_rgba(255,222,0,0.2)]" :
                    i === 1 ? "bg-zinc-300/10 border-zinc-400" :
                    i === 2 ? "bg-amber-700/10 border-amber-600" :
                    "bg-card/80 border-border"
                  )}
                >
                  <div className="flex items-center gap-4 md:gap-6">
                    <div className={cn(
                      "w-12 h-12 flex items-center justify-center rounded-full font-black text-xl border-2",
                      i === 0 ? "bg-accent text-accent-foreground border-accent" :
                      i === 1 ? "bg-zinc-300 text-zinc-900 border-zinc-400" :
                      i === 2 ? "bg-amber-700 text-white border-amber-600" :
                      "bg-background border-border text-muted-foreground"
                    )}>
                      #{entry.rank}
                    </div>
                    
                    <div>
                      <div className="text-xl font-black uppercase tracking-wider text-white">
                        {entry.playerName}
                      </div>
                      <div className="flex gap-2 mt-1">
                        <span className={cn(
                          "text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded border",
                          entry.difficulty === "hard" ? "text-destructive border-destructive/30 bg-destructive/10" :
                          entry.difficulty === "medium" ? "text-primary border-primary/30 bg-primary/10" :
                          "text-secondary border-secondary/30 bg-secondary/10"
                        )}>
                          {entry.difficulty}
                        </span>
                        <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                          {entry.guessesUsed}/{entry.maxGuesses} guesses
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-3xl font-black font-mono text-white">
                      {entry.score}
                    </div>
                    <div className="text-xs uppercase font-bold text-muted-foreground tracking-widest">
                      Pts
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}