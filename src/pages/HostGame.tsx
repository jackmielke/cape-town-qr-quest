import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { generatePin, getGameUrl } from "@/lib/gameUtils";
import { questions, QUESTIONS_PER_ROUND, TIMER_SECONDS } from "@/data/questions";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Users, Play, ArrowRight, RotateCcw, Home } from "lucide-react";
import CountdownTimer from "@/components/CountdownTimer";
import { Button } from "@/components/ui/button";

interface Player {
  id: string;
  name: string;
  score: number;
}

interface Answer {
  player_id: string;
  question_index: number;
  is_correct: boolean;
}

export default function HostGame() {
  const navigate = useNavigate();
  const [gameId, setGameId] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [status, setStatus] = useState<"waiting" | "active" | "finished">("waiting");
  const [currentQ, setCurrentQ] = useState(-1);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [roundStart, setRoundStart] = useState(0);
  const [timerKey, setTimerKey] = useState(0);

  // Create game on mount
  useEffect(() => {
    const createGame = async () => {
      const newPin = generatePin();
      const { data, error } = await supabase
        .from("games")
        .insert({ pin: newPin })
        .select()
        .single();
      if (data) {
        setGameId(data.id);
        setPin(data.pin);
      }
    };
    createGame();
  }, []);

  // Subscribe to players
  useEffect(() => {
    if (!gameId) return;
    const fetchPlayers = async () => {
      const { data } = await supabase.from("players").select("*").eq("game_id", gameId);
      if (data) setPlayers(data);
    };
    fetchPlayers();

    const channel = supabase
      .channel(`players-${gameId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "players", filter: `game_id=eq.${gameId}` }, () => {
        fetchPlayers();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [gameId]);

  // Subscribe to answers for current question
  useEffect(() => {
    if (!gameId) return;
    const fetchAnswers = async () => {
      const { data } = await supabase.from("answers").select("*").eq("game_id", gameId);
      if (data) setAnswers(data);
    };
    fetchAnswers();

    const channel = supabase
      .channel(`answers-${gameId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "answers", filter: `game_id=eq.${gameId}` }, () => {
        fetchAnswers();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [gameId]);

  const answeredCount = answers.filter(a => a.question_index === currentQ).length;
  const currentQuestion = currentQ >= 0 ? questions[currentQ] : null;

  const startGame = async () => {
    if (!gameId) return;
    setRoundStart(0);
    await supabase.from("games").update({ status: "active", current_question_index: 0, show_leaderboard: false }).eq("id", gameId);
    setStatus("active");
    setCurrentQ(0);
    setShowLeaderboard(false);
    setTimerKey(k => k + 1);
  };

  const nextQuestion = useCallback(async () => {
    if (!gameId) return;
    const next = currentQ + 1;
    if (next >= questions.length) {
      await supabase.from("games").update({ status: "finished", show_leaderboard: true }).eq("id", gameId);
      setStatus("finished");
      setShowLeaderboard(true);
      return;
    }
    // Check if we should show leaderboard (every QUESTIONS_PER_ROUND questions)
    if ((next - roundStart) >= QUESTIONS_PER_ROUND && !showLeaderboard) {
      setShowLeaderboard(true);
      await supabase.from("games").update({ show_leaderboard: true }).eq("id", gameId);
      return;
    }
    setShowLeaderboard(false);
    setTimerKey(k => k + 1);
    await supabase.from("games").update({ current_question_index: next, show_leaderboard: false }).eq("id", gameId);
    setCurrentQ(next);
  }, [gameId, currentQ, roundStart, showLeaderboard]);

  const continueFromLeaderboard = async () => {
    if (!gameId) return;
    const next = currentQ + 1;
    setRoundStart(next);
    setShowLeaderboard(false);
    setTimerKey(k => k + 1);
    await supabase.from("games").update({ current_question_index: next, show_leaderboard: false }).eq("id", gameId);
    setCurrentQ(next);
  };

  // Build leaderboard from answers
  const leaderboard = players
    .map(p => ({
      ...p,
      score: answers.filter(a => a.player_id === p.id && a.is_correct).length
    }))
    .sort((a, b) => b.score - a.score);

  const totalRounds = Math.ceil(questions.length / QUESTIONS_PER_ROUND);
  const currentRound = Math.floor(currentQ / QUESTIONS_PER_ROUND) + 1;

  if (!gameId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-gradient-sunset mb-2">Cape Town Trivia</h1>
          <p className="text-muted-foreground">
            {status === "waiting" && "Waiting for players to join..."}
            {status === "active" && `Round ${currentRound} of ${totalRounds}`}
            {status === "finished" && "Game Over!"}
          </p>
        </motion.div>

        {/* Waiting Screen */}
        {status === "waiting" && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6">
            <div className="bg-card rounded-2xl p-6 shadow-card text-center space-y-4">
              <p className="text-muted-foreground text-sm">Scan to join or enter PIN</p>
              <div className="inline-block bg-foreground p-3 rounded-xl">
                <QRCodeSVG value={getGameUrl(pin)} size={180} bgColor="hsl(45, 30%, 95%)" fgColor="hsl(200, 25%, 10%)" />
              </div>
              <div className="font-display text-5xl font-bold tracking-[0.3em] text-primary">{pin}</div>
              <p className="text-muted-foreground text-xs break-all">{getGameUrl(pin)}</p>
            </div>

            <div className="bg-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-secondary" />
                <h2 className="font-display text-xl font-semibold">Players ({players.length})</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                  {players.map(p => (
                    <motion.span key={p.id} initial={{ scale: 0 }} animate={{ scale: 1 }} className="gradient-ocean px-4 py-2 rounded-full font-display font-medium text-sm">
                      {p.name}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {players.length === 0 && <p className="text-muted-foreground text-sm">No players yet...</p>}
              </div>
            </div>

            {players.length >= 1 && (
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <Button onClick={startGame} className="w-full gradient-sunset text-primary-foreground font-display text-lg h-14 rounded-xl shadow-glow" size="lg">
                  <Play className="w-5 h-5 mr-2" /> Start Game
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Active Game - Show Question or Leaderboard */}
        {status === "active" && !showLeaderboard && currentQuestion && (
          <motion.div key={currentQ} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6">
            <div className="bg-card rounded-2xl p-6 shadow-card">
              <div className="flex justify-between items-center mb-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span>Q{currentQ + 1}/{questions.length}</span>
                  <CountdownTimer key={timerKey} seconds={TIMER_SECONDS} onTimeout={nextQuestion} />
                </div>
                <span>{answeredCount}/{players.length} answered</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2 mb-6">
                <div className="gradient-sunset h-2 rounded-full transition-all" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">{currentQuestion.question}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, i) => {
                  const colors = ["gradient-sunset", "gradient-ocean", "bg-accent", "bg-muted"];
                  return (
                    <div key={i} className={`${colors[i]} rounded-xl p-4 font-display font-medium text-lg`}>
                      {String.fromCharCode(65 + i)}. {opt}
                    </div>
                  );
                })}
              </div>
              {currentQuestion.funFact && answeredCount === players.length && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-secondary italic">
                  💡 {currentQuestion.funFact}
                </motion.p>
              )}
            </div>

            <Button onClick={nextQuestion} className="w-full gradient-ocean font-display text-lg h-14 rounded-xl" size="lg">
              <ArrowRight className="w-5 h-5 mr-2" /> Next
            </Button>
          </motion.div>
        )}

        {/* Leaderboard */}
        {(showLeaderboard || status === "finished") && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6">
            <div className="bg-card rounded-2xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-6 justify-center">
                <Trophy className="w-6 h-6 text-primary" />
                <h2 className="font-display text-2xl font-bold">{status === "finished" ? "Final Scores" : "Leaderboard"}</h2>
              </div>
              <div className="space-y-3">
                {leaderboard.map((p, i) => (
                  <motion.div key={p.id} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} className={`flex items-center gap-4 p-4 rounded-xl ${i === 0 ? "gradient-sunset shadow-glow" : i === 1 ? "gradient-ocean" : "bg-muted"}`}>
                    <span className="font-display text-2xl font-bold w-8">{i + 1}</span>
                    <span className="font-display text-lg font-medium flex-1">{p.name}</span>
                    <span className="font-display text-xl font-bold">{p.score}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {status === "finished" ? (
              <Button onClick={() => navigate("/")} className="w-full gradient-sunset text-primary-foreground font-display text-lg h-14 rounded-xl shadow-glow" size="lg">
                <Home className="w-5 h-5 mr-2" /> Back Home
              </Button>
            ) : (
              <Button onClick={continueFromLeaderboard} className="w-full gradient-ocean font-display text-lg h-14 rounded-xl" size="lg">
                <ArrowRight className="w-5 h-5 mr-2" /> Next Round
              </Button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
