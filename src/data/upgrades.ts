export interface Upgrade {
    id: string;
    name: string;
    description: string;
    cost: number;
    duration: number; // in ms
    effectDescription: string;
    type: 'normal' | 'dangerous';
    branch: 'core' | 'cybernetic' | 'automated' | 'stellar'; // New branch property
    requiredLevel?: number; // Minimum level to research
    buffDuration?: number; // Duration of the buff in ms (for dangerous upgrades)
    riskChance?: number; // 0 to 1
    failureEffect?: string;
}

export const UPGRADES: Record<string, Upgrade> = {
    // --- CORE RESEARCH (Mandatory) ---
    'core-panels': {
        id: 'core-panels',
        name: 'Basic Solar Panels',
        description: 'Fundamental technology for energy harvesting.',
        cost: 500,
        duration: 10 * 1000,
        effectDescription: 'Orbital Satellites x2 production.',
        type: 'normal',
        branch: 'core',
    },
    'core-mining': {
        id: 'core-mining',
        name: 'Lunar Drilling',
        description: 'Resource extraction from lunar regolith.',
        cost: 2500,
        duration: 20 * 1000,
        effectDescription: 'Lunar Colonies x2 production.',
        type: 'normal',
        branch: 'core',
    },
    'core-ai': {
        id: 'core-ai',
        name: 'Management Algorithms',
        description: 'Primitive AI to optimize energy flows.',
        cost: 10000,
        duration: 30 * 1000,
        effectDescription: 'Global Production x1.2.',
        type: 'normal',
        branch: 'core',
    },
    'core-propulsion': {
        id: 'core-propulsion',
        name: 'Ionic Propulsion',
        description: 'Efficient engines for long-range probes.',
        cost: 25000,
        duration: 45 * 1000,
        effectDescription: 'Basic Probes x4 production.',
        type: 'normal',
        branch: 'core',
    },

    // --- BRANCH 1: CYBERNETIC (Active Play) ---
    'cyber-click': {
        id: 'cyber-click',
        name: 'Neural Interface',
        description: 'Direct mind-machine connection.',
        cost: 100000,
        duration: 60 * 1000,
        effectDescription: 'Energy per Click x5.',
        type: 'normal',
        branch: 'cybernetic',
        requiredLevel: 5,
    },
    'cyber-crit': {
        id: 'cyber-crit',
        name: 'Synaptic Overload',
        description: 'Chance to generate massive energy spikes.',
        cost: 500000,
        duration: 90 * 1000,
        effectDescription: '10% Critical Click Chance (x10).',
        type: 'normal',
        branch: 'cybernetic',
        requiredLevel: 5,
    },
    'cyber-auto': {
        id: 'cyber-auto',
        name: 'Automated Reflexes',
        description: 'The system clicks for you.',
        cost: 2500000,
        duration: 120 * 1000,
        effectDescription: 'Auto-Clicker (10 clicks/s).',
        type: 'normal',
        branch: 'cybernetic',
        requiredLevel: 5,
    },

    // --- BRANCH 2: AUTOMATED (Idle Play) ---
    'auto-swarm': {
        id: 'auto-swarm',
        name: 'Coordinated Swarm',
        description: 'Structures work in harmony.',
        cost: 100000,
        duration: 60 * 1000,
        effectDescription: 'Dyson Swarm x2 production.',
        type: 'normal',
        branch: 'automated',
        requiredLevel: 5,
    },
    'auto-efficiency': {
        id: 'auto-efficiency',
        name: 'Superconductors',
        description: 'Zero energy loss.',
        cost: 500000,
        duration: 90 * 1000,
        effectDescription: 'Global Production x1.5.',
        type: 'normal',
        branch: 'automated',
        requiredLevel: 5,
    },
    'auto-replicator': {
        id: 'auto-replicator',
        name: 'Auto-Replicators',
        description: 'Structures build themselves.',
        cost: 2500000,
        duration: 120 * 1000,
        effectDescription: '-20% Structure Cost.',
        type: 'normal',
        branch: 'automated',
        requiredLevel: 5,
    },

    // --- BRANCH 3: STELLAR (Events & Exploration) ---
    'stellar-sensors': {
        id: 'stellar-sensors',
        name: 'Deep Space Sensors',
        description: 'Detect anomalies before they happen.',
        cost: 100000,
        duration: 60 * 1000,
        effectDescription: '+50% Event Frequency.',
        type: 'normal',
        branch: 'stellar',
        requiredLevel: 5,
    },
    'stellar-harvest': {
        id: 'stellar-harvest',
        name: 'Void Harvesters',
        description: 'Extract more energy from cosmic phenomena.',
        cost: 500000,
        duration: 90 * 1000,
        effectDescription: 'x3 Event Reward.',
        type: 'normal',
        branch: 'stellar',
        requiredLevel: 5,
    },
    'stellar-manipulation': {
        id: 'stellar-manipulation',
        name: 'Stellar Manipulation',
        description: 'Force favorable events to appear.',
        cost: 2500000,
        duration: 120 * 1000,
        effectDescription: 'Positive events last twice as long.',
        type: 'normal',
        branch: 'stellar',
        requiredLevel: 5,
    },

    // --- DANGEROUS RESEARCH (Universal) ---
    'danger-overclock': {
        id: 'danger-overclock',
        name: 'System Overload',
        description: 'Push systems to the limit.',
        cost: 50000,
        duration: 45 * 1000,
        effectDescription: 'Global Production x2 (30s).',
        type: 'dangerous',
        branch: 'core', // Accessible to all
        buffDuration: 30 * 1000,
        riskChance: 0.3,
        failureEffect: 'Lose 50% Current Energy',
        requiredLevel: 10,
    },
    'danger-ai': {
        id: 'danger-ai',
        name: 'Unsupervised AI',
        description: 'Let the AI optimize itself.',
        cost: 250000,
        duration: 3 * 60 * 1000,
        effectDescription: 'Global Production x3 (3 min).',
        type: 'dangerous',
        branch: 'core',
        buffDuration: 3 * 60 * 1000,
        riskChance: 0.5,
        failureEffect: 'Lose all Probes and Satellites',
        requiredLevel: 15,
    },
    'danger-wormhole': { // NEW
        id: 'danger-wormhole',
        name: 'Experimental Wormhole',
        description: 'Attempt to extract energy from another dimension.',
        cost: 1000000,
        duration: 5 * 60 * 1000,
        effectDescription: 'Global Production x10 (1 min).',
        type: 'dangerous',
        branch: 'core',
        buffDuration: 60 * 1000,
        riskChance: 0.7, // 70% fail chance!
        failureEffect: 'Dimensional Collapse: -90% Energy and -50% Structures',
        requiredLevel: 20,
    },
};

export interface DarkMatterUpgrade {
    id: string;
    name: string;
    description: string;
    baseCost: number;
    costMultiplier: number;
    effectDescription: string;
}

export const DM_UPGRADES: Record<string, DarkMatterUpgrade> = {
    'dm-efficiency': {
        id: 'dm-efficiency',
        name: 'Quantum Efficiency',
        description: 'Improves base efficiency of all structures.',
        baseCost: 1,
        costMultiplier: 1.5,
        effectDescription: '+5% Global Production per level',
    },
    'dm-speed': {
        id: 'dm-speed',
        name: 'Temporal Acceleration',
        description: 'Faster research speeds.',
        baseCost: 2,
        costMultiplier: 1.8,
        effectDescription: '-10% Research Time per level',
    },
    'dm-click-power': {
        id: 'dm-click-power',
        name: 'Dimensional Touch',
        description: 'Increases energy generated per click.',
        baseCost: 1,
        costMultiplier: 2,
        effectDescription: '+100% Energy per Click per level',
    },
    'dm-cost-reduction': {
        id: 'dm-cost-reduction',
        name: 'Void Architecture',
        description: 'Reduces structure costs.',
        baseCost: 5,
        costMultiplier: 5,
        effectDescription: '-2% Structure Cost per level',
    }
};
