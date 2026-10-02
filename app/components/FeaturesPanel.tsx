'use client';

import {Font} from 'lib-font';
import {useMemo, useState} from 'react';

interface Props {
    font: Font;
    fontStyle: string;
}

const FEATURE_NAMES: Record<string, { name: string; description: string }> = {
    liga: {
        name: 'Standard Ligatures',
        description: 'Replaces sequences of glyphs with a single combined glyph (fi, fl, etc.)'
    },
    dlig: {name: 'Discretionary Ligatures', description: 'Optional ligatures that may be used for stylistic effect'},
    calt: {name: 'Contextual Alternates', description: 'Substitutes glyphs based on their context'},
    swsh: {name: 'Swash', description: 'Replaces default glyphs with swash variants'},
    hist: {name: 'Historical Forms', description: 'Replaces default forms with historical variants'},
    ss01: {name: 'Stylistic Set 1', description: 'A collection of glyph variants that form a coherent design'},
    ss02: {name: 'Stylistic Set 2', description: 'A collection of glyph variants that form a coherent design'},
    ss03: {name: 'Stylistic Set 3', description: 'A collection of glyph variants that form a coherent design'},
    ss04: {name: 'Stylistic Set 4', description: 'A collection of glyph variants that form a coherent design'},
    ss05: {name: 'Stylistic Set 5', description: 'A collection of glyph variants that form a coherent design'},
    ss06: {name: 'Stylistic Set 6', description: 'A collection of glyph variants that form a coherent design'},
    ss07: {name: 'Stylistic Set 7', description: 'A collection of glyph variants that form a coherent design'},
    ss08: {name: 'Stylistic Set 8', description: 'A collection of glyph variants that form a coherent design'},
    onum: {name: 'Oldstyle Figures', description: 'Replaces lining figures with oldstyle figures'},
    pnum: {name: 'Proportional Figures', description: 'Replaces tabular figures with proportionally-spaced figures'},
    tnum: {name: 'Tabular Figures', description: 'Replaces proportional figures with tabular figures'},
    lnum: {name: 'Lining Figures', description: 'Replaces oldstyle figures with lining figures'},
    sups: {name: 'Superscript', description: 'Replaces glyphs with superscript variants'},
    subs: {name: 'Subscript', description: 'Replaces glyphs with subscript variants'},
    frac: {name: 'Fractions', description: 'Replaces sequences with proper fraction glyphs'},
    ordn: {name: 'Ordinals', description: 'Replaces ordinal number sequences with ordinal glyphs'},
    smcp: {name: 'Small Capitals', description: 'Replaces lowercase letters with small capitals'},
    c2sc: {name: 'Capitals to Small Caps', description: 'Replaces uppercase letters with small capitals'},
    pcap: {name: 'Petite Capitals', description: 'Replaces lowercase letters with petite capitals'},
    unic: {name: 'Unicase', description: 'Allows for a mix of upper and small-cap glyphs'},
    cpsp: {name: 'Capital Spacing', description: 'Adjusts inter-glyph spacing for all-capital text'},
    kern: {name: 'Kerning', description: 'Adjusts inter-glyph spacing in normal- or wide-set text'},
    aalt: {name: 'Access All Alternates', description: 'All alternates for a character'},
    salt: {
        name: 'Stylistic Alternates',
        description: 'Either replaces with, or displays list of, stylistic alternatives for the character'
    },
    zero: {name: 'Slashed Zero', description: 'Distinguishes the digit zero from the letter O'},
    sinf: {name: 'Scientific Inferiors', description: 'Replaces lining or oldstyle figures with inferior figures'},
    dnom: {name: 'Denominators', description: 'Replaces default numerals with denominator numerals'},
    numr: {name: 'Numerators', description: 'Replaces default numerals with numerator numerals'},
};

const PREVIEW_TEXTS: Record<string, string> = {
    liga: 'fi fl ff ffi ffl',
    dlig: 'ct st sp',
    calt: 'AaBbCc',
    frac: '1/2 3/4 1/3',
    onum: '0123456789',
    lnum: '0123456789',
    tnum: '0123456789',
    pnum: '0123456789',
    sups: 'abcdefgh',
    subs: 'abcdefgh',
    smcp: 'Hello World',
    c2sc: 'HELLO WORLD',
    zero: '0O',
};

export default function FeaturesPanel({font, fontStyle}: Props) {
    const [enabledFeatures, setEnabledFeatures] = useState<Set<string>>(new Set());

    const features = useMemo(() => {
        const gsub = (font.opentype.tables as Record<string, unknown>).GSUB as {
            featureList?: {
                featureRecords?: Array<{ featureTag: string }>;
            };
        } | undefined;

        const gpos = (font.opentype.tables as Record<string, unknown>).GPOS as {
            featureList?: {
                featureRecords?: Array<{ featureTag: string }>;
            };
        } | undefined;

        const tags = new Set<string>();
        gsub?.featureList?.featureRecords?.forEach((f) => tags.add(f.featureTag));
        gpos?.featureList?.featureRecords?.forEach((f) => tags.add(f.featureTag));

        return Array.from(tags).sort();
    }, [font]);

    if (!features.length) {
        return (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 italic">
                No OpenType features found.
            </p>
        );
    }

    function toggleFeature(tag: string) {
        setEnabledFeatures((prev) => {
            const next = new Set(prev);
            if (next.has(tag)) next.delete(tag);
            else next.add(tag);
            return next;
        });
    }

    const featureSettings = Array.from(enabledFeatures)
        .map((tag) => `"${tag}" 1`)
        .join(', ');

    const previewStyle: React.CSSProperties = {
        fontFamily: '"preview-font"',
        fontVariationSettings: fontStyle || 'normal',
        fontFeatureSettings: featureSettings || 'normal',
    };

    return (
        <div className="flex flex-col gap-4">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {features.length} features found — click to toggle and preview
            </p>

            {enabledFeatures.size > 0 && (
                <div
                    className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20 p-4">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-mono mb-2">
                        font-feature-settings: {featureSettings}
                    </p>
                    <p className="text-3xl leading-relaxed" style={previewStyle}>
                        The quick brown fox jumps over the lazy dog. 0123456789 fi fl ffi
                    </p>
                </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
                {features.map((tag) => {
                    const info = FEATURE_NAMES[tag];
                    const enabled = enabledFeatures.has(tag);
                    const previewText = PREVIEW_TEXTS[tag] ?? 'AaBbCcDd 0123456789';
                    return (
                        <button
                            key={tag}
                            onClick={() => toggleFeature(tag)}
                            className={`text-left rounded-xl border p-3 transition-all ${
                                enabled
                                    ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-700'
                                    : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-400">
                                          {tag}
                                        </span>
                                        {info && (
                                            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                                            {info.name}
                                          </span>
                                        )}
                                    </div>
                                    {info && (
                                        <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">
                                            {info.description}
                                        </p>
                                    )}
                                </div>
                                <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 transition-colors ${
                                    enabled
                                        ? 'bg-blue-500 border-blue-500'
                                        : 'border-zinc-300 dark:border-zinc-600'
                                }`}/>
                            </div>
                            <div
                                className="mt-2 text-lg leading-snug"
                                style={{
                                    fontFamily: '"preview-font"',
                                    fontVariationSettings: fontStyle || 'normal',
                                    fontFeatureSettings: enabled ? `"${tag}" 1` : `"${tag}" 0`,
                                }}
                            >
                                {previewText}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
