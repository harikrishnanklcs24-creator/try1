import { Sparkles } from "lucide-react";

export const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="text-center space-y-6 animate-in fade-in duration-500">
        {/* Logo with glow effect */}
        <div className="relative">
          <div className="h-24 w-24 mx-auto rounded-3xl gradient-purple flex items-center justify-center glow-purple animate-pulse">
            <Sparkles className="h-12 w-12 text-white" />
          </div>
        </div>
        
        {/* Text */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Spark.project
          </h1>
          <p className="text-lg text-muted-foreground">by Harikrishnan K</p>
        </div>
        
        {/* Loading indicator */}
        <div className="flex gap-2 justify-center">
          <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};
