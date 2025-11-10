import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ChatInterfaceProps {
  onAnalysisComplete: (breakdown: string) => void;
}

export const ChatInterface = ({ onAnalysisComplete }: ChatInterfaceProps) => {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim()) {
      toast.error("Please describe your project idea");
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-project', {
        body: { problemStatement: input }
      });

      if (error) {
        console.error('Function error:', error);
        throw error;
      }

      if (data?.error) {
        toast.error(data.error);
        return;
      }

      if (data?.breakdown) {
        onAnalysisComplete(data.breakdown);
        setInput("");
      } else {
        throw new Error('No breakdown received');
      }
    } catch (error) {
      console.error('Error analyzing project:', error);
      toast.error("Failed to analyze project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto space-y-4">
      <div className="relative border-gradient rounded-xl overflow-hidden">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your tech project idea here... (e.g., 'Build a real-time chat app with user authentication and file sharing')"
          className="min-h-[140px] resize-none pr-12 text-base bg-card/50 backdrop-blur-sm border-0"
          disabled={isLoading}
        />
        <Sparkles className="absolute top-4 right-4 h-5 w-5 text-primary/60" />
      </div>
      
      <Button 
        type="submit" 
        size="lg"
        className="w-full gradient-purple hover:opacity-90 transition-opacity glow-purple"
        disabled={isLoading || !input.trim()}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Break Down Project
          </>
        )}
      </Button>
    </form>
  );
};
