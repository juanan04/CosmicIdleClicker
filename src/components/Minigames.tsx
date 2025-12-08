import { useState, useEffect, useRef } from 'react';
import { Star } from 'lucide-react';

interface MinigameProps {
    level: number;
    onComplete: (success: boolean) => void;
}

// --- 1. Star Calibration (Connect Dots) ---
const StarCalibration = ({ level, onComplete }: MinigameProps) => {
    const [stars, setStars] = useState<{ id: number, x: number, y: number }[]>([]);
    const [connected, setConnected] = useState<number[]>([]);
    const [timeLeft, setTimeLeft] = useState(10);
    const containerRef = useRef<HTMLDivElement>(null);

    // Difficulty: More stars
    const starCount = Math.min(10, 5 + Math.floor(level / 5));

    useEffect(() => {
        if (containerRef.current) {
            const width = containerRef.current.clientWidth;
            const height = containerRef.current.clientHeight;
            const newStars: { id: number, x: number, y: number }[] = [];
            // Header takes up top space, so we restrict Y to start from 25% down
            const safeTop = height * 0.25;

            for (let i = 0; i < starCount; i++) {
                newStars.push({
                    id: i,
                    x: Math.random() * (width - 60) + 30,
                    y: Math.random() * (height - safeTop - 60) + safeTop, // Avoid top area
                });
            }
            // Use setTimeout to avoid synchronous state update warning
            setTimeout(() => setStars(newStars), 0);
        }
    }, [starCount]);

    // Timer Logic
    useEffect(() => {
        if (timeLeft <= 0) {
            onComplete(false);
            return;
        }
        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, onComplete]);

    const handleStarClick = (e: React.MouseEvent, id: number) => {
        e.stopPropagation(); // Prevent background click from resetting
        if (id === connected.length) {
            const newConnected = [...connected, id];
            setConnected(newConnected);
            if (newConnected.length === stars.length) setTimeout(() => onComplete(true), 300);
        } else {
            setConnected([]); // Reset on error (wrong star)
        }
    };

    return (
        <div
            className="w-full h-full relative cursor-crosshair"
            ref={containerRef}
            onClick={() => setConnected([])} // Reset on background click
        >
            <div className="absolute top-4 left-0 right-0 text-center pointer-events-none z-10">
                <h2 className="text-2xl font-bold text-cyan-400 uppercase">Star Calibration</h2>
                <p className="text-sm text-cyan-200">Connect {starCount} stars in order</p>
                <div className="text-3xl font-mono font-bold text-white">{timeLeft}s</div>
            </div>
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {connected.map((id, index) => {
                    if (index === 0) return null;
                    const prev = stars[connected[index - 1]];
                    const curr = stars[id];
                    return <line key={id} x1={prev.x} y1={prev.y} x2={curr.x} y2={curr.y} stroke="#22d3ee" strokeWidth="2" />;
                })}
            </svg>
            {stars.map((star, i) => (
                <button
                    key={star.id}
                    style={{ left: star.x, top: star.y }}
                    className={`absolute w-10 h-10 -ml-5 -mt-5 rounded-full flex items-center justify-center transition-all ${connected.includes(star.id) ? 'bg-cyan-500 text-black' : 'bg-slate-800 border border-cyan-400 text-cyan-400'
                        }`}
                    onClick={(e) => handleStarClick(e, star.id)}
                >
                    {connected.includes(star.id) ? <Star className="w-5 h-5" /> : i + 1}
                </button>
            ))}
        </div>
    );
};

// --- 2. Sequence Memory (Simon Says) ---
const SequenceMemory = ({ level, onComplete }: MinigameProps) => {
    const [sequence, setSequence] = useState<number[]>([]);
    const [userSequence, setUserSequence] = useState<number[]>([]);
    const [showing, setShowing] = useState(true);
    const [activeIdx, setActiveIdx] = useState<number | null>(null);
    const [round, setRound] = useState(1);

    // Difficulty: Sequence length
    const maxRounds = Math.min(8, 3 + Math.floor(level / 3));

    useEffect(() => {
        // Generate sequence
        const newSeq = Array.from({ length: maxRounds }, () => Math.floor(Math.random() * 4));
        setSequence(newSeq);
    }, [maxRounds]);

    useEffect(() => {
        if (sequence.length > 0 && showing) {
            let i = 0;
            const interval = setInterval(() => {
                if (i >= round) {
                    clearInterval(interval);
                    setShowing(false);
                    setActiveIdx(null);
                    return;
                }
                setActiveIdx(sequence[i]);
                setTimeout(() => setActiveIdx(null), 400);
                i++;
            }, 800);
            return () => clearInterval(interval);
        }
    }, [sequence, round, showing]);

    const handleBtnClick = (idx: number) => {
        if (showing) return;

        // Visual feedback
        setActiveIdx(idx);
        setTimeout(() => setActiveIdx(null), 200);

        const expected = sequence[userSequence.length];
        if (idx === expected) {
            const newUserSeq = [...userSequence, idx];
            setUserSequence(newUserSeq);
            if (newUserSeq.length === round) {
                if (round === maxRounds) {
                    setTimeout(() => onComplete(true), 500);
                } else {
                    setTimeout(() => {
                        setRound(r => r + 1);
                        setUserSequence([]);
                        setShowing(true);
                    }, 500);
                }
            }
        } else {
            onComplete(false); // Fail immediately
        }
    };

    const colors = ['bg-red-500', 'bg-green-500', 'bg-blue-500', 'bg-yellow-500'];

    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-8">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-purple-400 uppercase">Sequence Memory</h2>
                <p className="text-sm text-purple-200">Round {round} / {maxRounds}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
                {[0, 1, 2, 3].map(i => (
                    <button
                        key={i}
                        className={`w-16 h-16 md:w-24 md:h-24 rounded-xl transition-all ${activeIdx === i ? 'brightness-150 scale-105 shadow-[0_0_30px_white]' : 'opacity-50 hover:opacity-75'
                            } ${colors[i]}`}
                        onClick={() => handleBtnClick(i)}
                    />
                ))}
            </div>
        </div>
    );
};

// --- 3. Frequency Tuning (Stop the Bar) ---
const FrequencyTuning = ({ level, onComplete }: MinigameProps) => {
    const [position, setPosition] = useState(0);
    const [target, setTarget] = useState({ start: 40, width: 20 });
    const [successes, setSuccesses] = useState(0);
    const [paused, setPaused] = useState(false);

    // Use refs for physics state to avoid effect resets and closure staleness
    const physicsRef = useRef({ position: 0, direction: 1 });
    const reqRef = useRef<number | null>(null);

    // Difficulty: Speed and Target Width
    // Reduced speed as requested
    const speed = 0.5 + (level * 0.05);
    const requiredSuccesses = 3;

    useEffect(() => {
        // Randomize target
        const width = Math.max(10, 30 - level * 2);
        const start = Math.random() * (100 - width);
        // Use setTimeout to avoid synchronous state update warning
        setTimeout(() => setTarget({ start, width }), 0);
    }, [successes, level]);

    useEffect(() => {
        if (paused) return;

        const animate = () => {
            const { position: pos, direction: dir } = physicsRef.current;

            let next = pos + dir * speed;
            let nextDir = dir;

            // Bounce logic
            if (next >= 100) {
                next = 100;
                nextDir = -1;
            } else if (next <= 0) {
                next = 0;
                nextDir = 1;
            }

            physicsRef.current = { position: next, direction: nextDir };
            setPosition(next);

            reqRef.current = requestAnimationFrame(animate);
        };

        reqRef.current = requestAnimationFrame(animate);
        return () => {
            if (reqRef.current) cancelAnimationFrame(reqRef.current);
        };
    }, [speed, paused]);

    const handleStop = () => {
        if (paused) return;

        const currentPos = physicsRef.current.position;
        if (currentPos >= target.start && currentPos <= target.start + target.width) {
            setPaused(true);
            setTimeout(() => {
                if (successes + 1 >= requiredSuccesses) {
                    onComplete(true);
                } else {
                    setSuccesses(s => s + 1);
                    setPaused(false);
                }
            }, 500); // 0.5s pause
        } else {
            onComplete(false);
        }
    };

    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-8">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-green-400 uppercase">Frequency Tuning</h2>
                <p className="text-sm text-green-200">Stop the signal in the green zone ({successes}/{requiredSuccesses})</p>
            </div>
            <div className="w-3/4 h-12 bg-gray-800 rounded-full relative overflow-hidden border-2 border-gray-600">
                <div
                    className="absolute top-0 bottom-0 bg-green-500/30 border-x-2 border-green-500"
                    style={{ left: `${target.start}%`, width: `${target.width}%` }}
                />
                <div
                    className="absolute top-0 bottom-0 w-2 bg-white shadow-[0_0_15px_white]"
                    style={{ left: `${position}%` }}
                />
            </div>
            <button
                className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all"
                onClick={handleStop}
            >
                TUNE SIGNAL
            </button>
        </div>
    );
};

// --- Main Component ---
export const MinigameContainer = ({ level, onComplete }: MinigameProps) => {
    const [gameType] = useState<'star' | 'sequence' | 'frequency' | null>(() => {
        const types: ('star' | 'sequence' | 'frequency')[] = ['star', 'sequence', 'frequency'];
        return types[Math.floor(Math.random() * types.length)];
    });

    if (!gameType) return null;

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div className="w-full max-w-2xl aspect-square md:aspect-video bg-slate-900 border-2 border-white/10 rounded-3xl relative overflow-hidden shadow-2xl">
                {gameType === 'star' && <StarCalibration level={level} onComplete={onComplete} />}
                {gameType === 'sequence' && <SequenceMemory level={level} onComplete={onComplete} />}
                {gameType === 'frequency' && <FrequencyTuning level={level} onComplete={onComplete} />}
            </div>
        </div>
    );
};
