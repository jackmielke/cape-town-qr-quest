import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { questions, TIMER_SECONDS } from "@/data/questions";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Trophy, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CountdownTimer from "@/components/CountdownTimer";

interface GameState {
  id: string;
  status: string;
  current_question_index: number;
  show_leaderboard: boolean;
}

interface Player {
  id: string;
  name: string;
  score: number;
}

export default function PlayGame() {
  const { pin } = useParams<{ pin: string }>();
  const [game, setGame] = useState<GameState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [joined, setJoined] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(true);
  const [players, setPlayers] = useState<Player[]>([]);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());
  const [timerKey, setTimerKey] = useState(0);

  // Find game by pin
  useEffect(() => {
    const findGame = async () => {
      if (!pin) return;
      const { data } = await supabase.from("games").select("*").eq("pin", pin).single();
      if (data) {
        setGame(data);
      }
      setLoading(false);
    };
    findGame();
  }, [pin]);

  // Subscribe to game changes
  useEffect(() => {
    if (!game?.id) return;
    const channel = supabase
      .channel(`game-${game.id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "games", filter: `id=eq.${game.id}` }, (payload) => {
        const updated = payload.new as GameState;
        setGame(updated);
        // Reset answer state for new question
        if (updated.current_question_index !== game.current_question_index && !answeredQuestions.has(updated.current_question_index)) {
          setSelectedAnswer(null);
          setAnswered(false);
          setTimerKey(k => k + 1);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [game?.id, game?.current_question_index, answeredQuestions]);

  // Subscribe to players for leaderboard
  useEffect(() => {
    if (!game?.id) return;
    const fetchPlayers = async () => {
      const { data: playersData } = await supabase.from("players").select("*").eq("game_id", game.id);
      if (!playersData) return;
      // Get all answers to compute scores
      const { data: answersData } = await supabase.from("answers").select("*").eq("game_id", game.id);
      const scores = new Map<string, number>();
      answersData?.forEach(a => {
        if (a.is_correct) scores.set(a.player_id, (scores.get(a.player_id) || 0) + 1);
      });
      setPlayers(playersData.map(p => ({ ...p, score: scores.get(p.id) || 0 })).sort((a, b) => b.score - a.score));
    };
    fetchPlayers();
    const channel = supabase
      .channel(`players-lb-${game.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "players", filter: `game_id=eq.${game.id}` }, fetchPlayers)
      .on("postgres_changes", { event: "*", schema: "public", table: "answers", filter: `game_id=eq.${game.id}` }, fetchPlayers)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [game?.id]);

  // Check if already answered current question
  useEffect(() => {
    if (!game || !playerId || game.current_question_index < 0) return;
    if (answeredQuestions.has(game.current_question_index)) {
      setAnswered(true);
    } else {
      setAnswered(false);
      setSelectedAnswer(null);
    }
  }, [game?.current_question_index, playerId, answeredQuestions]);

  const joinGame = async () => {
    if (!game || !playerName.trim()) return;
    const { data } = await supabase
      .from("players")
      .insert({ game_id: game.id, name: playerName.trim() })
      .select()
      .single();
    if (data) {
      setPlayerId(data.id);
      setJoined(true);
    }
  };

  const submitAnswer = useCallback(async (answerIndex: number) => {
    if (!game || !playerId || answered) return;
    setSelectedAnswer(answerIndex);
    setAnswered(true);
    const correct = answerIndex === questions[game.current_question_index].correctAnswer;
    setIsCorrect(correct);
    setAnsweredQuestions(prev => new Set(prev).add(game.current_question_index));

    await supabase.from("answers").insert({
      player_id: playerId,
      game_id: game.id,
      question_index: game.current_question_index,
      selected_answer: answerIndex,
      is_correct: correct,
    });
  }, [game, playerId, answered]);

  const handleTimeout = useCallback(() => {
    if (!game || answered) return;
    // Auto-submit wrong answer (-1) on timeout
    submitAnswer(-1);
  }, [game, answered, submitAnswer]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="bg-card rounded-2xl p-8 shadow-card text-center">
          <h1 className="font-display text-2xl font-bold mb-2">Game not found</h1>
          <p className="text-muted-foreground">Check the PIN and try again</p>
        </div>
      </div>
    );
  }

  const currentQuestion = game.current_question_index >= 0 ? questions[game.current_question_index] : null;
  const optionColors = [
    "gradient-sunset",
    "gradient-ocean", 
    "bg-accent",
    "bg-muted",
  ];

  return (
    <div className="min-h-screen bg-background p-4 flex flex-col">
      <div className="max-w-lg mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-6">
          <h1 className="font-display text-3xl font-bold text-gradient-sunset">Cape Town Trivia</h1>
        </motion.div>

        {/* Join Screen */}
        {!joined && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-card rounded-2xl p-6 shadow-card space-y-4">
            <h2 className="font-display text-xl font-semibold text-center">Join the Game!</h2>
            <p className="text-muted-foreground text-center text-sm">PIN: {pin}</p>
            <Input
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className="font-display text-lg h-14 rounded-xl bg-muted border-none text-center"
              maxLength={20}
              onKeyDown={(e) => e.key === "Enter" && joinGame()}
            />
            <Button onClick={joinGame} disabled={!playerName.trim()} className="w-full gradient-sunset text-primary-foreground font-display text-lg h-14 rounded-xl shadow-glow" size="lg">
              Join Game
            </Button>
          </motion.div>
        )}

        {/* Waiting for game to start */}
        {joined && game.status === "waiting" && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-card rounded-2xl p-8 shadow-card text-center space-y-4 flex-1 flex flex-col items-center justify-center">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
              <Clock className="w-12 h-12 text-secondary mx-auto" />
            </motion.div>
            <h2 className="font-display text-2xl font-bold">You're in!</h2>
            <p className="text-muted-foreground">Waiting for the host to start the game...</p>
          </motion.div>
        )}

        {/* Show Leaderboard */}
        {joined && game.show_leaderboard && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-card rounded-2xl p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 justify-center mb-2">
              <Trophy className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-bold">{game.status === "finished" ? "Final Scores" : "Leaderboard"}</h2>
            </div>
            <div className="space-y-2">
              {players.map((p, i) => (
                <motion.div key={p.id} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}
                  className={`flex items-center gap-3 p-3 rounded-xl ${p.id === playerId ? "gradient-sunset shadow-glow" : i === 0 ? "gradient-ocean" : "bg-muted"}`}>
                  <span className="font-display text-xl font-bold w-7">{i + 1}</span>
                  <span className="font-display font-medium flex-1">{p.name} {p.id === playerId && "⭐"}</span>
                  <span className="font-display text-lg font-bold">{p.score}</span>
                </motion.div>
              ))}
            </div>
            {game.status !== "finished" && <p className="text-center text-muted-foreground text-sm">Waiting for next round...</p>}
          </motion.div>
        )}

        {/* Question */}
        {joined && game.status === "active" && !game.show_leaderboard && currentQuestion && (
          <motion.div key={game.current_question_index} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-4 flex-1 flex flex-col">
            <div className="bg-card rounded-2xl p-5 shadow-card">
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm text-muted-foreground">Q{game.current_question_index + 1}/{questions.length}</p>
                {!answered && <CountdownTimer key={timerKey} seconds={TIMER_SECONDS} onTimeout={handleTimeout} />}
                {answered && <span className="text-sm text-muted-foreground">⏱ Locked in</span>}
              </div>
              <h2 className="font-display text-xl font-bold">{currentQuestion.question}</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 flex-1">
              {currentQuestion.options.map((opt, i) => {
                const isSelected = selectedAnswer === i;
                const showResult = answered;
                const isCorrectOpt = i === currentQuestion.correctAnswer;
                let className = `${optionColors[i]} rounded-xl p-4 font-display font-medium text-lg text-left transition-all`;
                if (showResult && isCorrectOpt) className = "bg-green-600 rounded-xl p-4 font-display font-medium text-lg text-left";
                else if (showResult && isSelected && !isCorrectOpt) className = "bg-destructive rounded-xl p-4 font-display font-medium text-lg text-left opacity-70";
                else if (showResult) className = "bg-muted rounded-xl p-4 font-display font-medium text-lg text-left opacity-50";

                return (
                  <motion.button
                    key={i}
                    whileTap={!answered ? { scale: 0.95 } : {}}
                    onClick={() => submitAnswer(i)}
                    disabled={answered}
                    className={className}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-bold">{String.fromCharCode(65 + i)}</span>
                      <span>{opt}</span>
                      {showResult && isCorrectOpt && <CheckCircle2 className="w-5 h-5 ml-auto" />}
                      {showResult && isSelected && !isCorrectOpt && <XCircle className="w-5 h-5 ml-auto" />}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {answered && (
              <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`rounded-xl p-4 text-center font-display font-medium ${isCorrect ? "bg-green-600/20 text-green-400" : "bg-destructive/20 text-destructive"}`}>
                {isCorrect ? "🎉 Correct!" : "❌ Wrong!"}
                {currentQuestion.funFact && <p className="text-sm text-muted-foreground mt-1 font-body">💡 {currentQuestion.funFact}</p>}
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
