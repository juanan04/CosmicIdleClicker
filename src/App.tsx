import { useMemo, useState, useEffect, useCallback } from 'react';
import { useGameStore } from './store/gameStore';
import { useGameLoop } from './hooks/useGameLoop';
import { UPGRADES, DM_UPGRADES } from './data/upgrades';
import { Satellite, Radio, Rocket, Moon, Factory, Sun, Zap, Atom, Orbit, CheckCircle, AlertTriangle, Skull, ShoppingCart, X, Book, Coffee } from 'lucide-react';
import { MinigameContainer } from './components/Minigames';
import { TechTreeModal } from './components/TechTreeModal';
import { HelpModal } from './components/HelpModal';
import './styles/game.css';

// Icon Mapping
const ICON_MAP: Record<string, any> = {
    'Satellite': Satellite,
    'Radio': Radio,
    'Rocket': Rocket,
    'Moon': Moon,
    'Factory': Factory,
    'Orbit': Orbit,
    'Sun': Sun,
};

// Simple Particle System Component
const ClickFeedback = ({ x, y, value }: { x: number; y: number; value: number }) => {
    return (
        <div className="floating-number" style={{ left: x, top: y }}>
            +{value}
        </div>
    );
};

// Notification Toast Component
const NotificationToast = ({ notification, onDismiss }: { notification: any, onDismiss: (id: number) => void }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss(notification.id);
        }, 5000);
        return () => clearTimeout(timer);
    }, [notification.id, onDismiss]);

    const isError = notification.type === 'error';

    return (
        <div className={`bg-gray-900 border ${isError ? 'border-red-500/50' : 'border-green-500/50'} text-white p-4 rounded-lg shadow-lg flex items-center gap-3 animate-slide-in`}>
            {isError ? <AlertTriangle className="text-red-400 w-6 h-6" /> : <CheckCircle className="text-green-400 w-6 h-6" />}
            <div>
                <h4 className="font-bold text-sm">{isError ? 'Critical Failure!' : 'Research Completed!'}</h4>
                <p className="text-xs text-gray-300">{notification.message.replace('Research Completed: ', '').replace('CRITICAL FAILURE: ', '')}</p>
            </div>
        </div>
    );
};

// Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-gray-900 border border-white/10 rounded-2xl w-[95%] max-w-lg shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <h2 className="text-xl font-bold text-white uppercase tracking-widest">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors cursor-pointer">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {children}
                </div>
            </div>
        </div>
    );
};

function App() {
    useGameLoop();

    const { resources, addEnergy, structures, buyStructure, reset, upgrades, activeResearches, startResearch, notifications, dismissNotification, totalEnergyProduced, darkMatterUpgrades, buyDarkMatterUpgrade, activeEvent, spawnEvent, completeEventMinigame, level, xp, xpToNextLevel, selectedBranch } = useGameStore();
    const [clicks, setClicks] = useState<{ id: number; x: number; y: number; value: number }[]>([]);
    const [activeTab, setActiveTab] = useState<'structures' | 'tech'>('structures');
    const [isSheetExpanded, setIsSheetExpanded] = useState(false);
    const [now, setNow] = useState(() => Date.now());

    // Modals
    const [showPrestigeModal, setShowPrestigeModal] = useState(false);
    const [showDMModal, setShowDMModal] = useState(false);
    const [showMinigame, setShowMinigame] = useState(false);
    const [showTechTree, setShowTechTree] = useState(false);
    const [showHelp, setShowHelp] = useState(false);

    // Event Scheduler (Every 2-5 mins)
    useEffect(() => {
        const scheduleNextEvent = () => {
            const delay = Math.random() * (5 - 2) * 60 * 1000 + 2 * 60 * 1000; // 2-5 mins
            return setTimeout(() => {
                spawnEvent();
                scheduleNextEvent();
            }, delay);
        };

        const timer = scheduleNextEvent();
        return () => clearTimeout(timer);
    }, [spawnEvent]);

    // Update time for progress bars
    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(interval);
    }, []);

    // Generate stars background
    useEffect(() => {
        const container = document.getElementById('stars-container');
        if (container && container.childElementCount === 0) {
            for (let i = 0; i < 100; i++) {
                const star = document.createElement('div');
                star.className = 'star';
                star.style.left = `${Math.random() * 100}%`;
                star.style.top = `${Math.random() * 100}%`;
                star.style.width = `${Math.random() * 3}px`;
                star.style.height = star.style.width;
                star.style.setProperty('--duration', `${Math.random() * 3 + 2}s`);
                star.style.setProperty('--opacity', `${Math.random() * 0.7 + 0.3}`);
                container.appendChild(star);
            }
        }
    }, []);

    const handleClick = (e: React.MouseEvent) => {
        const clickPowerLevel = darkMatterUpgrades['dm-click-power'] || 0;
        const clickMultiplier = 1 + clickPowerLevel; // +100% per level
        const clickValue = 1 * clickMultiplier;
        addEnergy(clickValue);

        // Add particle
        const newClick = { id: Date.now(), x: e.clientX, y: e.clientY, value: clickValue };
        setClicks(prev => [...prev, newClick]);

        // Cleanup particle
        setTimeout(() => {
            setClicks(prev => prev.filter(c => c.id !== newClick.id));
        }, 1000);
    };

    // Calculate EPS
    const eps = useMemo(() => {
        let production = 0;
        Object.values(structures).forEach((structure) => {
            let structureProduction = structure.baseProduction * structure.count;

            // Apply upgrades (Logic duplicated for display, ensure sync with store)
            if (structure.id === 'satelite-orbital' && upgrades.includes('tech-panels')) structureProduction *= 2;
            if (structure.id === 'colonia-lunar' && upgrades.includes('tech-mining')) structureProduction *= 2;
            if (structure.id === 'fabrica-orbital' && upgrades.includes('tech-nano')) structureProduction *= 2;

            production += structureProduction;
        });

        if (upgrades.includes('tech-fusion')) production *= 1.5;
        if (upgrades.includes('danger-overclock')) production *= 2;
        if (upgrades.includes('danger-ai')) production *= 3;
        if (upgrades.includes('danger-wormhole')) production *= 10;

        // DM Efficiency
        const efficiencyLevel = darkMatterUpgrades['dm-efficiency'] || 0;
        production *= (1 + (efficiencyLevel * 0.05));

        const darkMatterMultiplier = 1 + (resources.darkMatter * 0.1);
        return production * darkMatterMultiplier;
    }, [structures, upgrades, resources.darkMatter, darkMatterUpgrades]);

    const earnedDarkMatter = Math.floor(totalEnergyProduced / 2500000);

    const handleMinigameComplete = useCallback((success: boolean) => {
        completeEventMinigame(success);
        setShowMinigame(false);
    }, [completeEventMinigame]);

    return (
        <div className="h-dvh flex flex-col p-2 md:p-8 relative overflow-hidden font-sans text-white selection:bg-cyan-500 selection:text-black">
            <div id="stars-container" className="stars"></div>

            {/* Notifications */}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
                {notifications.map(n => (
                    <NotificationToast key={n.id} notification={n} onDismiss={dismissNotification} />
                ))}
            </div>

            {/* Floating Click Numbers */}
            {clicks.map(click => (
                <ClickFeedback key={click.id} x={click.x} y={click.y} value={click.value} />
            ))}

            {/* Minigame */}
            {showMinigame && (
                <MinigameContainer level={level} onComplete={handleMinigameComplete} />
            )}

            {/* Active Effects Indicator (Merged) */}
            <div className="fixed top-24 right-4 z-40 flex flex-col gap-2 pointer-events-none">
                {/* Event Buffs */}
                {activeEvent && activeEvent.bonusActive && (
                    <div className="bg-cyan-500/20 border border-cyan-400 text-cyan-100 px-4 py-2 rounded-lg shadow-[0_0_20px_rgba(34,211,238,0.3)] flex items-center gap-2 animate-pulse-slow">
                        <Zap className="w-5 h-5 text-cyan-300" />
                        <div>
                            <div className="text-xs font-bold uppercase">{activeEvent.type.replace('_', ' ')}</div>
                            <div className="text-xs font-mono">
                                {Math.ceil((activeEvent.bonusExpiresAt! - now) / 1000)}s remaining
                            </div>
                        </div>
                    </div>
                )}

                {/* Research Buffs */}
                {useGameStore(state => state.activeBuffs).map(buff => {
                    const upgrade = UPGRADES[buff.upgradeId];
                    const timeLeft = Math.max(0, Math.ceil((buff.expiresAt - now) / 1000));
                    if (timeLeft <= 0) return null;

                    return (
                        <div key={buff.upgradeId} className="bg-red-500/20 border border-red-400 text-red-100 px-4 py-2 rounded-lg shadow-[0_0_20px_rgba(248,113,113,0.3)] flex items-center gap-2 animate-pulse-slow">
                            <Skull className="w-5 h-5 text-red-300" />
                            <div>
                                <div className="text-xs font-bold uppercase">{upgrade.name}</div>
                                <div className="text-xs font-mono">{timeLeft}s remaining</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Modals */}
            <Modal isOpen={showPrestigeModal} onClose={() => setShowPrestigeModal(false)} title="Universal Prestige">
                <div className="space-y-6 text-center">
                    <Orbit className="w-16 h-16 text-purple-500 mx-auto animate-spin-slow" />
                    <p className="text-gray-300">
                        Resetting the universe will wipe all current Energy, Structures, and Research.
                        In exchange, you will gain <span className="text-purple-400 font-bold">Dark Matter</span> based on your total lifetime production.
                    </p>
                    <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-xl">
                        <div className="text-sm text-purple-300 uppercase tracking-widest mb-1">You Gain</div>
                        <div className="text-4xl font-mono font-bold text-purple-400">+{earnedDarkMatter.toLocaleString()}</div>
                        <div className="text-xs text-purple-500 mt-1">Dark Matter</div>
                    </div>
                    <p className="text-sm text-gray-400">
                        Each unit of Dark Matter increases global production by <span className="text-green-400">+10%</span>.
                        You can also spend it in the Dark Matter Market for permanent upgrades.
                    </p>
                    <div className="flex gap-4 justify-center mt-4">
                        <button onClick={() => setShowPrestigeModal(false)} className="px-6 py-2 rounded-lg border border-white/10 hover:bg-white/5 transition-colors cursor-pointer">Cancel</button>
                        <button
                            onClick={() => { reset(); setShowPrestigeModal(false); }}
                            className="px-6 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] transition-all cursor-pointer"
                        >
                            Confirm Reset
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={showDMModal} onClose={() => setShowDMModal(false)} title="Dark Matter Market">
                <div className="space-y-6">
                    <div className="flex justify-between items-center bg-linear-to-r from-purple-900/40 to-black p-6 rounded-2xl border border-purple-500/30 shadow-[0_0_30px_rgba(147,51,234,0.1)]">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-500/20 rounded-xl border border-purple-500/30">
                                <Orbit className="w-8 h-8 text-purple-400 animate-spin-slow" />
                            </div>
                            <div>
                                <span className="text-purple-300 text-sm uppercase tracking-widest font-bold">Available Balance</span>
                                <div className="text-3xl font-mono font-bold text-white drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">
                                    {resources.darkMatter.toLocaleString()} <span className="text-lg text-purple-500">DM</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.values(DM_UPGRADES).map(upgrade => {
                            const currentLevel = darkMatterUpgrades[upgrade.id] || 0;
                            const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));
                            const canAfford = resources.darkMatter >= cost;

                            return (
                                <button
                                    key={upgrade.id}
                                    onClick={() => canAfford && buyDarkMatterUpgrade(upgrade.id)}
                                    disabled={!canAfford}
                                    className={`relative group p-5 rounded-2xl border text-left transition-all duration-300 overflow-hidden cursor-pointer ${canAfford
                                        ? 'bg-slate-900/80 border-purple-500/30 hover:border-purple-400 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)] hover:-translate-y-1'
                                        : 'bg-black/40 border-white/5 opacity-60 cursor-not-allowed'
                                        }`}
                                >
                                    {/* Background Gradient Effect */}
                                    <div className="absolute inset-0 bg-linear-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                    <div className="relative z-10">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className={`font-bold text-lg ${canAfford ? 'text-purple-300 group-hover:text-purple-200' : 'text-slate-500'}`}>
                                                {upgrade.name}
                                            </h4>
                                            <span className="text-xs font-mono bg-black/50 px-2 py-1 rounded text-purple-400 border border-purple-500/20">
                                                Lvl {currentLevel}
                                            </span>
                                        </div>

                                        <p className="text-xs text-slate-400 mb-4 h-8 leading-tight">{upgrade.description}</p>

                                        <div className="flex justify-between items-end border-t border-white/5 pt-3">
                                            <div className="text-xs text-green-400 font-bold">
                                                {upgrade.effectDescription}
                                            </div>
                                            <div className={`font-mono font-bold text-sm ${canAfford ? 'text-white' : 'text-red-400'}`}>
                                                {cost.toLocaleString()} DM
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </Modal>

            {/* Header (Minimal) */}
            <header className="flex justify-between items-center mb-8 z-10">
                <div className="flex items-center gap-2 md:gap-4">
                    <div className="flex items-center gap-2">
                        <Atom className="text-cyan-400 w-6 h-6 md:w-8 md:h-8 animate-spin-slow" />
                        <h1 className="text-xl md:text-2xl font-bold tracking-widest uppercase neon-text hidden sm:block">Cosmic Idle</h1>
                    </div>

                    {/* Level / XP */}
                    <div className="flex flex-col gap-1 w-24 md:w-48">
                        <div className="flex justify-between text-[10px] md:text-xs font-bold text-cyan-300">
                            <span>Lvl {level}</span>
                            <span>{Math.floor((xp / xpToNextLevel) * 100)}%</span>
                        </div>
                        <div className="w-full h-1.5 md:h-2 bg-black/50 rounded-full overflow-hidden border border-cyan-500/30">
                            <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${(xp / xpToNextLevel) * 100}%` }} />
                        </div>
                    </div>
                </div>

                {/* Anomaly Notification (Centered) */}
                <div className="flex-1 flex justify-center">
                    {activeEvent && !activeEvent.bonusActive && (
                        <button
                            onClick={() => setShowMinigame(true)}
                            className="bg-red-500/20 border-2 border-red-400 text-red-100 p-3 md:px-8 md:py-3 rounded-full shadow-[0_0_40px_rgba(248,113,113,0.6)] hover:scale-105 transition-transform flex items-center gap-2 md:gap-3 animate-bounce-slow cursor-pointer"
                        >
                            <AlertTriangle className="w-6 h-6 md:w-8 md:h-8 animate-pulse" />
                            <div className="hidden md:flex flex-col items-start">
                                <span className="text-sm font-bold uppercase tracking-widest">ANOMALY DETECTED!</span>
                                <span className="text-[10px] text-red-300">Click to investigate</span>
                            </div>
                        </button>
                    )}
                </div>

                {/* Dark Matter Controls */}
                <div className="flex items-center gap-2 md:gap-3 justify-end w-auto md:w-1/4">
                    {/* DM Market Button */}
                    {(resources.darkMatter > 0 || Object.keys(darkMatterUpgrades).length > 0) && (
                        <button
                            onClick={() => setShowDMModal(true)}
                            className="p-2 rounded-full bg-purple-900/20 border border-purple-500/30 text-purple-400 hover:bg-purple-900/40 hover:text-purple-300 transition-colors cursor-pointer"
                            title="Dark Matter Market"
                        >
                            <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
                        </button>
                    )}

                    <div className="flex items-center gap-2 md:gap-3 bg-black/40 px-3 py-1 md:px-4 md:py-2 rounded-full border border-purple-500/30">
                        <Orbit className="text-purple-400 w-4 h-4 md:w-5 md:h-5" />
                        <span className="font-mono font-bold text-sm md:text-base text-purple-200">{resources.darkMatter.toLocaleString()}</span>
                        {earnedDarkMatter > 0 ? (
                            <button
                                onClick={() => setShowPrestigeModal(true)}
                                className="ml-1 md:ml-2 text-[10px] md:text-xs bg-purple-600/20 hover:bg-purple-600/50 text-purple-300 px-2 py-1 rounded transition-colors cursor-pointer"
                            >
                                Prestige
                            </button>
                        ) : null}
                    </div>
                </div>
            </header>

            <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 h-full overflow-hidden">

                {/* LEFT COLUMN: The "Game" (Stats + Clicker) - 5 Cols */}
                <section className="lg:col-span-5 flex flex-col items-center justify-center gap-12 relative pb-24 lg:pb-0">

                    {/* Stats Display (Above Clicker) */}
                    <div className="flex flex-col items-center gap-2 z-20">
                        <div className="text-xs uppercase tracking-[0.3em] text-cyan-500/80 font-bold">Cosmic Energy</div>
                        <div className="text-6xl md:text-7xl font-mono font-bold text-white drop-shadow-[0_0_30px_rgba(0,240,255,0.4)] flex items-center gap-3">
                            {Math.floor(resources.energy).toLocaleString()}
                            <Zap className="w-10 h-10 text-cyan-400 fill-cyan-400" />
                        </div>
                        <div className="flex items-center gap-2 bg-green-900/30 px-4 py-1 rounded-full border border-green-500/30 mt-2">
                            <span className="text-green-400 font-mono text-lg">+{eps.toLocaleString(undefined, { maximumFractionDigits: 1 })} / sec</span>
                        </div>
                    </div>

                    {/* THE CLICKER */}
                    <div className="relative group">
                        <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-[60px] group-hover:bg-cyan-500/30 transition-all duration-500" />
                        <button
                            onClick={handleClick}
                            className="w-56 h-56 md:w-80 md:h-80 rounded-full bg-linear-to-b from-slate-900 to-black border-4 border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.2)] hover:shadow-[0_0_80px_rgba(0,240,255,0.4)] hover:scale-105 active:scale-95 transition-all duration-150 flex items-center justify-center relative z-10 group-hover:border-cyan-400/60 cursor-pointer"
                        >
                            <div className="absolute inset-2 rounded-full border border-white/5" />
                            <div className="absolute inset-0 rounded-full animate-pulse-slow bg-cyan-500/5" />
                            <Atom className="w-24 h-24 md:w-32 md:h-32 text-cyan-400 drop-shadow-[0_0_15px_rgba(0,240,255,0.8)]" />
                        </button>
                    </div>

                </section>

                {/* RIGHT COLUMN: Management (Structures/Tech) - 7 Cols */}
                <section
                    className={`
                        lg:col-span-7 flex flex-col bg-black/40 backdrop-blur-md lg:rounded-3xl border-t lg:border border-white/10 overflow-hidden shadow-2xl
                        fixed lg:static bottom-0 left-0 right-0 z-30 transition-all duration-300 ease-out
                        ${isSheetExpanded ? 'h-[80vh] lg:h-auto' : 'h-[120px] lg:h-auto'}
                        rounded-t-3xl lg:rounded-t-3xl
                    `}
                    style={{
                        // Mobile: controlled by expanded state
                        // Desktop: auto height
                    }}
                >
                    {/* Mobile Drag Handle / Header */}
                    <div
                        className="lg:hidden w-full h-8 flex items-center justify-center cursor-pointer bg-white/5 border-b border-white/5"
                        onClick={() => {
                            // Toggle logic handled by state, but for now we rely on activeTab or a new state.
                            // Actually, let's use a new state 'isSheetExpanded'
                            setIsSheetExpanded(!isSheetExpanded);
                        }}
                    >
                        <div className="w-12 h-1.5 bg-gray-600 rounded-full" />
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-white/10 shrink-0">
                        <button
                            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'structures' ? 'bg-white/5 text-cyan-400 border-b-2 border-cyan-400' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                            onClick={() => {
                                setActiveTab('structures');
                                setIsSheetExpanded(true);
                            }}
                        >
                            <Factory className="w-4 h-4" /> Structures
                        </button>
                        <button
                            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'tech' ? 'bg-white/5 text-purple-400 border-b-2 border-purple-400' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                            onClick={() => {
                                setActiveTab('tech');
                                setIsSheetExpanded(true);
                            }}
                        >
                            <Atom className="w-4 h-4" /> Research
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                        {activeTab === 'structures' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Filter to show ONLY the 7 defined structures from INITIAL_STRUCTURES keys */}
                                {['sonda-basica', 'satelite-orbital', 'estacion-espacial', 'colonia-lunar', 'fabrica-orbital', 'dyson-swarm', 'dyson-sphere'].map((id) => {
                                    const structure = structures[id];
                                    if (!structure) return null;

                                    const costReductionLevel = darkMatterUpgrades['dm-cost-reduction'] || 0;
                                    const costReductionMultiplier = Math.max(0.1, 1 - (costReductionLevel * 0.02));
                                    const cost = Math.floor(structure.baseCost * Math.pow(structure.costMultiplier, structure.count) * costReductionMultiplier);

                                    const canAfford = resources.energy >= cost;
                                    const Icon = ICON_MAP[structure.icon] || Satellite;

                                    return (
                                        <button
                                            key={structure.id}
                                            className={`relative p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 text-left group cursor-pointer ${canAfford
                                                ? 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.1)]'
                                                : 'border-white/5 bg-black/20 opacity-50 cursor-not-allowed'
                                                }`}
                                            onClick={() => canAfford && buyStructure(structure.id)}
                                        >
                                            <div className={`p-3 rounded-lg ${canAfford ? 'bg-cyan-500/20 text-cyan-400' : 'bg-gray-800 text-gray-500'}`}>
                                                <Icon className="w-6 h-6" />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center mb-1">
                                                    <h3 className="font-bold text-white truncate">{structure.name}</h3>
                                                    <span className="text-xs font-mono bg-black/50 px-2 py-0.5 rounded text-gray-400">Lvl {structure.count}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <div className={`text-sm font-mono ${canAfford ? 'text-cyan-300' : 'text-red-400'}`}>
                                                        {cost.toLocaleString()} ⚡
                                                    </div>
                                                    <div className="text-xs text-green-400 font-mono">
                                                        +{structure.baseProduction}/s
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : activeTab === 'tech' && (
                            <div className="space-y-8 pb-20">

                                {/* Header with Tree Button */}
                                <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-white/5">
                                    <div>
                                        <h2 className="text-xl font-bold text-white">Research Center</h2>
                                        <p className="text-xs text-gray-400">Unlock new technologies</p>
                                    </div>
                                    <button
                                        onClick={() => setShowTechTree(true)}
                                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold text-sm shadow-[0_0_15px_rgba(8,145,178,0.4)] flex items-center gap-2 transition-all hover:scale-105 cursor-pointer"
                                    >
                                        <Orbit className="w-4 h-4" /> View Tech Tree
                                    </button>
                                </div>

                                {/* --- PENDING RESEARCH (Quick Access) --- */}
                                <div className="space-y-4">
                                    <h2 className="text-lg font-bold text-cyan-400 border-b border-cyan-500/30 pb-2 uppercase tracking-wider flex items-center gap-2">
                                        <Zap className="w-5 h-5" /> Pending Research
                                    </h2>
                                    <div className="grid grid-cols-1 gap-4">
                                        {(() => {
                                            // Logic to find the NEXT available upgrade for Core and Selected Branch
                                            const coreUpgrades = Object.values(UPGRADES).filter(u => u.branch === 'core' && u.type === 'normal');
                                            const nextCore = coreUpgrades.find(u => !upgrades.includes(u.id));

                                            let nextBranch = null;
                                            if (selectedBranch) {
                                                const branchUpgrades = Object.values(UPGRADES).filter(u => u.branch === selectedBranch && u.type === 'normal');
                                                nextBranch = branchUpgrades.find(u => !upgrades.includes(u.id));
                                            }

                                            const pendingUpgrades = [nextCore, nextBranch].filter(Boolean) as typeof nextCore[];

                                            if (pendingUpgrades.length === 0) {
                                                return (
                                                    <div className="p-8 text-center border border-white/5 rounded-xl bg-white/5 text-slate-400 italic">
                                                        No pending research. Select a new branch or wait for future updates!
                                                    </div>
                                                );
                                            }

                                            return pendingUpgrades.map(upgrade => {
                                                if (!upgrade) return null;
                                                const activeResearch = activeResearches.find(r => r.id === upgrade.id);
                                                const isResearching = !!activeResearch;
                                                const canAfford = resources.energy >= upgrade.cost;
                                                const requiredLevel = upgrade.requiredLevel || 1;
                                                const isLevelMet = level >= requiredLevel;

                                                // Timer Logic
                                                let progress = 0;
                                                let timeLeft = 0;
                                                if (activeResearch) {
                                                    progress = Math.min(100, ((now - activeResearch.startTime) / activeResearch.duration) * 100);
                                                    timeLeft = Math.max(0, Math.ceil((activeResearch.duration - (now - activeResearch.startTime)) / 1000));
                                                }

                                                return (
                                                    <button
                                                        key={upgrade.id}
                                                        onClick={() => isLevelMet && startResearch(upgrade.id)}
                                                        disabled={isResearching || !canAfford || !isLevelMet}
                                                        className={`relative p-4 rounded-xl border transition-all text-left group overflow-hidden cursor-pointer ${isResearching
                                                            ? 'bg-yellow-900/20 border-yellow-500/50'
                                                            : !isLevelMet
                                                                ? 'bg-slate-900/50 border-red-500/30 opacity-70 cursor-not-allowed'
                                                                : canAfford
                                                                    ? 'bg-slate-800 border-cyan-500/30 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                                                                    : 'bg-slate-900/50 border-white/5 opacity-70'
                                                            }`}
                                                    >
                                                        <div className="flex justify-between items-start mb-2 relative z-10">
                                                            <h3 className={`font-bold ${upgrade.branch === 'core' ? 'text-cyan-300' : 'text-purple-300'}`}>
                                                                {upgrade.name} <span className="text-xs opacity-50 ml-2 uppercase">({upgrade.branch === 'core' ? 'Core' : 'Branch'})</span>
                                                            </h3>
                                                            <div className="text-right">
                                                                <span className="text-xs font-mono text-slate-400 block">
                                                                    {isResearching
                                                                        ? <span className="text-yellow-400 animate-pulse">{timeLeft}s remaining</span>
                                                                        : `${upgrade.cost.toLocaleString()} Energy`}
                                                                </span>
                                                                {!isLevelMet && (
                                                                    <span className="text-[10px] text-red-400 font-bold block mt-1">
                                                                        Requires Level {requiredLevel}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-slate-300 mb-2 relative z-10">{upgrade.description}</p>
                                                        <p className={`text-xs ${upgrade.branch === 'core' ? 'text-cyan-200/80' : 'text-purple-200/80'} relative z-10`}>{upgrade.effectDescription}</p>

                                                        {/* Progress Bar Background */}
                                                        {isResearching && (
                                                            <div className="absolute bottom-0 left-0 h-1 bg-yellow-500/20 w-full">
                                                                <div
                                                                    className="h-full bg-yellow-500 transition-all duration-1000 ease-linear"
                                                                    style={{ width: `${progress}%` }}
                                                                />
                                                            </div>
                                                        )}
                                                    </button>
                                                );
                                            });
                                        })()}
                                    </div>
                                </div>



                                {/* --- DANGEROUS RESEARCH --- */}
                                <div className="space-y-4 pt-8 border-t border-red-900/30">
                                    <h2 className="text-lg font-bold text-red-500 border-b border-red-500/30 pb-2 flex items-center gap-2 uppercase tracking-wider">
                                        <AlertTriangle className="w-5 h-5" /> Dangerous Research
                                    </h2>
                                    <div className="grid grid-cols-1 gap-4">
                                        {Object.values(UPGRADES).filter(u => u.type === 'dangerous').map(upgrade => {
                                            const activeResearch = activeResearches.find(r => r.id === upgrade.id);
                                            const isResearching = !!activeResearch;
                                            const canAfford = resources.energy >= upgrade.cost;
                                            const requiredLevel = upgrade.requiredLevel || 1;
                                            const isLevelMet = level >= requiredLevel;

                                            // Timer Logic
                                            let progress = 0;
                                            let timeLeft = 0;
                                            if (activeResearch) {
                                                progress = Math.min(100, ((now - activeResearch.startTime) / activeResearch.duration) * 100);
                                                timeLeft = Math.max(0, Math.ceil((activeResearch.duration - (now - activeResearch.startTime)) / 1000));
                                            }

                                            return (
                                                <button
                                                    key={upgrade.id}
                                                    onClick={() => isLevelMet && startResearch(upgrade.id)}
                                                    disabled={isResearching || !canAfford || !isLevelMet}
                                                    className={`relative p-4 rounded-xl border transition-all text-left group overflow-hidden cursor-pointer ${isResearching
                                                        ? 'bg-red-900/40 border-red-500'
                                                        : !isLevelMet
                                                            ? 'bg-slate-900/50 border-red-500/30 opacity-70 cursor-not-allowed'
                                                            : canAfford
                                                                ? 'bg-slate-800 border-red-500/30 hover:border-red-500 hover:bg-red-900/10'
                                                                : 'bg-slate-900/50 border-white/5 opacity-70'
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-start mb-2 relative z-10">
                                                        <h3 className="font-bold text-red-400 flex items-center gap-2">
                                                            {upgrade.name}
                                                            <Skull className="w-4 h-4" />
                                                        </h3>
                                                        <div className="text-right">
                                                            <span className="text-xs font-mono text-red-300 block">
                                                                {isResearching
                                                                    ? <span className="text-yellow-400 animate-pulse">{timeLeft}s remaining</span>
                                                                    : `${upgrade.cost.toLocaleString()} Energy`
                                                                }
                                                            </span>
                                                            {!isResearching && (
                                                                <span className="text-[10px] text-slate-500 block">
                                                                    {Math.ceil(upgrade.duration / 1000)}s duration
                                                                </span>
                                                            )}
                                                            {!isLevelMet && (
                                                                <span className="text-[10px] text-red-400 font-bold block mt-1">
                                                                    Requires Level {requiredLevel}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-slate-300 mb-2 relative z-10">{upgrade.description}</p>
                                                    <div className="text-xs text-red-300 bg-red-950/50 p-2 rounded border border-red-500/20 relative z-10">
                                                        <p className="font-bold text-green-400">Buff: {upgrade.effectDescription}</p>
                                                        <div className="mt-1 pt-1 border-t border-red-500/20">
                                                            <p>⚠️ Risk: {upgrade.riskChance! * 100}%</p>
                                                            <p className="text-red-400/80">Failure: {upgrade.failureEffect}</p>
                                                        </div>
                                                    </div>

                                                    {/* Progress Bar Background */}
                                                    {isResearching && (
                                                        <div className="absolute bottom-0 left-0 h-1 bg-red-500/20 w-full">
                                                            <div
                                                                className="h-full bg-red-500 transition-all duration-1000 ease-linear"
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

            </main>
            <div className="fixed bottom-4 left-4 z-50 flex gap-4">
                <button
                    onClick={() => setShowHelp(true)}
                    className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg shadow-indigo-900/50 transition-all hover:scale-110 cursor-pointer"
                    title="Game Manual"
                >
                    <Book className="w-6 h-6" />
                </button>
                <a
                    href="https://ko-fi.com/juanan04"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-[#29abe0] hover:bg-[#29abe0]/80 text-white rounded-full shadow-lg shadow-cyan-900/50 transition-all hover:scale-110 cursor-pointer flex items-center justify-center"
                    title="Buy me a Coffee"
                >
                    <Coffee className="w-6 h-6" />
                </a>
            </div>
            <TechTreeModal isOpen={showTechTree} onClose={() => setShowTechTree(false)} />
            <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
        </div>
    );
}

export default App;
