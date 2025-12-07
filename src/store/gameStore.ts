import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState, EventType } from '../types/game';
import { INITIAL_STRUCTURES } from '../data/structures';
import { UPGRADES, DM_UPGRADES } from '../data/upgrades';

const EVENT_TYPES: EventType[] = ['METEOR_SHOWER', 'ENERGY_NEBULA', 'ALIEN_SHIP', 'PLANETARY_ALIGNMENT'];

export const useGameStore = create<GameState>()(
    persist(
        (set, get) => ({
            resources: {
                energy: 0,
                research: 0,
                darkMatter: 0,
            },
            structures: INITIAL_STRUCTURES,
            upgrades: [],
            activeBuffs: [],
            darkMatterUpgrades: {},
            activeResearches: [],
            notifications: [],
            activeEvent: null,
            lastSaveTime: Date.now(),
            totalEnergyProduced: 0,
            level: 1,
            xp: 0,
            xpToNextLevel: 100,

            selectedBranch: null,

            addEnergy: (amount: number) => {
                set((state) => ({
                    resources: {
                        ...state.resources,
                        energy: state.resources.energy + amount,
                    },
                    totalEnergyProduced: state.totalEnergyProduced + amount,
                }));
            },

            gainXp: (amount: number) => {
                const state = get();
                let { xp, level, xpToNextLevel } = state;
                xp += amount;

                if (xp >= xpToNextLevel) {
                    xp -= xpToNextLevel;
                    level++;
                    xpToNextLevel = Math.floor(xpToNextLevel * 1.5);

                    set(s => ({
                        notifications: [...s.notifications, { id: Date.now() + Math.random(), message: `Level Up! Level ${level}`, type: 'success' }]
                    }));
                }

                set({ xp, level, xpToNextLevel });
            },

            buyStructure: (structureId: string) => {
                const state = get();
                const structure = state.structures[structureId];
                if (!structure) return;

                const cost = Math.floor(structure.baseCost * Math.pow(structure.costMultiplier, structure.count));

                if (state.resources.energy >= cost) {
                    set((state) => ({
                        resources: {
                            ...state.resources,
                            energy: state.resources.energy - cost,
                        },
                        structures: {
                            ...state.structures,
                            [structureId]: {
                                ...state.structures[structureId],
                                count: state.structures[structureId].count + 1,
                            },
                        },
                    }));
                    state.gainXp(50 * (state.structures[structureId].count + 1));
                }
            },

            selectBranch: (branch) => {
                set({ selectedBranch: branch });
            },

            respecBranch: () => {
                const state = get();
                // Remove upgrades from the current branch
                const newUpgrades = state.upgrades.filter(id => {
                    const upgrade = UPGRADES[id];
                    return !upgrade || upgrade.branch === 'core' || upgrade.branch === undefined;
                });

                set({
                    selectedBranch: null,
                    upgrades: newUpgrades,
                    notifications: [...state.notifications, { id: Date.now(), message: 'Research branches reset.', type: 'info' }]
                });
            },

            startResearch: (upgradeId: string) => {
                const state = get();
                const upgrade = UPGRADES[upgradeId];

                if (!upgrade) return;
                if (state.upgrades.includes(upgradeId)) return;
                if (state.activeResearches.some(r => r.id === upgradeId)) return;

                // Branch Logic
                if (upgrade.branch && upgrade.branch !== 'core') {
                    // Must have selected a branch
                    if (!state.selectedBranch) return;
                    // Must match selected branch
                    if (state.selectedBranch !== upgrade.branch) return;
                }

                // Level Requirement Logic
                const requiredLevel = upgrade.requiredLevel || 1;
                if (state.level < requiredLevel) {
                    set(s => ({
                        notifications: [...s.notifications, { id: Date.now(), message: `Insufficient Level. Requires Level ${requiredLevel}`, type: 'error' }]
                    }));
                    return;
                }

                if (state.resources.energy >= upgrade.cost) {
                    set((state) => ({
                        resources: {
                            ...state.resources,
                            energy: state.resources.energy - upgrade.cost
                        },
                        activeResearches: [
                            ...state.activeResearches,
                            { id: upgradeId, startTime: Date.now(), duration: upgrade.duration }
                        ]
                    }));
                }
            },

            buyDarkMatterUpgrade: (upgradeId: string) => {
                const state = get();
                const upgrade = DM_UPGRADES[upgradeId];
                if (!upgrade) return;

                const currentLevel = state.darkMatterUpgrades[upgradeId] || 0;
                const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));

                if (state.resources.darkMatter >= cost) {
                    set((state) => ({
                        resources: {
                            ...state.resources,
                            darkMatter: state.resources.darkMatter - cost
                        },
                        darkMatterUpgrades: {
                            ...state.darkMatterUpgrades,
                            [upgradeId]: currentLevel + 1
                        }
                    }));
                }
            },

            spawnEvent: () => {
                const type = EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)];
                set({
                    activeEvent: {
                        id: Date.now(),
                        type,
                        startTime: Date.now(),
                        expiresAt: Infinity,
                        bonusActive: false
                    }
                });
            },

            completeEventMinigame: (success: boolean) => {
                const state = get();
                if (!state.activeEvent) return;

                if (success) {
                    const type = state.activeEvent.type;
                    let message = '';
                    let bonusExpiresAt = undefined;

                    state.gainXp(50 * state.level);

                    if (type === 'METEOR_SHOWER') {
                        let production = 0;
                        Object.values(state.structures).forEach(s => production += s.baseProduction * s.count);
                        const bonus = Math.max(1000, production * 120); // Nerfed from 300 to 120

                        set(s => ({
                            resources: { ...s.resources, energy: s.resources.energy + bonus },
                            activeEvent: null,
                            notifications: [...s.notifications, { id: Date.now(), message: `Meteor Shower! Gained ${bonus.toLocaleString()} Energy`, type: 'success' }]
                        }));
                        return;
                    } else if (type === 'ALIEN_SHIP') {
                        const outcome = Math.random();
                        if (outcome > 0.5) {
                            const dmBonus = 2; // Nerfed from 5 to 2
                            set(s => ({
                                resources: { ...s.resources, darkMatter: s.resources.darkMatter + dmBonus },
                                activeEvent: null,
                                notifications: [...s.notifications, { id: Date.now(), message: `Alien Deal! Gained ${dmBonus} Dark Matter`, type: 'success' }]
                            }));
                        } else {
                            set(s => ({
                                resources: { ...s.resources, energy: s.resources.energy * 0.8 },
                                activeEvent: null,
                                notifications: [...s.notifications, { id: Date.now(), message: `The aliens scammed you! Lost 20% Energy`, type: 'info' }]
                            }));
                        }
                        return;
                    }

                    if (type === 'ENERGY_NEBULA') {
                        bonusExpiresAt = Date.now() + 2 * 60 * 1000;
                        message = 'Nebula Active: x2 Production (2 min)'; // Nerfed from x5 to x2
                    } else if (type === 'PLANETARY_ALIGNMENT') {
                        bonusExpiresAt = Date.now() + 60 * 1000;
                        message = 'Planetary Alignment: x5 Production (1 min)'; // Nerfed from x10 to x5
                    }

                    set(s => ({
                        activeEvent: { ...s.activeEvent!, bonusActive: true, bonusExpiresAt },
                        notifications: [...s.notifications, { id: Date.now(), message, type: 'success' }]
                    }));

                } else {
                    set({ activeEvent: null });
                    set(s => ({ notifications: [...s.notifications, { id: Date.now(), message: 'Calibration failed. The anomaly vanished.', type: 'error' }] }));
                }
            },

            dismissNotification: (id: number) => {
                set((state) => ({
                    notifications: state.notifications.filter(n => n.id !== id)
                }));
            },

            tick: (deltaTime: number) => {
                const state = get();
                const now = Date.now();
                let production = 0;

                if (state.activeEvent) {
                    if (state.activeEvent.bonusActive && state.activeEvent.bonusExpiresAt && now > state.activeEvent.bonusExpiresAt) {
                        set({ activeEvent: null });
                    }
                }

                const completedResearches: string[] = [];
                const failedResearches: { id: string, effect: string }[] = [];

                const speedLevel = state.darkMatterUpgrades['dm-speed'] || 0;
                const speedMultiplier = 1 - (speedLevel * 0.1);

                const remainingResearches = state.activeResearches.filter(research => {
                    const upgrade = UPGRADES[research.id];
                    const adjustedDuration = upgrade.duration * Math.max(0.1, speedMultiplier);

                    if (now >= research.startTime + adjustedDuration) {
                        if (upgrade.type === 'dangerous') {
                            if (upgrade.riskChance && Math.random() < upgrade.riskChance) {
                                failedResearches.push({ id: research.id, effect: upgrade.failureEffect || 'Unknown Failure' });

                                if (research.id === 'danger-overclock') {
                                    set(s => ({ resources: { ...s.resources, energy: s.resources.energy * 0.5 } }));
                                } else if (research.id === 'danger-ai') {
                                    set(s => ({
                                        structures: {
                                            ...s.structures,
                                            'sonda-basica': { ...s.structures['sonda-basica'], count: 0 },
                                            'satelite-orbital': { ...s.structures['satelite-orbital'], count: 0 }
                                        }
                                    }));
                                } else if (research.id === 'danger-wormhole') {
                                    set(s => {
                                        const newStructures = { ...s.structures };
                                        Object.keys(newStructures).forEach(key => {
                                            newStructures[key] = { ...newStructures[key], count: Math.floor(newStructures[key].count * 0.5) };
                                        });
                                        return {
                                            resources: { ...s.resources, energy: s.resources.energy * 0.1 },
                                            structures: newStructures
                                        };
                                    });
                                }
                                return false;
                            } else {
                                if (upgrade.buffDuration) {
                                    set(s => ({
                                        activeBuffs: [...s.activeBuffs, { upgradeId: research.id, expiresAt: Date.now() + upgrade.buffDuration! }]
                                    }));
                                } else {
                                    completedResearches.push(research.id);
                                }
                                completedResearches.push(research.id);
                                return false;
                            }
                        }

                        completedResearches.push(research.id);
                        return false;
                    }
                    return true;
                });

                const activeBuffs = state.activeBuffs.filter(buff => buff.expiresAt > now);
                if (activeBuffs.length !== state.activeBuffs.length) {
                    set({ activeBuffs });
                }

                if (completedResearches.length > 0 || failedResearches.length > 0) {
                    const successNotifications = completedResearches.map(id => {
                        const upgrade = UPGRADES[id];
                        let msg = `Research Completed: ${upgrade.name}`;
                        if (upgrade.buffDuration) {
                            const durationSec = Math.ceil(upgrade.buffDuration / 1000);
                            msg += ` - Active Buff: ${upgrade.effectDescription} (${durationSec}s)`;
                        } else {
                            msg += ` - ${upgrade.effectDescription}`;
                        }
                        return {
                            id: Date.now() + Math.random(),
                            message: msg,
                            type: 'success' as const
                        };
                    });

                    const failNotifications = failedResearches.map(fail => ({
                        id: Date.now() + Math.random(),
                        message: `CRITICAL FAILURE: ${UPGRADES[fail.id].name} - ${fail.effect}`,
                        type: 'error' as const
                    }));

                    const permanentCompleted = completedResearches.filter(id => UPGRADES[id].type !== 'dangerous');

                    set((state) => ({
                        upgrades: [...state.upgrades, ...permanentCompleted],
                        activeResearches: remainingResearches,
                        notifications: [...state.notifications, ...successNotifications, ...failNotifications] as any
                    }));
                }

                Object.values(state.structures).forEach((structure) => {
                    let structureProduction = structure.baseProduction * structure.count;

                    if (structure.id === 'satelite-orbital' && state.upgrades.includes('tech-panels')) structureProduction *= 2;
                    if (structure.id === 'colonia-lunar' && state.upgrades.includes('tech-mining')) structureProduction *= 2;
                    if (structure.id === 'fabrica-orbital' && state.upgrades.includes('tech-nano')) structureProduction *= 2;

                    production += structureProduction;
                });

                if (state.upgrades.includes('tech-fusion')) production *= 1.5;

                const activeBuffIds = state.activeBuffs.map(b => b.upgradeId);
                if (activeBuffIds.includes('danger-overclock')) production *= 2;
                if (activeBuffIds.includes('danger-ai')) production *= 3;
                if (activeBuffIds.includes('danger-wormhole')) production *= 10;

                if (state.activeEvent?.bonusActive) {
                    if (state.activeEvent.type === 'ENERGY_NEBULA') production *= 2; // Nerfed from 5 to 2
                    if (state.activeEvent.type === 'PLANETARY_ALIGNMENT') production *= 5; // Nerfed from 10 to 5
                }

                const efficiencyLevel = state.darkMatterUpgrades['dm-efficiency'] || 0;
                production *= (1 + (efficiencyLevel * 0.05));

                const darkMatterMultiplier = 1 + (state.resources.darkMatter * 0.1);
                production *= darkMatterMultiplier;

                const productionAmount = production * deltaTime;

                if (productionAmount > 0) {
                    if (Math.random() < deltaTime) {
                        state.gainXp(5); // Increased passive XP
                    }
                    set((state) => ({
                        resources: {
                            ...state.resources,
                            energy: state.resources.energy + productionAmount,
                        },
                        totalEnergyProduced: state.totalEnergyProduced + productionAmount,
                        lastSaveTime: now,
                    }));
                }
            },

            debugAddEnergy: (amount: number) => {
                set((state) => ({
                    resources: {
                        ...state.resources,
                        energy: state.resources.energy + amount,
                    },
                    totalEnergyProduced: state.totalEnergyProduced + amount,
                }));
            },

            debugAddDarkMatter: (amount: number) => {
                set((state) => ({
                    resources: {
                        ...state.resources,
                        darkMatter: state.resources.darkMatter + amount,
                    },
                }));
            },

            debugUnlockResearch: (id: string) => {
                set((state) => {
                    if (state.upgrades.includes(id)) return state;
                    return {
                        upgrades: [...state.upgrades, id],
                        notifications: [...state.notifications, { id: Date.now(), message: `[DEV] Research Unlocked: ${id}`, type: 'success' }]
                    };
                });
            },

            debugTriggerDebuff: () => {
                set((state) => ({
                    resources: {
                        ...state.resources,
                        energy: state.resources.energy * 0.5,
                    },
                    notifications: [...state.notifications, { id: Date.now(), message: `[DEV] Simulated Critical Failure: -50% Energy`, type: 'error' }]
                }));
            },

            reset: () => {
                const state = get();
                const earnedDarkMatter = Math.floor(state.totalEnergyProduced / 2500000);

                if (earnedDarkMatter > 0) {
                    set({
                        resources: {
                            energy: 0,
                            research: 0,
                            darkMatter: state.resources.darkMatter + earnedDarkMatter,
                        },
                        structures: INITIAL_STRUCTURES,
                        upgrades: [],
                        activeBuffs: [],
                        activeResearches: [],
                        notifications: [],
                        activeEvent: null,
                        lastSaveTime: Date.now(),
                        totalEnergyProduced: 0,
                        level: 1,
                        xp: 0,
                        xpToNextLevel: 100,
                    });
                }
            },
        }),
        {
            name: 'cosmic-idle-storage',
            partialize: (state) => ({
                resources: {
                    ...state.resources,
                    energy: 0,
                    research: 0,
                    darkMatter: state.resources.darkMatter,
                },
                darkMatterUpgrades: state.darkMatterUpgrades,
                level: state.level,
                xp: state.xp,
                xpToNextLevel: state.xpToNextLevel,
            }),
            onRehydrateStorage: () => (state) => {
                if (state) {
                    state.structures = INITIAL_STRUCTURES;
                    state.upgrades = [];
                    state.activeBuffs = [];
                    state.activeResearches = [];
                    state.notifications = [];
                    state.activeEvent = null;
                    state.totalEnergyProduced = 0;
                    state.resources.energy = 0;
                    state.resources.research = 0;
                }
            }
        }
    )
);
