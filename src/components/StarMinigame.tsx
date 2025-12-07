import { useState, useEffect, useRef } from 'react';
import { Star } from 'lucide-react';

interface Point {
    id: number;
    x: number;
    y: number;
}

interface StarMinigameProps {
    onComplete: (success: boolean) => void;
}

export const StarMinigame = ({ onComplete }: StarMinigameProps) => {
    const [stars, setStars] = useState<Point[]>([]);
    const [connected, setConnected] = useState<number[]>([]);
    const [timeLeft, setTimeLeft] = useState(15); // 15 seconds to solve
    const containerRef = useRef<HTMLDivElement>(null);

    // Initialize Stars
    useEffect(() => {
        if (containerRef.current) {
            const width = containerRef.current.clientWidth;
            const height = containerRef.current.clientHeight;
            const newStars: Point[] = [];

            for (let i = 0; i < 6; i++) {
                newStars.push({
                    id: i,
                    x: Math.random() * (width - 60) + 30,
                    y: Math.random() * (height - 60) + 30,
                });
            }
            // Sort by X to make it flow left-to-right loosely, or just random? 
            // Let's keep random but maybe ensure they aren't too close.
            setStars(newStars);
        }
    }, []);

    // Timer
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    onComplete(false); // Time out
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [onComplete]);

    const handleStarClick = (id: number) => {
        const nextExpected = connected.length;
        if (id === nextExpected) {
            const newConnected = [...connected, id];
            setConnected(newConnected);

            if (newConnected.length === stars.length) {
                setTimeout(() => onComplete(true), 500); // Win!
            }
        } else {
            // Wrong star clicked - maybe penalty or just ignore?
            // Let's reset connections for punishment
            setConnected([]);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md">
            <div className="w-full max-w-2xl aspect-video bg-slate-900 border-2 border-cyan-500/50 rounded-3xl relative overflow-hidden shadow-[0_0_50px_rgba(0,240,255,0.2)]">

                {/* Header */}
                <div className="absolute top-4 left-0 right-0 text-center pointer-events-none">
                    <h2 className="text-2xl font-bold text-cyan-400 uppercase tracking-widest animate-pulse">Calibración Estelar</h2>
                    <p className="text-sm text-cyan-200/70">Conecta las estrellas en orden (1 → 6)</p>
                    <div className="mt-2 text-3xl font-mono font-bold text-white">{timeLeft}s</div>
                </div>

                {/* Game Area */}
                <div ref={containerRef} className="w-full h-full relative">
                    {/* SVG Lines */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {connected.map((id, index) => {
                            if (index === 0) return null;
                            const prev = stars.find(s => s.id === connected[index - 1]);
                            const curr = stars.find(s => s.id === id);
                            if (!prev || !curr) return null;
                            return (
                                <line
                                    key={id}
                                    x1={prev.x} y1={prev.y}
                                    x2={curr.x} y2={curr.y}
                                    stroke="#22d3ee"
                                    strokeWidth="2"
                                    strokeDasharray="5,5"
                                    className="animate-pulse"
                                />
                            );
                        })}
                    </svg>

                    {/* Stars */}
                    {stars.map((star, index) => {
                        const isConnected = connected.includes(star.id);
                        const isNext = connected.length === star.id;

                        return (
                            <button
                                key={star.id}
                                style={{ left: star.x, top: star.y }}
                                className={`absolute w-12 h-12 -ml-6 -mt-6 rounded-full flex items-center justify-center transition-all duration-300 ${isConnected
                                        ? 'bg-cyan-500 text-black scale-110 shadow-[0_0_20px_#22d3ee]'
                                        : isNext
                                            ? 'bg-slate-800 border-2 border-cyan-400 text-cyan-400 hover:scale-110 animate-bounce-slow'
                                            : 'bg-slate-800/50 border border-white/20 text-gray-500'
                                    }`}
                                onClick={() => handleStarClick(star.id)}
                            >
                                {isConnected ? <Star className="w-6 h-6 fill-black" /> : <span className="font-mono font-bold">{index + 1}</span>}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
