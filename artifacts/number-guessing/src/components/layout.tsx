import { ReactNode } from "react";
import { Link } from "wouter";
import { Trophy, Home } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center py-8 px-4 md:py-16">
      <header className="w-full max-w-2xl flex items-center justify-between mb-8 md:mb-16">
        <Link href="/" className="group flex items-center gap-3 no-underline">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black text-xl shadow-sm group-hover:scale-110 transition-transform">
            #
          </div>
          <span className="font-black text-xl tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Number Guesser
          </span>
        </Link>

        <nav className="flex gap-4">
          <Link href="/" className="text-muted-foreground hover:text-white transition-colors flex items-center gap-2 font-bold tracking-wide uppercase text-sm">
            <Home className="w-4 h-4" /> Home
          </Link>
          <Link href="/leaderboard" className="text-muted-foreground hover:text-accent transition-colors flex items-center gap-2 font-bold tracking-wide uppercase text-sm">
            <Trophy className="w-4 h-4" /> Top Scores
          </Link>
        </nav>
      </header>

      <main className="w-full max-w-2xl flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
