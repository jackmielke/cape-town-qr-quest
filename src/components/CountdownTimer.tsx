import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface CountdownTimerProps {
  seconds: number;
  onTimeout: () => void;
  paused?: boolean;
}

export default function CountdownTimer({ seconds, onTimeout, paused }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    setTimeLeft(seconds);
  }, [seconds]);

  useEffect(() => {
    if (paused || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [paused, timeLeft <= 0, onTimeout]);

  const fraction = timeLeft / seconds;
  const isUrgent = timeLeft <= 3;

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="4" />
          <motion.circle
            cx="24" cy="24" r="20" fill="none"
            stroke={isUrgent ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={125.66}
            strokeDashoffset={125.66 * (1 - fraction)}
            transition={{ duration: 0.3 }}
          />
        </svg>
        <span className={`absolute inset-0 flex items-center justify-center font-display text-lg font-bold ${isUrgent ? "text-destructive" : "text-foreground"}`}>
          {timeLeft}
        </span>
      </div>
    </div>
  );
}
