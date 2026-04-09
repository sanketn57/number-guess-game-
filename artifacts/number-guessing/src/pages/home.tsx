import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useStartGame } from "@workspace/api-client-react";
import { Loader2, Zap } from "lucide-react";

const formSchema = z.object({
  playerName: z.string().min(2, "Name must be at least 2 characters").max(20, "Name must be under 20 characters"),
  difficulty: z.enum(["easy", "medium", "hard"]),
});

export default function Home() {
  const [, setLocation] = useLocation();
  const startGame = useStartGame();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      playerName: "",
      difficulty: "medium",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    startGame.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          setLocation(`/game/${data.sessionId}`);
        },
      }
    );
  };

  return (
    <Layout>
      <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center mb-10">
          <h1 className="text-5xl md:text-7xl font-black mb-4 uppercase italic tracking-tighter text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
            Can You Guess <br />
            <span className="text-primary drop-shadow-[0_0_20px_rgba(255,0,127,0.8)]">The Number?</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-md mx-auto font-mono">
            Pit your intuition against the machine. Pick a difficulty, enter your name, and start guessing.
          </p>
        </div>

        <Card className="w-full max-w-md bg-card/80 backdrop-blur-sm border-border shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          <CardHeader>
            <CardTitle className="text-2xl uppercase tracking-wider">New Game</CardTitle>
            <CardDescription className="text-base text-muted-foreground font-mono">Insert Coin to Continue</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="playerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-widest text-muted-foreground">Player Name</FormLabel>
                      <FormControl>
                        <div className="arcade-input rounded-md transition-all">
                          <Input 
                            placeholder="e.g. ZERO COOL" 
                            {...field} 
                            className="bg-background/50 border-2 border-border h-14 text-xl font-mono uppercase focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-transparent" 
                            autoComplete="off"
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-destructive font-mono text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-widest text-muted-foreground">Select Difficulty</FormLabel>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: "easy", label: "EASY", desc: "1-50" },
                          { id: "medium", label: "MED", desc: "1-100" },
                          { id: "hard", label: "HARD", desc: "1-200" },
                        ].map((diff) => (
                          <div
                            key={diff.id}
                            onClick={() => field.onChange(diff.id)}
                            className={`cursor-pointer rounded-lg border-2 p-3 text-center transition-all ${
                              field.value === diff.id
                                ? "border-primary bg-primary/10 text-primary scale-105 shadow-[0_0_15px_rgba(255,0,127,0.3)]"
                                : "border-border bg-background/50 text-muted-foreground hover:border-muted-foreground"
                            }`}
                          >
                            <div className="font-black uppercase tracking-wider">{diff.label}</div>
                            <div className="text-xs font-mono opacity-80 mt-1">{diff.desc}</div>
                          </div>
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-16 text-xl font-black uppercase tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(255,0,127,0.4)] hover:shadow-[0_0_30px_rgba(255,0,127,0.6)] transition-all hover:scale-[1.02]"
                  disabled={startGame.isPending}
                >
                  {startGame.isPending ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <span className="flex items-center gap-2">
                      <Zap className="w-6 h-6" fill="currentColor" /> Start Game
                    </span>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
