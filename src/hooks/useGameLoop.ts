import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

export const useGameLoop = () => {
    const tick = useGameStore((state) => state.tick);
    const lastTimeRef = useRef<number>(0);
    const requestRef = useRef<number>(0);

    useEffect(() => {
        lastTimeRef.current = Date.now();

        const loop = () => {
            const now = Date.now();
            const deltaTime = (now - lastTimeRef.current) / 1000;
            lastTimeRef.current = now;

            tick(deltaTime);

            requestRef.current = requestAnimationFrame(loop);
        };

        requestRef.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(requestRef.current);
        };
    }, [tick]);
};
