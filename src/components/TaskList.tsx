import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Copy, Download, Check } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";

interface TaskListProps {
  breakdown: string;
}

export const TaskList = ({ breakdown }: TaskListProps) => {
  const [completedTasks, setCompletedTasks] = useState<Set<number>>(new Set());
  const [copiedTask, setCopiedTask] = useState<number | null>(null);

  // Clean markdown formatting from text
  const cleanMarkdown = (text: string): string => {
    return text
      .replace(/\*\*/g, '') // Remove bold markers
      .replace(/\*/g, '')   // Remove italic markers
      .replace(/`/g, '')    // Remove code markers
      .replace(/#{1,6}\s/g, '') // Remove heading markers
      .trim();
  };

  // Parse the breakdown into sections and tasks
  const parseBreakdown = () => {
    const lines = breakdown.split('\n');
    const sections: { title: string; items: string[] }[] = [];
    let currentSection: { title: string; items: string[] } | null = null;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('##')) {
        if (currentSection) sections.push(currentSection);
        const title = cleanMarkdown(trimmed.replace('##', ''));
        currentSection = { title, items: [] };
      } else if (trimmed.startsWith('-') && currentSection) {
        const item = cleanMarkdown(trimmed.replace(/^-\s*(\[\s*\]\s*)?/, ''));
        if (item) currentSection.items.push(item);
      }
    });
    
    if (currentSection) sections.push(currentSection);
    return sections;
  };

  const sections = parseBreakdown();
  const allTasks = sections.flatMap(s => s.items);

  const toggleTask = (index: number) => {
    const newCompleted = new Set(completedTasks);
    if (newCompleted.has(index)) {
      newCompleted.delete(index);
    } else {
      newCompleted.add(index);
    }
    setCompletedTasks(newCompleted);
  };

  const copyTask = async (task: string, index: number) => {
    try {
      await navigator.clipboard.writeText(task);
      setCopiedTask(index);
      toast.success("Task copied to clipboard");
      setTimeout(() => setCopiedTask(null), 2000);
    } catch (error) {
      toast.error("Failed to copy task");
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - (margin * 2);
    let yPosition = 20;

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Spark.project', margin, yPosition);
    
    yPosition += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('by Harikrishnan K', margin, yPosition);
    
    yPosition += 15;
    doc.setDrawColor(255, 107, 74); // Primary coral color
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;

    // Content
    sections.forEach((section) => {
      // Section header
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(section.title, margin, yPosition);
      yPosition += 8;

      // Section items
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      section.items.forEach((item) => {
        const checkbox = completedTasks.has(allTasks.indexOf(item)) ? '[x]' : '[ ]';
        const text = `${checkbox} ${item}`;
        const lines = doc.splitTextToSize(text, maxWidth - 5);
        
        // Check if we need a new page
        if (yPosition + (lines.length * 5) > doc.internal.pageSize.getHeight() - 20) {
          doc.addPage();
          yPosition = 20;
        }
        
        lines.forEach((line: string) => {
          doc.text(line, margin + 5, yPosition);
          yPosition += 5;
        });
        yPosition += 2;
      });
      
      yPosition += 5;
    });

    doc.save('spark-project-breakdown.pdf');
    toast.success("PDF downloaded successfully");
  };

  let taskIndex = 0;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center p-4 rounded-lg border-gradient bg-card/30 backdrop-blur-sm">
        <div className="text-sm font-medium">
          <span className="text-primary">{completedTasks.size}</span>
          <span className="text-muted-foreground"> of {allTasks.length} tasks completed</span>
        </div>
        <Button onClick={downloadPDF} className="gradient-purple hover:opacity-90 transition-opacity" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>

      {sections.map((section, sectionIdx) => (
        <Card key={sectionIdx} className="p-6 space-y-5 border-gradient bg-card/50 backdrop-blur-sm">
          <div className="space-y-2">
            <h3 className="text-xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {section.title}
            </h3>
            <div className="h-0.5 w-16 gradient-purple rounded-full" />
          </div>
          
          <div className="space-y-3">
            {section.items.map((item) => {
              const currentIndex = taskIndex++;
              const isCompleted = completedTasks.has(currentIndex);
              const isCopied = copiedTask === currentIndex;
              
              return (
                <div
                  key={currentIndex}
                  className="flex items-start gap-3 group p-3 rounded-lg hover:bg-secondary/50 transition-all border border-transparent hover:border-primary/30"
                >
                  <Checkbox
                    id={`task-${currentIndex}`}
                    checked={isCompleted}
                    onCheckedChange={() => toggleTask(currentIndex)}
                    className="mt-1 flex-shrink-0 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <label
                    htmlFor={`task-${currentIndex}`}
                    className={`flex-1 cursor-pointer text-sm leading-relaxed font-medium transition-colors ${
                      isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'
                    }`}
                  >
                    {item}
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 hover:bg-primary/20"
                    onClick={() => copyTask(item, currentIndex)}
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4 text-green-400" />
                    ) : (
                      <Copy className="h-4 w-4 text-primary" />
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </div>
  );
};
