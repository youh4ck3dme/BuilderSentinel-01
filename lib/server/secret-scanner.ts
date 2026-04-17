/**
 * Scans file content for leaked secrets before sending to AI models.
 * Returns human-readable labels of detected patterns.
 */
const SECRET_PATTERNS: { pattern: RegExp; label: string }[] = [
    { pattern: /AIza[0-9A-Za-z\-_]{35}/, label: 'Google API Key' },
    { pattern: /sk-[a-zA-Z0-9]{20,}/, label: 'OpenAI API Key' },
    { pattern: /-----BEGIN (RSA |EC )?PRIVATE KEY/, label: 'Private Key' },
    { pattern: /AKIA[0-9A-Z]{16}/, label: 'AWS Access Key' },
    { pattern: /ghp_[a-zA-Z0-9]{36}/, label: 'GitHub PAT' },
    { pattern: /gho_[a-zA-Z0-9]{36}/, label: 'GitHub OAuth Token' },
    { pattern: /glpat-[a-zA-Z0-9\-_]{20,}/, label: 'GitLab PAT' },
    {
        pattern: /stripe[_\-]?(?:live|test)[_\-]?(?:secret|sk)[_\-]?[a-zA-Z0-9_]+/i,
        label: 'Stripe Secret Key',
    },
    { pattern: /sq0atp-[0-9A-Za-z\-_]{22}/, label: 'Square Access Token' },
];

export function scanForSecrets(content: string): string[] {
    return SECRET_PATTERNS
        .filter(({ pattern }) => pattern.test(content))
        .map(({ label }) => label);
}
