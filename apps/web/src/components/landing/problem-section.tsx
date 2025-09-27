import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Eye,
  FileX,
  Ghost,
  X,
} from "lucide-react";
import { Section } from "./section";

const problems = [
  {
    icon: <FileX className="w-5 h-5" />,
    text: '"Delete" only removes file pointers, not actual data',
  },
  {
    icon: <Eye className="w-5 h-5" />,
    text: 'Data recovery tools can resurrect "deleted" files',
  },
  {
    icon: <X className="w-5 h-5" />,
    text: "No mathematical proof that deletion actually worked",
  },
  {
    icon: <AlertTriangle className="w-5 h-5" />,
    text: "Users have no way to verify permanent destruction",
  },
  {
    icon: <DollarSign className="w-5 h-5" />,
    text: "Sensitive data persists invisibly in storage systems",
  },
];

export function ProblemSection() {
  return (
    <Section bgVariant="muted" id="problem">
      <div className="space-y-16 text-center">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="font-bold text-foreground text-3xl sm:text-4xl lg:text-5xl">
            Your &quot;Deleted&quot; Files Are Living a
            <span className="text-[var(--color-delete)]"> Secret Life</span>
          </h2>
          <p className="mx-auto max-w-3xl text-muted-foreground text-xl">
            Blockchain ensures permanence. We prove permanent deletion.
          </p>
        </div>

        {/* Problems List */}
        <div className="flex flex-wrap justify-center items-start gap-6 mx-auto max-w-6xl">
          {problems.map((problem, index) => (
            <div
              key={index}
              className={cn(
                "group relative flex items-start gap-4 bg-card/50 backdrop-blur-sm p-6 border border-border/50 rounded-xl w-full max-w-sm",
                "hover:border-[var(--color-delete)]/50 hover:bg-card/80 hover:shadow-lg hover:shadow-[var(--color-delete)]/10",
                "transition-all duration-500 ease-out hover:-translate-y-1",
                "before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r before:from-transparent before:via-[var(--color-delete)]/5 before:to-transparent",
                "before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
              )}
            >
              <div className="flex flex-shrink-0 justify-center items-center bg-gradient-to-br from-[var(--color-delete)]/10 to-[var(--color-delete)]/20 rounded-xl w-12 h-12 text-[var(--color-delete)] group-hover:rotate-3 group-hover:scale-110 transition-all duration-300">
                {problem.icon}
              </div>
              <p className="text-muted-foreground group-hover:text-foreground text-sm leading-relaxed transition-colors duration-300">
                {problem.text}
              </p>

              {/* Subtle glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-delete)]/0 via-[var(--color-delete)]/5 to-[var(--color-delete)]/0 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-500 pointer-events-none" />
            </div>
          ))}
        </div>

        {/* Visual Comparison */}
        <div className="gap-8 grid md:grid-cols-2 mx-auto max-w-5xl">
          {/* What users think */}
          <div className="group space-y-4 text-center">
            <div className="relative flex justify-center items-center bg-gradient-to-br from-green-50 dark:from-green-900/30 via-green-100 dark:via-green-800/25 to-emerald-100 dark:to-emerald-800/30 group-hover:shadow-green-500/20 group-hover:shadow-xl border-2 border-green-200/60 dark:border-green-700/60 rounded-2xl w-full h-56 overflow-hidden group-hover:scale-[1.02] transition-all duration-500">
              {/* Background pattern */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,197,94,0.1),transparent_70%)]" />

              {/* Content */}
              <div className="z-10 relative space-y-4">
                <CheckCircle className="mx-auto w-16 h-16 text-green-600 group-hover:scale-110 transition-transform duration-500 transform" />
                <div className="font-bold text-green-700 dark:text-green-300 text-lg">
                  What Users Think Happens
                </div>
                <div className="bg-green-100/50 dark:bg-green-800/30 backdrop-blur-sm px-4 py-2 rounded-lg font-medium text-green-600 dark:text-green-400">
                  File completely destroyed
                </div>
              </div>

              {/* Animated particles */}
              <div className="top-4 left-4 absolute bg-green-400 opacity-60 rounded-full w-2 h-2 animate-pulse" />
              <div className="top-8 right-6 absolute bg-green-300 rounded-full w-1 h-1 animate-ping" />
              <div className="bottom-6 left-8 absolute bg-emerald-400 rounded-full w-1.5 h-1.5 animate-bounce" />
            </div>
          </div>

          {/* What actually happens */}
          <div className="group space-y-4 text-center">
            <div className="relative flex justify-center items-center bg-gradient-to-br from-red-50 dark:from-red-900/30 via-red-100 dark:via-red-800/25 to-rose-100 dark:to-rose-800/30 group-hover:shadow-red-500/20 group-hover:shadow-xl border-2 border-red-200/60 dark:border-red-700/60 rounded-2xl w-full h-56 overflow-hidden group-hover:scale-[1.02] transition-all duration-500">
              {/* Background pattern */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(239,68,68,0.1),transparent_70%)]" />

              {/* Glitch effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent transition-transform translate-x-[-100%] group-hover:translate-x-[100%] duration-1000 ease-in-out" />

              {/* Content */}
              <div className="z-10 relative space-y-4">
                <Ghost className="mx-auto w-16 h-16 text-red-600 group-hover:scale-110 transition-all group-hover:animate-pulse duration-500 transform" />
                <div className="font-bold text-red-700 dark:text-red-300 text-lg">
                  What Actually Happens
                </div>
                <div className="bg-red-100/50 dark:bg-red-800/30 backdrop-blur-sm px-4 py-2 rounded-lg font-medium text-red-600 dark:text-red-400">
                  File data still recoverable
                </div>
              </div>

              {/* Warning indicators */}
              <div className="top-4 right-4 absolute bg-red-400 rounded-full w-2 h-2 animate-pulse" />
              <div className="bottom-4 left-4 absolute bg-orange-400 rounded-full w-1.5 h-1.5 animate-ping" />
              <div className="top-1/2 left-4 absolute bg-red-300 rounded-full w-1 h-1 animate-bounce" />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
