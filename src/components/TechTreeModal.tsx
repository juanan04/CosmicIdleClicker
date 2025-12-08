import React from 'react';
import { UPGRADES } from '../data/upgrades';
import type { Upgrade } from '../data/upgrades';
import { useGameStore } from '../store/gameStore';
import { Lock, CheckCircle, Zap, Brain, Settings, Star } from 'lucide-react';

interface TechTreeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const TechTreeModal: React.FC<TechTreeModalProps> = ({ isOpen, onClose }) => {
    const { upgrades, selectedBranch, selectBranch, respecBranch, activeResearches, startResearch, level } = useGameStore();
    const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);
    const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768);

    React.useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    if (!isOpen) return null;

    // Filter out dangerous upgrades and ensure only normal ones are shown in the tree
    const coreUpgrades = Object.values(UPGRADES).filter(u => u.branch === 'core' && u.type === 'normal');
    const cyberneticUpgrades = Object.values(UPGRADES).filter(u => u.branch === 'cybernetic' && u.type === 'normal');
    const automatedUpgrades = Object.values(UPGRADES).filter(u => u.branch === 'automated' && u.type === 'normal');
    const stellarUpgrades = Object.values(UPGRADES).filter(u => u.branch === 'stellar' && u.type === 'normal');

    const isCoreComplete = coreUpgrades.every(u => upgrades.includes(u.id));

    const renderNode = (upgrade: Upgrade, index: number, allBranchUpgrades: Upgrade[], lockedBranch: boolean) => {
        const isUnlocked = upgrades.includes(upgrade.id);
        const isResearching = activeResearches.some(r => r.id === upgrade.id);

        // Logic for "Fog of War"
        const previousUpgrade = index > 0 ? allBranchUpgrades[index - 1] : null;
        const isPreviousUnlocked = previousUpgrade ? upgrades.includes(previousUpgrade.id) : true;

        // "Hidden" means completely obscured (future tech).
        // "Locked" means visible but not yet researched (next available).

        // Fix: If it's a branch upgrade and no branch is selected, it should be hidden (Fog of War strict).
        // If branch is NOT active (and it's not core), it should be hidden regardless of previous unlocked.

        const isLevelMet = level >= (upgrade.requiredLevel || 1);

        const isVisible = (upgrade.branch === 'core' || !!selectedBranch) && !lockedBranch && isPreviousUnlocked;

        const isHidden = !isVisible && !isUnlocked;

        if (isHidden) {
            return (
                <div key={upgrade.id} className="relative flex flex-col items-center opacity-30 grayscale">
                    <div className="w-12 h-12 rounded-full border-2 border-slate-700 bg-slate-900 flex items-center justify-center z-10">
                        <Lock className="w-5 h-5 text-slate-600" />
                    </div>
                    <div className="mt-2 text-[10px] font-bold text-center max-w-20 leading-tight text-slate-600">
                        ???
                    </div>
                </div>
            );
        }

        const isSelected = selectedNodeId === upgrade.id;

        const handleClick = (e: React.MouseEvent) => {
            e.stopPropagation();

            if (!isMobile) {
                // Desktop: Click always tries to research (Hover handles info)
                if (!isUnlocked && !isResearching && isLevelMet) {
                    startResearch(upgrade.id);
                }
                return;
            }

            // Mobile Logic
            if (isSelected) {
                // Second click: Try to research
                if (!isUnlocked && !isResearching && isLevelMet) {
                    startResearch(upgrade.id);
                    setSelectedNodeId(null); // Deselect after starting
                }
            } else {
                // First click: Select (show info)
                setSelectedNodeId(upgrade.id);
            }
        };

        return (
            <div
                key={upgrade.id}
                className={`relative flex flex-col items-center group ${!isUnlocked && !isResearching ? 'opacity-80' : ''}`}
                onClick={handleClick}
            >
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center z-10 transition-all duration-300 cursor-pointer
              ${isUnlocked
                        ? `bg-cyan-500/20 border-cyan-400 text-cyan-300 ${upgrade.branch === 'core' && isCoreComplete ? 'shadow-[0_0_25px_rgba(34,211,238,0.8)] scale-110 border-cyan-300' : 'shadow-[0_0_15px_rgba(34,211,238,0.4)]'}`
                        : isResearching
                            ? 'bg-yellow-500/20 border-yellow-400 text-yellow-300 animate-pulse'
                            : !isLevelMet
                                ? 'bg-red-900/20 border-red-500/50 cursor-not-allowed grayscale'
                                : isSelected
                                    ? 'bg-slate-600 border-cyan-400 scale-110 shadow-[0_0_15px_rgba(34,211,238,0.3)] text-white'
                                    : 'bg-slate-700 border-slate-500 text-white hover:border-cyan-400 hover:scale-110'
                    }`}
                >
                    {isUnlocked ? <CheckCircle className="w-6 h-6" /> : isResearching ? <Zap className="w-5 h-5" /> : !isLevelMet ? <div className="flex flex-col items-center"><Lock className="w-3 h-3 text-red-400" /><span className="text-[8px] font-bold text-red-400">Lvl {upgrade.requiredLevel}</span></div> : <Lock className="w-5 h-5" />}
                </div>
                <div className="mt-2 text-[10px] font-bold text-center max-w-20 leading-tight text-slate-300 select-none">
                    {upgrade.name}
                </div>

                {/* Tooltip */}
                <div className={`absolute top-full mt-2 w-48 bg-slate-900 border border-white/10 p-3 rounded-lg text-xs z-50 shadow-xl pointer-events-none transition-opacity duration-200 ${isSelected ? 'opacity-100 visible' : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible'}`}>
                    <div className="font-bold text-cyan-300 mb-1">{upgrade.name}</div>
                    <div className="text-slate-400 mb-2">{upgrade.description}</div>
                    <div className="text-green-400 border-t border-white/10 pt-1">{upgrade.effectDescription}</div>
                    {!isUnlocked && !isResearching && (
                        <div className="text-yellow-500 mt-2 font-mono text-[10px] flex justify-between">
                            <span>Cost:</span>
                            <span>{upgrade.cost.toLocaleString()}</span>
                        </div>
                    )}
                    <div className="text-[9px] text-slate-500 mt-1 italic text-center">
                        {isSelected ? 'Click again to research' : 'Click to select'}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
            <div className="bg-slate-900/90 border border-cyan-500/30 w-[95vw] max-w-5xl h-[90vh] rounded-3xl shadow-2xl relative overflow-hidden flex flex-col">

                {/* Header */}
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/20 z-20 relative">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-cyan-500/20 rounded-lg">
                            <Zap className="w-6 h-6 text-cyan-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-wider uppercase">Tech Tree</h2>
                            <p className="text-xs text-cyan-400/70 font-mono">System Visualization</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors cursor-pointer">
                        Close
                    </button>
                </div>

                {/* Content */}
                <div
                    className="flex-1 overflow-y-auto p-8 relative custom-scrollbar"
                    onClick={() => setSelectedNodeId(null)} // Deselect on background click
                >
                    {/* Background Grid */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.03)_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />

                    <div className="flex flex-col items-center gap-16 relative z-10">

                        {/* CORE SECTION */}
                        <div className="flex flex-col items-center gap-4">
                            <h3 className={`font-bold uppercase tracking-widest text-sm border-b pb-1 transition-all duration-500 ${isCoreComplete ? 'text-cyan-300 border-cyan-400 shadow-[0_10px_20px_-10px_rgba(34,211,238,0.5)]' : 'text-cyan-400 border-cyan-500/30'}`}>
                                Core Systems
                            </h3>
                            <div className="flex gap-4 md:gap-8 relative flex-wrap justify-center">
                                {coreUpgrades.map((u, idx) => renderNode(u, idx, coreUpgrades, false))}
                            </div>
                        </div>

                        {/* BRANCH SPLIT */}
                        <div className="w-full max-w-4xl border-t-2 border-dashed border-white/10 relative">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900 px-4 text-slate-500 text-xs uppercase font-bold">
                                Specialization
                            </div>
                        </div>

                        {/* BRANCHES */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">

                            {/* Cybernetic Branch */}
                            <div className={`flex flex-col items-center gap-6 p-6 rounded-2xl border transition-all duration-500 ${selectedBranch === 'cybernetic' ? 'bg-pink-900/10 border-pink-500/50 shadow-[0_0_30px_rgba(236,72,153,0.1)]' : 'bg-transparent border-transparent opacity-60 hover:opacity-100'}`}>
                                <div className="group/header flex flex-col items-center text-center gap-2 relative">
                                    <Brain className={`w-8 h-8 ${selectedBranch === 'cybernetic' ? 'text-pink-400' : 'text-slate-600'}`} />
                                    <h4 className={`font-bold uppercase ${selectedBranch === 'cybernetic' ? 'text-pink-400' : 'text-slate-500'}`}>Cybernetics</h4>

                                    {/* Specialization Tooltip */}
                                    {!selectedBranch && (
                                        <div className="absolute top-full mt-2 hidden group-hover/header:block w-56 bg-slate-950 border border-pink-500/30 p-3 rounded-lg text-xs z-50 shadow-xl text-left pointer-events-none">
                                            <div className="font-bold text-pink-400 mb-1">Cybernetic Specialization</div>
                                            <p className="text-slate-400">Improves manual click efficiency and direct interaction.</p>
                                            <ul className="mt-2 list-disc list-inside text-pink-300/80">
                                                <li>+Critical Clicks</li>
                                                <li>+Click Multipliers</li>
                                            </ul>
                                        </div>
                                    )}

                                    {!selectedBranch && isCoreComplete && (
                                        <button
                                            onClick={() => selectBranch('cybernetic')}
                                            className="mt-2 px-4 py-1 rounded bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold shadow-lg shadow-pink-900/20 cursor-pointer"
                                        >
                                            Select
                                        </button>
                                    )}
                                </div>
                                <div className="flex flex-col gap-8 items-center relative">
                                    {selectedBranch && selectedBranch !== 'cybernetic' && <div className="absolute inset-0 bg-black/50 z-20 backdrop-blur-[1px] flex items-center justify-center text-xs text-slate-400 font-mono uppercase">Locked</div>}
                                    {cyberneticUpgrades.map((u, idx) => renderNode(u, idx, cyberneticUpgrades, selectedBranch !== 'cybernetic' && selectedBranch !== null))}
                                </div>
                            </div>

                            {/* Automated Branch */}
                            <div className={`flex flex-col items-center gap-6 p-6 rounded-2xl border transition-all duration-500 ${selectedBranch === 'automated' ? 'bg-blue-900/10 border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.1)]' : 'bg-transparent border-transparent opacity-60 hover:opacity-100'}`}>
                                <div className="group/header flex flex-col items-center text-center gap-2 relative">
                                    <Settings className={`w-8 h-8 ${selectedBranch === 'automated' ? 'text-blue-400' : 'text-slate-600'}`} />
                                    <h4 className={`font-bold uppercase ${selectedBranch === 'automated' ? 'text-blue-400' : 'text-slate-500'}`}>Automation</h4>

                                    {/* Specialization Tooltip */}
                                    {!selectedBranch && (
                                        <div className="absolute top-full mt-2 hidden group-hover/header:block w-56 bg-slate-950 border border-blue-500/30 p-3 rounded-lg text-xs z-50 shadow-xl text-left pointer-events-none">
                                            <div className="font-bold text-blue-400 mb-1">Automation Specialization</div>
                                            <p className="text-slate-400">Maximizes passive production of your structures.</p>
                                            <ul className="mt-2 list-disc list-inside text-blue-300/80">
                                                <li>+Structure Production</li>
                                                <li>+Energy Efficiency</li>
                                            </ul>
                                        </div>
                                    )}

                                    {!selectedBranch && isCoreComplete && (
                                        <button
                                            onClick={() => selectBranch('automated')}
                                            className="mt-2 px-4 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-900/20 cursor-pointer"
                                        >
                                            Select
                                        </button>
                                    )}
                                </div>
                                <div className="flex flex-col gap-8 items-center relative">
                                    {selectedBranch && selectedBranch !== 'automated' && <div className="absolute inset-0 bg-black/50 z-20 backdrop-blur-[1px] flex items-center justify-center text-xs text-slate-400 font-mono uppercase">Locked</div>}
                                    {automatedUpgrades.map((u, idx) => renderNode(u, idx, automatedUpgrades, selectedBranch !== 'automated' && selectedBranch !== null))}
                                </div>
                            </div>

                            {/* Stellar Branch */}
                            <div className={`flex flex-col items-center gap-6 p-6 rounded-2xl border transition-all duration-500 ${selectedBranch === 'stellar' ? 'bg-yellow-900/10 border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.1)]' : 'bg-transparent border-transparent opacity-60 hover:opacity-100'}`}>
                                <div className="group/header flex flex-col items-center text-center gap-2 relative">
                                    <Star className={`w-8 h-8 ${selectedBranch === 'stellar' ? 'text-yellow-400' : 'text-slate-600'}`} />
                                    <h4 className={`font-bold uppercase ${selectedBranch === 'stellar' ? 'text-yellow-400' : 'text-slate-500'}`}>Stellar</h4>

                                    {/* Specialization Tooltip */}
                                    {!selectedBranch && (
                                        <div className="absolute top-full mt-2 hidden group-hover/header:block w-56 bg-slate-950 border border-yellow-500/30 p-3 rounded-lg text-xs z-50 shadow-xl text-left pointer-events-none">
                                            <div className="font-bold text-yellow-400 mb-1">Stellar Specialization</div>
                                            <p className="text-slate-400">Boosts exploration and cosmic events.</p>
                                            <ul className="mt-2 list-disc list-inside text-yellow-300/80">
                                                <li>+Event Frequency</li>
                                                <li>+Dark Matter Rewards</li>
                                            </ul>
                                        </div>
                                    )}

                                    {!selectedBranch && isCoreComplete && (
                                        <button
                                            onClick={() => selectBranch('stellar')}
                                            className="mt-2 px-4 py-1 rounded bg-yellow-600 hover:bg-yellow-500 text-white text-xs font-bold shadow-lg shadow-yellow-900/20 cursor-pointer"
                                        >
                                            Select
                                        </button>
                                    )}
                                </div>
                                <div className="flex flex-col gap-8 items-center relative">
                                    {selectedBranch && selectedBranch !== 'stellar' && <div className="absolute inset-0 bg-black/50 z-20 backdrop-blur-[1px] flex items-center justify-center text-xs text-slate-400 font-mono uppercase">Locked</div>}
                                    {stellarUpgrades.map((u, idx) => renderNode(u, idx, stellarUpgrades, selectedBranch !== 'stellar' && selectedBranch !== null))}
                                </div>
                            </div>

                        </div>

                        {/* Respec Button */}
                        {selectedBranch && (
                            <div className="mt-8">
                                <button
                                    onClick={() => {
                                        if (confirm('Are you sure? You will lose all upgrades in this branch and have to research them again.')) {
                                            respecBranch();
                                        }
                                    }}
                                    className="text-red-400 hover:text-red-300 text-sm underline hover:no-underline flex items-center gap-2 cursor-pointer"
                                >
                                    <Settings className="w-4 h-4" /> Reset Specialization (Respec)
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};
