import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrainCircuit, Briefcase, LogIn, LogOut, User } from "lucide-react";
import { useState } from "react";
import type { JobPosting } from "./backend.d";
import CandidatesView from "./components/CandidatesView";
import JobsDashboard from "./components/JobsDashboard";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function AppShell() {
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}...${principal.slice(-3)}`
    : "";

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-sidebar flex flex-col border-r border-sidebar-border">
        {/* Brand */}
        <div className="p-5 pb-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <BrainCircuit className="w-4.5 h-4.5 text-primary-foreground" />
            </div>
            <div>
              <span className="font-display font-bold text-sm text-sidebar-foreground leading-none block">
                AI Resume
              </span>
              <span className="text-xs text-sidebar-foreground/60 font-medium">
                Screener
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3">
          <button
            type="button"
            data-ocid="nav.jobs.link"
            onClick={() => setSelectedJob(null)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedJob === null
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Job Postings
          </button>
        </nav>

        {/* Auth */}
        <div className="p-3 border-t border-sidebar-border">
          {isInitializing ? (
            <div className="px-3 py-2 text-xs text-sidebar-foreground/50">
              Loading...
            </div>
          ) : isLoggedIn ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-sidebar-accent/50">
                <User className="w-3.5 h-3.5 text-sidebar-foreground/70 shrink-0" />
                <span className="text-xs text-sidebar-foreground/80 truncate font-mono">
                  {shortPrincipal}
                </span>
              </div>
              <button
                type="button"
                onClick={clear}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={login}
              disabled={isLoggingIn}
              className="w-full gap-2 bg-sidebar-accent border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent/80 text-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              {isLoggingIn ? "Signing in..." : "Sign In"}
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {selectedJob ? (
          <CandidatesView
            job={selectedJob}
            onBack={() => setSelectedJob(null)}
          />
        ) : (
          <JobsDashboard onSelectJob={setSelectedJob} />
        )}
      </main>

      {/* Footer */}
      <div className="fixed bottom-4 right-5 z-50">
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          © {new Date().getFullYear()} Built with ♥ using caffeine.ai
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
