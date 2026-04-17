import { describe, it, expect } from 'vitest';
import { canTransition, validateTransition } from '../../../lib/deploy/state-machine';

describe('Deploy State Machine', () => {
    it('should allow valid transitions', () => {
        expect(canTransition('not_connected', 'ready')).toBe(true);
        expect(canTransition('ready', 'building')).toBe(true);
        expect(canTransition('building', 'live')).toBe(true);
        expect(canTransition('building', 'failed')).toBe(true);
        expect(canTransition('failed', 'ready')).toBe(true);
        expect(canTransition('live', 'building')).toBe(true);
    });

    it('should reject invalid transitions', () => {
        expect(canTransition('not_connected', 'live')).toBe(false);
        expect(canTransition('ready', 'live')).toBe(false);
        expect(canTransition('failed', 'live')).toBe(false);
    });

    it('should explicitly throw on validation', () => {
        expect(() => validateTransition('not_connected', 'live')).toThrow(/Invalid deploy state/);
        expect(() => validateTransition('not_connected', 'ready')).not.toThrow();
    });
});
