export interface Resources {
    energy: number;
    research: number;
    darkMatter: number;
}

export interface Structure {
    id: string;
    name: string;
    description: string;
    icon: string;
    baseCost: number;
    baseProduction: number;
    costMultiplier: number;
    count: number;
    unlocked: boolean;
}

export interface ActiveResearch {
    id: string;
    startTime: number;
    duration: number; // in ms
}

export interface Notification {
    id: number;
    message: string;
    type: 'success' | 'info' | 'error';
}

export interface GameState {
    resources: Resources;
    structures: Record<string, Structure>;
    lastSaveTime: number;
    totalEnergyProduced: number;
    level: number;
    xp: number;
    xpToNextLevel: number;
    selectedBranch: 'cybernetic' | 'automated' | 'stellar' | null;

    upgrades: string[]; // IDs of COMPLETED upgrades
    activeBuffs: { upgradeId: string; expiresAt: number }[]; // Temporary buffs from dangerous research
    darkMatterUpgrades: Record<string, number>; // ID -> Level
    activeResearches: ActiveResearch[]; // Currently researching
    activeEvent: ActiveEvent | null; // Current active event
    notifications: Notification[];

    // Actions
    addEnergy: (amount: number) => void;
    gainXp: (amount: number) => void;
    buyStructure: (structureId: string) => void;
    startResearch: (upgradeId: string) => void;
    selectBranch: (branch: 'cybernetic' | 'automated' | 'stellar') => void;
    respecBranch: () => void;
    buyDarkMatterUpgrade: (upgradeId: string) => void;
    spawnEvent: () => void;
    completeEventMinigame: (success: boolean) => void;
    dismissNotification: (id: number) => void;
    tick: (deltaTime: number) => void;
    reset: () => void;

    // Debug Actions
    debugAddEnergy: (amount: number) => void;
    debugAddDarkMatter: (amount: number) => void;
    debugUnlockResearch: (id: string) => void;
    debugTriggerDebuff: () => void;
}

export type EventType = 'METEOR_SHOWER' | 'ENERGY_NEBULA' | 'ALIEN_SHIP' | 'PLANETARY_ALIGNMENT';

export interface ActiveEvent {
    id: number;
    type: EventType;
    startTime: number;
    expiresAt: number;
    bonusActive: boolean;
    bonusExpiresAt?: number;
}
