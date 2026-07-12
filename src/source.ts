const SOURCE_SCHEME = /^([a-z][a-z\d+.-]*):/i;
const ALLOWED_SCHEMES = new Set(['file', 'http', 'https']);

export const MEDIA_FILE_EXTENSIONS = [
    'mp4',
    'm4v',
    'webm',
    'mkv',
    'mov',
    'ogv',
    'ogg',
];

const encodeFilePath = (path: string) =>
    path.split('/').map(segment => encodeURIComponent(segment)).join('/');

const parseUrl = (source: string) => {
    try {
        return new URL(source).href;
    } catch {
        throw new Error('Enter a valid media file or web address.');
    }
};

export const normalizeSource = (source: string) => {
    const trimmed = source.trim();

    if (!trimmed) {
        throw new Error('Enter a media file or web address.');
    }

    const localPath = trimmed.startsWith('~/')
        ? `/home/deck/${trimmed.slice(2)}`
        : trimmed;

    if (localPath.startsWith('/')) {
        return `file://${encodeFilePath(localPath)}`;
    }

    const scheme = localPath.match(SOURCE_SCHEME)?.[1].toLowerCase();
    if (scheme) {
        if (!ALLOWED_SCHEMES.has(scheme)) {
            throw new Error(`Unsupported address type: ${scheme}`);
        }

        return parseUrl(localPath);
    }

    return parseUrl(`https://${localPath}`);
};
