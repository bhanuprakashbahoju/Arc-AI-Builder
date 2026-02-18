import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReactMarkdown from "react-markdown";
import { useLatestAnalysis, useRunAnalysis } from "@/hooks/use-analysis";
import { useEffect } from "react";

interface AnalysisPanelProps {
  isOpen: boolean;
  onClose: () => void;
  environment: string;
}

export function AnalysisPanel({ isOpen, onClose, environment }: AnalysisPanelProps) {
  const { data: analysis, isLoading, isError } = useLatestAnalysis(environment);
  const runAnalysis = useRunAnalysis();

  // Auto-run analysis if none exists when opening
  useEffect(() => {
    if (isOpen && !analysis && !isLoading && !isError) {
      // Optional: Auto run on open?
      // runAnalysis.mutate(environment);
    }
  }, [isOpen, analysis, isLoading, isError, environment]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed right-0 top-0 bottom-0 w-[450px] bg-background/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-50 flex flex-col"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                <Sparkles className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h2 className="font-semibold text-lg leading-tight">Architecture Analysis</h2>
                <p className="text-xs text-muted-foreground">AI-powered insights</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-white/5">
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Content */}
          <ScrollArea className="flex-1 p-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-40 gap-4 text-muted-foreground">
                <RefreshCw className="w-8 h-8 animate-spin" />
                <p className="text-sm">Analyzing architecture...</p>
              </div>
            ) : runAnalysis.isPending ? (
              <div className="flex flex-col items-center justify-center h-64 gap-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse-slow" />
                  <RefreshCw className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
                </div>
                <div className="text-center space-y-1">
                  <p className="font-medium text-foreground">Generating Insights</p>
                  <p className="text-sm text-muted-foreground">Analyzing patterns, latency, and costs...</p>
                </div>
              </div>
            ) : analysis ? (
              <div className="prose prose-invert prose-sm max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:text-muted-foreground prose-strong:text-foreground">
                <div className="text-xs font-mono text-muted-foreground mb-4 opacity-50">
                  Last updated: {new Date(analysis.timestamp || "").toLocaleString()}
                </div>
                <ReactMarkdown>{analysis.content}</ReactMarkdown>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center gap-4">
                <div className="p-4 bg-white/5 rounded-full">
                  <Sparkles className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">No Analysis Available</p>
                  <p className="text-sm text-muted-foreground max-w-[250px] mx-auto">
                    Run an AI analysis to detect bottlenecks and optimization opportunities.
                  </p>
                </div>
                <Button 
                  onClick={() => runAnalysis.mutate(environment)}
                  className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Run Analysis
                </Button>
              </div>
            )}
          </ScrollArea>

          {/* Footer Actions */}
          {analysis && (
            <div className="p-4 border-t border-white/10 bg-black/20">
              <Button 
                className="w-full bg-white/5 hover:bg-white/10 text-foreground border border-white/10"
                onClick={() => runAnalysis.mutate(environment)}
                disabled={runAnalysis.isPending}
              >
                {runAnalysis.isPending ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Regenerate Analysis
              </Button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
