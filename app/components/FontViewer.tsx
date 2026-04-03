'use client';

import {parse, Font} from 'opentype.js';
import {useEffect, useMemo, useRef, useState} from 'react';
import FontUpload from './FontUpload';
import AxesPanel from './AxesPanel';
import CharactersPanel from './CharactersPanel';
import FeaturesPanel from './FeaturesPanel';

type Tab = 'axes' | 'characters' | 'features';

export default function FontViewer() {
    const [font, setFont] = useState<Font | null>(null);
    const [fontName, setFontName] = useState('');
    const [fontFaceUrl, setFontFaceUrl] = useState('');
    const [axisValues, setAxisValues] = useState<Record<string, number>>({});
    const [activeTab, setActiveTab] = useState<Tab>('axes');
    const fontFaceRef = useRef<FontFace | null>(null);
    const objectUrlRef = useRef<string | null>(null);

    function handleFontLoaded(buffer: ArrayBuffer, fileName: string) {
        const parsed = parse(buffer);

        setFont(parsed);
        setFontName(fileName.replace(/\.[^.]+$/, ''));

        // Initialize axis values to defaults
        const fvar = (parsed.tables as Record<string, unknown>).fvar as {
            axes: Array<{ tag: string; defaultValue: number }>;
        } | undefined;

        const defaults: Record<string, number> = {};

        fvar?.axes?.forEach((axis) => {
            defaults[axis.tag] = axis.defaultValue;
        });
        setAxisValues(defaults);

        // Load font face for preview
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);

        const mime = fileName.endsWith('.woff2')
            ? 'font/woff2'
            : fileName.endsWith('.woff')
                ? 'font/woff'
                : 'font/ttf';
        const blob = new Blob([buffer], {type: mime});
        const url = URL.createObjectURL(blob);

        objectUrlRef.current = url;
        setFontFaceUrl(url);

        if (fontFaceRef.current) {
            document.fonts.delete(fontFaceRef.current);
        }

        const face = new FontFace('preview-font', `url(${url})`);

        fontFaceRef.current = face;
        face.load().then(() => document.fonts.add(face));
    }

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
            if (fontFaceRef.current) document.fonts.delete(fontFaceRef.current);
        };
    }, []);

    const fontStyle = useMemo(() => {
        const entries = Object.entries(axisValues);

        if (!entries.length) return '';

        return entries.map(([tag, val]) => `"${tag}" ${val}`).join(', ');
    }, [axisValues]);

    const meta = useMemo(() => {
        if (!font) return null;

        const name = font.tables.name as Record<string, Record<number, string>>;
        const get = (id: number) => {
            const rec = name[String(id)] ?? name[id];
            if (!rec) return null;
            return rec[1033] ?? rec[0] ?? Object.values(rec)[0] ?? null;
        };

        return {
            family: get(1),
            style: get(2),
            version: get(5),
            designer: get(9),
            description: get(10),
            license: get(13),
        };
    }, [font]);

    const tabs: Array<{ id: Tab; label: string }> = [
        {id: 'axes', label: 'Variable Axes'},
        {id: 'characters', label: 'Characters'},
        {id: 'features', label: 'Features'},
    ];

    if (!font) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-zinc-50 dark:bg-zinc-900">
                <div className="w-full max-w-2xl flex flex-col gap-8">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                            Variable Font Inspector
                        </h1>
                        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
                            Inspect characters, OpenType features, and variable axes of any font file.
                        </p>
                    </div>
                    <FontUpload onFontLoaded={handleFontLoaded}/>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 flex flex-col">
            {/* Header */}
            <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800 px-6 py-4">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                        <button
                            onClick={() => {
                                setFont(null);
                                setFontName('');
                            }}
                            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors shrink-0"
                            aria-label="Load another font"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
                            </svg>
                        </button>
                        <div className="min-w-0">
                            <h1
                                className="text-xl font-bold truncate text-zinc-900 dark:text-zinc-100"
                                style={{fontFamily: '"preview-font"', fontVariationSettings: fontStyle || 'normal'}}
                            >
                                {meta?.family ?? fontName}
                            </h1>
                            {(meta?.style || meta?.version) && (
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                                    {[meta.style, meta.version].filter(Boolean).join(' · ')}
                                </p>
                            )}
                        </div>
                    </div>
                    {meta?.designer && (
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 shrink-0 hidden sm:block">
                            by {meta.designer}
                        </p>
                    )}
                </div>
            </header>

            <main className="flex-1 flex flex-col lg:flex-row gap-0 lg:gap-8 p-6">
                {/* Preview pane */}
                <div className="lg:w-80 shrink-0 flex flex-col gap-4">
                    <div
                        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800 p-6 flex flex-col gap-4">
                        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Preview</p>
                        <div
                            className="text-5xl leading-tight wrap-break-word text-zinc-900 dark:text-zinc-100"
                            style={{
                                fontFamily: '"preview-font"',
                                fontVariationSettings: fontStyle || 'normal',
                            }}
                        >
                            AaBbCc
                        </div>
                        <div
                            className="text-2xl leading-relaxed text-zinc-700 dark:text-zinc-300"
                            style={{
                                fontFamily: '"preview-font"',
                                fontVariationSettings: fontStyle || 'normal',
                            }}
                        >
                            The quick brown fox jumps over the lazy dog.
                        </div>
                        <div
                            className="text-2xl leading-relaxed text-zinc-700 dark:text-zinc-300"
                            style={{
                                fontFamily: '"preview-font"',
                                fontVariationSettings: fontStyle || 'normal',
                            }}
                        >
                            0123456789 !@#$%^&*
                        </div>
                    </div>

                    {meta?.description && (
                        <div
                            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800 p-4">
                            <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">About</p>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-6">
                                {meta.description}
                            </p>
                        </div>
                    )}
                </div>

                {/* Main panel */}
                <div className="flex-1 min-w-0 flex flex-col gap-4 mt-4 lg:mt-0">
                    {/* Tabs */}
                    <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-fit">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-1.5 rounded-lg text-base font-medium cursor-pointer transition-all ${
                                    activeTab === tab.id
                                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Tab content */}
                    <div
                        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800 p-6">
                        {activeTab === 'axes' && (
                            <AxesPanel font={font} axisValues={axisValues} onChange={setAxisValues}/>
                        )}
                        {activeTab === 'characters' && (
                            <CharactersPanel font={font} fontFaceUrl={fontFaceUrl} fontStyle={fontStyle}/>
                        )}
                        {activeTab === 'features' && (
                            <FeaturesPanel font={font} fontStyle={fontStyle}/>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
