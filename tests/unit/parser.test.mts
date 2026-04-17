import { describe, it, expect } from 'vitest';
import { processAiResponseJson } from '@/lib/parser';
import { ProjectFile } from '@/lib/domain/types';

describe('processAiResponseJson parser', () => {
    it('should correctly parse a valid JSON orchestrator output', () => {
        const json = JSON.stringify({
            status: 'ok',
            runtimeTarget: 'plain-preview',
            patch: null,
            files: [
                { path: 'index.html', content: '<html></html>' },
                { path: 'main.js', content: 'console.log(1);' }
            ],
            notes: 'Test file created'
        });
        
        const result = processAiResponseJson(json, [], [], 'plain-preview');
        expect(result.updatedFiles).toHaveLength(2); // index.html + main.js
        expect(result.updatedFiles.some(f => f.path === 'main.js')).toBe(true);
    });

    it('should throw error on invalid JSON', () => {
        const json = `invalid-json`;
        expect(() => processAiResponseJson(json, [], [], 'plain-preview')).toThrow();
    });

    it('should throw error on malformed project schema', () => {
        const json = JSON.stringify({
            status: 'ok',
            // missing runtimeTarget
            files: []
        });
        expect(() => processAiResponseJson(json, [], [], 'plain-preview')).toThrow();
    });

    it('should modify existing files based on path matching', () => {
        const existing: ProjectFile[] = [{
            id: 'f1', name: 'index.html', path: 'index.html', content: '<div>old</div>',
            language: 'html', parentId: null, updatedAt: Date.now()
        }];
        
        const json = JSON.stringify({
            status: 'ok',
            runtimeTarget: 'plain-preview',
            patch: null,
            files: [
                { path: 'index.html', content: '<div>new</div>' }
            ]
        });
        
        const result = processAiResponseJson(json, existing, existing, 'plain-preview');
        expect(result.updatedFiles).toHaveLength(1);
        expect(result.updatedFiles[0].content).toBe('<div>new</div>');
        expect(result.touchedFiles).toContain('Modified: index.html');
    });

    it('should detect conflicts when user edited the same file since last snapshot', () => {
        const snapshot: ProjectFile[] = [{
            id: 'f1', name: 'index.html', path: 'index.html', content: '<div>original</div>',
            language: 'html', parentId: null, updatedAt: Date.now()
        }];
        const current: ProjectFile[] = [{
            id: 'f1', name: 'index.html', path: 'index.html', content: '<div>user-edited</div>',
            language: 'html', parentId: null, updatedAt: Date.now()
        }];
        
        const json = JSON.stringify({
            status: 'ok',
            runtimeTarget: 'plain-preview',
            patch: null,
            files: [
                { path: 'index.html', content: '<div>ai-version</div>' }
            ]
        });
        
        const result = processAiResponseJson(json, current, snapshot, 'plain-preview');
        expect(result.conflicts).toHaveLength(1);
        expect(result.conflicts[0].fileName).toBe('index.html');
        expect(result.conflicts[0].userContent).toBe('<div>user-edited</div>');
        expect(result.conflicts[0].aiContent).toBe('<div>ai-version</div>');
    });

    it('should create new files with generated IDs', () => {
        const json = JSON.stringify({
            status: 'ok',
            runtimeTarget: 'plain-preview',
            patch: null,
            files: [
                { path: 'index.html', content: '<html></html>' },
                { path: 'styles.css', content: "body { background: red; }" }
            ]
        });
        
        const result = processAiResponseJson(json, [], [], 'plain-preview');
        expect(result.updatedFiles).toHaveLength(2);
        expect(result.touchedFiles).toContain('Created: styles.css');
        expect(result.updatedFiles.find(f => f.path === 'styles.css')?.name).toBe('styles.css');
        expect(result.updatedFiles.find(f => f.path === 'styles.css')?.path).toBe('styles.css');
    });
});
