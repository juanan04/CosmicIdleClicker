import React from 'react';
import { Book, X, Zap, Database, Brain, Star, AlertTriangle } from 'lucide-react';

interface HelpModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[80vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">

                {/* Header */}
                <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-950">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/20 rounded-lg">
                            <Book className="w-6 h-6 text-indigo-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Game Manual</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                    >
                        <X className="w-6 h-6 text-slate-400 hover:text-white" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">

                    {/* Section 1: Basics */}
                    <section>
                        <h3 className="flex items-center gap-2 text-xl font-bold text-cyan-400 mb-4">
                            <Zap className="w-5 h-5" /> Basics
                        </h3>
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-3 text-slate-300 text-sm leading-relaxed">
                            <p>
                                Welcome to <strong className="text-white">Cosmic Idle Clicker</strong>. Your goal is to harvest energy from the cosmos and build a galactic empire.
                            </p>
                            <ul className="list-disc list-inside space-y-1 ml-2">
                                <li><strong>Energy:</strong> The primary currency. Used to buy structures and research.</li>
                                <li><strong>Click:</strong> Click anywhere in the universe (center screen) to generate energy manually.</li>
                                <li><strong>Structures:</strong> Buildings that generate energy automatically over time (Idle production).</li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 2: Research */}
                    <section>
                        <h3 className="flex items-center gap-2 text-xl font-bold text-blue-400 mb-4">
                            <Brain className="w-5 h-5" /> Research & Tech Tree
                        </h3>
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-3 text-slate-300 text-sm leading-relaxed">
                            <p>
                                Unlock new technologies to boost your production. Access the <strong>Tech Tree</strong> to choose your path.
                            </p>
                            <ul className="list-disc list-inside space-y-1 ml-2">
                                <li><strong>Core Tech:</strong> Essential upgrades for everyone.</li>
                                <li><strong>Specializations:</strong> At a certain point, you must choose a path:
                                    <ul className="list-disc list-inside ml-6 mt-1 text-slate-400">
                                        <li><span className="text-pink-400">Cybernetic:</span> Active play, clicking, critical hits.</li>
                                        <li><span className="text-blue-400">Automation:</span> Passive play, structure efficiency.</li>
                                        <li><span className="text-yellow-400">Stellar:</span> Exploration and random events.</li>
                                    </ul>
                                </li>
                                <li><strong>Level Requirements:</strong> Some research requires a minimum Player Level.</li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 3: Dark Matter */}
                    <section>
                        <h3 className="flex items-center gap-2 text-xl font-bold text-purple-400 mb-4">
                            <Database className="w-5 h-5" /> Dark Matter (Prestige)
                        </h3>
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-3 text-slate-300 text-sm leading-relaxed">
                            <p>
                                <strong>Dark Matter</strong> is a premium currency earned by resetting your progress (Prestige).
                            </p>
                            <p>
                                When you reset, you lose all energy and structures, but keep your Dark Matter. Use it to buy permanent upgrades in the <strong>Dark Matter Market</strong> that persist across resets.
                            </p>
                        </div>
                    </section>

                    {/* Section 4: Dangerous Research */}
                    <section>
                        <h3 className="flex items-center gap-2 text-xl font-bold text-red-400 mb-4">
                            <AlertTriangle className="w-5 h-5" /> Dangerous Research
                        </h3>
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-red-900/30 space-y-3 text-slate-300 text-sm leading-relaxed">
                            <p>
                                High-risk, high-reward technologies marked with a <span className="text-red-400">Skull</span>.
                            </p>
                            <p>
                                They offer massive temporary boosts but have a chance to <strong>FAIL</strong>. A failure can cause catastrophic losses (Energy, Structures, etc.). Research at your own risk!
                            </p>
                        </div>
                    </section>

                    {/* Section 5: Events */}
                    <section>
                        <h3 className="flex items-center gap-2 text-xl font-bold text-yellow-400 mb-4">
                            <Star className="w-5 h-5" /> Cosmic Events
                        </h3>
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-3 text-slate-300 text-sm leading-relaxed">
                            <p>
                                Random anomalies will appear in the universe. Click them before they vanish!
                            </p>
                            <p>
                                You will need to solve a quick <strong>Calibration Minigame</strong> to stabilize the anomaly and claim the reward. Rewards include massive energy bursts, production multipliers, or Dark Matter.
                            </p>
                        </div>
                    </section>

                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-700 bg-slate-950 text-center text-xs text-slate-500">
                    Cosmic Idle Clicker v1.0
                </div>
            </div>
        </div>
    );
};
