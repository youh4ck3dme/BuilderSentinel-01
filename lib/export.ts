/**
 * Project export as downloadable ZIP.
 * Uses JSZip for cross-browser ZIP generation.
 *
 * If JSZip is not installed, falls back to a single concatenated text file.
 */
import type { Project } from './domain/types';

const README_TEMPLATE = (projectName: string) => `# ${projectName}

Exported from Sentinel AI.

## Deploy

### Vercel
1. Push this folder to a GitHub repository
2. Import the repo at https://vercel.com/new
3. Click Deploy

### Netlify
1. Drag and drop this folder at https://app.netlify.com/drop

### Static hosting
Upload the files to any static hosting provider.
`;

/**
 * Generate and download a ZIP file containing all project files.
 */
export async function exportProjectAsZip(project: Project): Promise<void> {
    try {
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();

        // Security Hardening: Never export internal metadata, guard reports, or session state
        const sanitizedFiles = project.files.filter(file => {
            const isInternal = file.path.includes('.sentinel') || file.path.includes('.guard') || file.name.startsWith('.');
            return !isInternal;
        });

        // Add all project files
        for (const file of sanitizedFiles) {
            zip.file(file.name, file.content);
        }

        // Add README with deploy instructions
        zip.file('README.md', README_TEMPLATE(project.name));

        const blob = await zip.generateAsync({ type: 'blob' });
        downloadBlob(blob, `${sanitizeFilename(project.name)}.zip`);
    } catch {
        // Fallback: download as concatenated text file
        const content = project.files
            .map(f => `// === ${f.name} ===\n${f.content}`)
            .join('\n\n');
        const blob = new Blob([content], { type: 'text/plain' });
        downloadBlob(blob, `${sanitizeFilename(project.name)}.txt`);
    }
}

function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function sanitizeFilename(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
