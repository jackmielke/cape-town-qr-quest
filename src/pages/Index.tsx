import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Gamepad2, Users, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Index() {
  const navigate = useNavigate();
  const [joinPin, setJoinPin] = useState("");

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }} className="text-center mb-10">
        <h1 className="font-display text-5xl md:text-7xl font-bold text-gradient-sunset mb-3">
          Cape Town Trivia
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl font-body max-w-md mx-auto">
          How well do you know the Mother City? Grab your crew and find out!
        </p>
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="w-full max-w-sm space-y-4">
        {/* Host a Game */}
        <Button onClick={() => navigate("/host")} className="w-full gradient-sunset text-primary-foreground font-display text-lg h-16 rounded-xl shadow-glow" size="lg">
          <Gamepad2 className="w-6 h-6 mr-3" /> Host a Game
        </Button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-border" />
          <span className="text-muted-foreground text-sm font-body">or join with PIN</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Join a Game */}
        <div className="flex gap-2">
          <Input
            value={joinPin}
            onChange={(e) => setJoinPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="Enter 4-digit PIN"
            className="font-display text-lg h-14 rounded-xl bg-card border-border text-center tracking-[0.3em]"
            maxLength={4}
            onKeyDown={(e) => e.key === "Enter" && joinPin.length === 4 && navigate(`/play/${joinPin}`)}
          />
          <Button onClick={() => navigate(`/play/${joinPin}`)} disabled={joinPin.length !== 4} className="gradient-ocean font-display h-14 rounded-xl px-6" size="lg">
            Join
          </Button>
        </div>
      </motion.div>

      {/* Features */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-16 grid grid-cols-3 gap-6 text-center max-w-md">
        {[
          { icon: QrCode, label: "Scan & Play" },
          { icon: Users, label: "Up to 30 players" },
          { icon: Gamepad2, label: "25+ questions" },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="text-muted-foreground">
            <Icon className="w-8 h-8 mx-auto mb-2 text-secondary" />
            <span className="text-xs font-body">{label}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
