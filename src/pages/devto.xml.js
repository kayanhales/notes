
import rss from '@astrojs/rss';
import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';
import { SITE_TITLE } from '../consts';
import { getPublishedPosts } from '../utils/posts';

const parser = new MarkdownIt({
    html: false,
    linkify: true,
});

export async function GET(context) {
    const posts = await getPublishedPosts();

    const syndicatedPosts = posts
        .filter(({ data }) =>
            !data.draft &&
            (
                data.syndicate === true ||
                (
                    data.category === 'technology' &&
                    data.syndicate !== false
                )
            )
        )
        .sort((a, b) =>
            b.data.pubDate.valueOf() -
            a.data.pubDate.valueOf()
        );

    return rss({
        title: `${SITE_TITLE} — Technology & Research`,
        description: 'Technical articles, tutorials, and selected research.',
        site: context.site,
        items: syndicatedPosts.map((post) => {
            const link = `/blog/${post.id}/`;
            const originalUrl = new URL(link, context.site).href;

            const content = sanitizeHtml(
                parser.render(post.body ?? ''),
                {
                    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
                        'img',
                        'figure',
                        'figcaption',
                        'del',
                    ]),
                    allowedAttributes: {
                        ...sanitizeHtml.defaults.allowedAttributes,
                        code: ['class'],
                        img: ['src', 'alt', 'title'],
                    },
                    transformTags: {
                        a: (tagName, attribs) => ({
                            tagName,
                            attribs: {
                                ...attribs,
                                ...(attribs.href && {
                                    href: new URL(
                                        attribs.href,
                                        originalUrl
                                    ).href,
                                }),
                            },
                        }),
                        img: (tagName, attribs) => ({
                            tagName,
                            attribs: {
                                ...attribs,
                                ...(attribs.src && {
                                    src: new URL(
                                        attribs.src,
                                        originalUrl
                                    ).href,
                                }),
                            },
                        }),
                    },
                }
            );

            return {
                title: post.data.title,
                description: post.data.description,
                pubDate: post.data.pubDate,
                categories: post.data.tags,
                link,
                content: `${content}
                    <hr />
                    <p>Originally published on
                    <a href="${originalUrl}">my personal blog</a>.
                    Visit <a href="${context.site.href}">
                    notes.kayanhales.org</a> for more articles.</p>`,
            };
        }),
    });
}
