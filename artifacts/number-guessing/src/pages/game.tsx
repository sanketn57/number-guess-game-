import { useState, useEffect, useRef } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useGetGameSession, useSubmitGuess, getGetGameSessionQueryKey, getGetLeaderboardQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, ArrowRight, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Game() {
  const [, params] = useRoute("/game/:sessionId");
  const sessionId = params?.sessionId;
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [guessInput, setGuessInput] = useState("");
  const [shake, setShake] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: session, isLoading } = useGetGameSession(sessionId || "", {
    query: {
      enabled: !!sessionId,
      queryKey: getGetGameSessionQueryKey(sessionId || ""),
    },
  });

  const submitGuess = useSubmitGuess();

  // Focus input automatically when active
  useEffect(() => {
    if (session?.status === "active" && !isLoading) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [session?.status, isLoading]);

  if (!sessionId) {
    setLocation("/");
    return null;
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!session) {
    return (
      <Layout>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive">Game Not Found</h2>
          <Button className="mt-4" onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </Layout>
    );
  }

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(guessInput, 10);
    if (isNaN(num) || num < 1 || num > session.maxNumber) return;

    submitGuess.mutate(
      { sessionId, data: { guess: num } },
      {
        onSuccess: (result) => {
          setGuessInput("");
          queryClient.invalidateQueries({ queryKey: getGetGameSessionQueryKey(sessionId) });
          
          if (result.hint === "correct") {
            setCelebrate(true);
            queryClient.invalidateQueries({ queryKey: getGetLeaderboardQueryKey() });
          } else {
            setShake(true);
            setTimeout(() => setShake(false), 500);
            if (session.guessesUsed + 1 >= session.maxGuesses) {
              queryClient.invalidateQueries({ queryKey: getGetLeaderboardQueryKey() });
            }
          }
        },
      }
    );
  };

  const isGameOver = session.status !== "active";
  const remainingGuesses = session.maxGuesses - session.guessesUsed;
  const progressPercent = (session.guessesUsed / session.maxGuesses) * 100;

  const renderHintBadge = (hint: string) => {
    if (hint === "correct") return <span className="text-secondary font-black bg-secondary/10 px-2 py-0.5 rounded">CORRECT</span>;
    if (hint === "too_high") return <span className="cold font-black bg-blue-500/10 px-2 py-0.5 rounded">TOO HIGH</span>;
    if (hint === "too_low") return <span className="hot font-black bg-red-500/10 px-2 py-0.5 rounded">TOO LOW</span>;
    return null;
  };

  return (
    <Layout>
      <div className={cn(
        "flex flex-col items-center w-full max-w-md mx-auto transition-all duration-500",
        celebrate && "scale-105"
      )}>
        
        {/* Header Info */}
        <div className="w-full flex items-center justify-between mb-8 bg-card border-2 border-border p-4 rounded-xl shadow-lg">
          <div>
            <div className="text-xs uppercase font-black text-muted-foreground tracking-widest">Player</div>
            <div className="font-mono text-lg font-bold text-white uppercase">{session.playerName}</div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase font-black text-muted-foreground tracking-widest">Range</div>
            <div className="font-mono text-lg font-bold text-accent">1 - {session.maxNumber}</div>
          </div>
        </div>

        {isGameOver ? (
          <div className={cn(
            "w-full text-center p-8 rounded-2xl border-4 animate-in zoom-in duration-500",
            session.status === "won" 
              ? "bg-secondary/10 border-secondary shadow-[0_0_40px_rgba(0,255,163,0.3)]" 
              : "bg-destructive/10 border-destructive shadow-[0_0_40px_rgba(255,0,0,0.3)]"
          )}>
            <h2 className={cn(
              "text-5xl font-black uppercase tracking-widest mb-2",
              session.status === "won" ? "text-secondary" : "text-destructive"
            )}>
              {session.status === "won" ? "You Win!" : "Game Over"}
            </h2>
            <p className="text-xl font-mono text-white mb-6">
              {session.status === "won" 
                ? `Guessed in ${session.guessesUsed} tries!` 
                : "You ran out of guesses."}
            </p>
            
            {session.score && (
              <div className="text-3xl font-black text-accent mb-8 drop-shadow-[0_0_10px_rgba(255,222,0,0.5)]">
                SCORE: {session.score}
              </div>
            )}

            <div className="flex flex-col gap-4">
              <Button onClick={() => setLocation("/")} className="w-full h-14 text-lg font-black uppercase tracking-widest" size="lg">
                <RefreshCw className="mr-2" /> Play Again
              </Button>
              <Button onClick={() => setLocation("/leaderboard")} variant="outline" className="w-full h-14 text-lg font-black uppercase tracking-widest" size="lg">
                <Trophy className="mr-2" /> View Leaderboard
              </Button>
            </div>
          </div>
        ) : (
          <div className="w-full">
            <div className="mb-6 flex items-center justify-between font-mono">
              <span className="font-bold text-white uppercase tracking-wider">Guesses left</span>
              <span className={cn(
                "text-2xl font-black",
                remainingGuesses <= 2 ? "text-destructive animate-pulse" : "text-primary"
              )}>
                {remainingGuesses}
              </span>
            </div>
            <Progress value={progressPercent} className="h-3 mb-10 bg-background border border-border" />

            <form onSubmit={handleGuess} className="relative w-full mb-10">
              <div className={cn(
                "arcade-input relative transition-transform",
                shake && "animate-[shake_0.5s_ease-in-out]"
              )}>
                <Input
                  ref={inputRef}
                  type="number"
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  placeholder="0"
                  min={1}
                  max={session.maxNumber}
                  disabled={submitGuess.isPending}
                  className="h-24 w-full text-center text-5xl font-black font-mono bg-card/80 border-4 border-border rounded-2xl focus-visible:ring-0 focus-visible:border-primary focus-visible:shadow-[0_0_30px_rgba(255,0,127,0.3)] transition-all"
                />
              </div>
              <Button 
                type="submit" 
                disabled={!guessInput || submitGuess.isPending}
                className="absolute -right-4 -bottom-4 w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(255,0,127,0.5)] hover:scale-110 transition-transform p-0"
              >
                {submitGuess.isPending ? <Loader2 className="animate-spin w-8 h-8" /> : <ArrowRight className="w-8 h-8" />}
              </Button>
            </form>
          </div>
        )}

        {/* History */}
        {session.guessHistory.length > 0 && (
          <div className="w-full mt-8">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4 border-b border-border pb-2">Transmission Log</h3>
            <div className="flex flex-col gap-3">
              {session.guessHistory.map((record, i) => (
                <div key={i} className="flex justify-between items-center bg-card/50 p-4 rounded-lg border border-border/50 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground font-mono text-sm opacity-50">#{(i + 1).toString().padStart(2, '0')}</span>
                    <span className="text-2xl font-black font-mono text-white">{record.guess}</span>
                  </div>
                  <div className="text-sm">
                    {renderHintBadge(record.hint)}
                  </div>
                </div>
              )).reverse()}
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}