
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { getPublishedPosts } from '../../utils/posts';
import { TOPICS } from '../../topics';
import { SITE_TITLE } from '../../consts';

const categoryColors: Record<string, string> = {
    technology: '#E8E0F0',
    research: '#DCE9E3',
    motherhood: '#F0DFE5',
    faith: '#EFE5D7',
    life: '#E5E0E6',
};

export async function getStaticPaths() {
    const posts = await getPublishedPosts();

    return posts.map((post) => ({
        params: { slug: post.id },
        props: {
            title: post.data.title,
            category: post.data.category,
        },
    }));
}

function escapeXml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxChars: number): string[] {
    const words = text.trim().split(/\s+/);
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
        const candidate = current
            ? `${current} ${word}`
            : word;

        if (candidate.length > maxChars && current) {
            lines.push(current);
            current = word;
        } else {
            current = candidate;
        }
    }

    if (current) lines.push(current);

    return lines;
}

function buildSvg(title: string, category: string): string {
    const color = categoryColors[category] ?? categoryColors.life;

    const topic = TOPICS.find(
        (topic) => topic.id === category
    );

    const categoryName = (
        topic?.title ?? 'Life'
    ).toUpperCase();

    const badgeWidth = Math.max(
        160,
        categoryName.length * 15 + 48
    );

    let fontSize = 68;
    let lines = wrapText(title, 29);

    if (lines.length > 3) {
        fontSize = 54;
        lines = wrapText(title, 37);
    }

    if (lines.length > 4) {
        lines = lines.slice(0, 4);
        lines[3] = lines[3].slice(0, 34) + '…';
    }

    const lineHeight = fontSize * 1.15;
    const titleY = 365 - ((lines.length - 1) * lineHeight) / 2;

    const titleTspans = lines
        .map(
            (line, i) =>
                `<tspan x="80" dy="${i === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`
        )
        .join('');

    return `
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1200"
        height="630"
        viewBox="0 0 1200 630"
    >
        <!-- Background -->
        <rect width="1200" height="630" fill="#FAF7F5"/>

        <!-- Decorative shapes -->
        <circle cx="1180" cy="0" r="320" fill="${color}"/>
        <circle cx="0" cy="630" r="190" fill="#DCE9E3"/>

        <!-- Editorial border -->
        <rect
            x="30" y="30"
            width="1140" height="570"
            rx="20"
            fill="none"
            stroke="#B9A9BC"
            stroke-width="2"
        />

        <!-- Site name -->
        <text
            x="80" y="98"
            font-family="Georgia, Liberation Serif, serif"
            font-style="italic"
            font-size="42"
            fill="#352B40"
        >${escapeXml(SITE_TITLE)}</text>

        <text
            x="80" y="138"
            font-family="sans-serif"
            font-size="18"
            letter-spacing="3"
            fill="#706674"
        >A PERSONAL DIGITAL GARDEN</text>

        <!-- Category badge -->
        <rect
            x="80" y="185"
            width="${badgeWidth}" height="46"
            rx="23"
            fill="${color}"
        />

        <text
            x="${80 + badgeWidth / 2}" y="215"
            font-family="sans-serif"
            font-size="18"
            font-weight="bold"
            text-anchor="middle"
            letter-spacing="1"
            fill="#352B40"
        >${escapeXml(categoryName)}</text>

        <!-- Article title -->
        <text
            x="80" y="${titleY}"
            font-family="Georgia, Liberation Serif, serif"
            font-size="${fontSize}"
            fill="#352B40"
        >${titleTspans}</text>

        <!-- Footer divider -->
        <path
            d="M80 510 H1120"
            stroke="#DED4D8"
            stroke-width="2"
        />

        <text
            x="80" y="560"
            font-family="sans-serif"
            font-size="24"
            fill="#914C69"
        >notes.kayanhales.org</text>

        <!-- Decorative flower -->
        <g
            transform="translate(1090 550)"
            stroke="#B87991"
            stroke-width="5"
            stroke-linecap="round"
        >
            <path d="M-18 0 H18"/>
            <path d="M0 -18 V18"/>
            <path d="M-13 -13 L13 13"/>
            <path d="M-13 13 L13 -13"/>
        </g>
    </svg>`;
}

export const GET: APIRoute = async ({ props }) => {
    const { title, category } = props as {
        title: string;
        category: string;
    };

    const svg = buildSvg(title, category);

    const png = await sharp(Buffer.from(svg))
        .png()
        .toBuffer();

    return new Response(new Uint8Array(png), {
        headers: {
            'Content-Type': 'image/png',
            'Cache-Control': 'public, max-age=3600',
        },
    });
};
