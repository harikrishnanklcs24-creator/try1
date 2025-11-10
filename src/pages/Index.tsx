import { useState, useEffect } from "react";
import { ChatInterface } from "@/components/ChatInterface";
import { TaskList } from "@/components/TaskList";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Sparkles } from "lucide-react";

const Index = () => {
  const [breakdown, setBreakdown] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Show loading screen for 2.5 seconds
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-card/30 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl gradient-purple flex items-center justify-center glow-purple">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Spark.project
              </h1>
              <p className="text-sm text-muted-foreground">by Harikrishnan K</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {!breakdown ? (
          <div className="space-y-10">
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-4 duration-700">
                Turn Ideas Into Action
              </h2>
              <p className="text-muted-foreground text-lg animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: '150ms' }}>
                Describe your tech project and get an organized breakdown of functions,
                components, and actionable tasks to build it.
              </p>
            </div>
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: '300ms' }}>
              <ChatInterface onAnalysisComplete={setBreakdown} />
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Your Project Breakdown
              </h2>
              <p className="text-muted-foreground">
                Check off tasks as you complete them
              </p>
            </div>
            <TaskList breakdown={breakdown} />
            <div className="flex justify-center">
              <button
                onClick={() => setBreakdown(null)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors px-4 py-2 rounded-lg hover:bg-secondary/50"
              >
                ← Start a new project
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-20 bg-card/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Built to help developers build faster</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
