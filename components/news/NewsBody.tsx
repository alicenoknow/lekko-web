/** Renders plain-text post content; blank lines separate paragraphs. */
export default function NewsBody({ content }: { content: string }) {
    return (
        <>
            {content
                .split(/\n{2,}/)
                .filter((p) => p.trim())
                .map((paragraph, i) => (
                    <p key={i} className='leading-relaxed whitespace-pre-line'>
                        {paragraph}
                    </p>
                ))}
        </>
    );
}
