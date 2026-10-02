'use client';

import {Font} from 'lib-font';
import {useMemo, useState} from 'react';

interface Props {
    font: Font;
    fontFaceUrl: string;
    fontStyle: string;
}

const CATEGORIES = [
    {label: 'All', range: null},
    {label: 'Basic Latin', range: [0x0020, 0x007f]},
    {label: 'Latin Extended', range: [0x0080, 0x024f]},
    {label: 'Punctuation', range: [0x2000, 0x206f]},
    {label: 'Symbols', range: [0x2100, 0x27bf]},
    {label: 'Arrows', range: [0x2190, 0x21ff]},
] as const;

export default function CharactersPanel({font, fontFaceUrl, fontStyle}: Props) {
    const [category, setCategory] = useState(0);
    const [hoveredChar, setHoveredChar] = useState<number | null>(null);

    const cmap = font.opentype.tables.cmap;

    const allCodePoints = useMemo(() => {
        const points = new Set<number>();
        for (const record of cmap?.encodingRecords ?? []) {
            const subtable = record?.table;
            if (!subtable?.getSupportedCharCodes) continue;
            const ranges = subtable.getSupportedCharCodes() as Array<{ start: number; end: number }>;
            for (const range of ranges) {
                for (let cp = range.start; cp <= range.end; cp++) {
                    if (cp > 0x0008) points.add(cp);
                }
            }
        }
        return Array.from(points).sort((a, b) => a - b);
    }, [cmap]);

    const filtered = useMemo(() => {
        const cat = CATEGORIES[category];
        if (!cat.range) return allCodePoints;
        const [min, max] = cat.range;
        return allCodePoints.filter((cp) => cp >= min && cp <= max);
    }, [allCodePoints, category]);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {allCodePoints.length} characters total
                </p>
                <div className="flex gap-1 flex-wrap justify-end">
                    {CATEGORIES.map((cat, i) => (
                        <button
                            key={cat.label}
                            onClick={() => setCategory(i)}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                                category === i
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            {filtered.length === 0 ? (
                <p className="text-sm text-zinc-400 italic">No characters in this range.</p>
            ) : (
                <div className="grid gap-1" style={{gridTemplateColumns: 'repeat(auto-fill, minmax(5rem, 1fr))'}}>
                    {filtered.map((cp) => {
                        const char = String.fromCodePoint(cp);
                        const isHovered = hoveredChar === cp;
                        return (
                            <div
                                key={cp}
                                onMouseEnter={() => setHoveredChar(cp)}
                                onMouseLeave={() => setHoveredChar(null)}
                                className="relative flex flex-col items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 aspect-square cursor-default transition-colors hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 group"
                            >
                                <span
                                    className="text-5xl leading-none select-none"
                                    style={{fontFamily: `"preview-font"`, fontVariationSettings: fontStyle}}
                                >
                                  {char}
                                </span>
                                {isHovered && (
                                    <div
                                        className="absolute -top-10 left-1/2 -translate-x-1/2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs rounded px-2 py-1 whitespace-nowrap z-10 pointer-events-none shadow">
                                        U+{cp.toString(16).toUpperCase().padStart(4, '0')}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
