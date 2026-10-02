'use client';

import {Font} from 'lib-font';

interface AxisValues {
    [tag: string]: number;
}

interface Props {
    font: Font;
    axisValues: AxisValues;
    onChange: (values: AxisValues) => void;
}

const AXIS_NAMES: Record<string, string> = {
    wght: 'Weight',
    wdth: 'Width',
    ital: 'Italic',
    slnt: 'Slant',
    opsz: 'Optical Size',
    GRAD: 'Grade',
    XHGT: 'X-Height',
    YOPQ: 'Y Opaque',
    YTLC: 'LC Y Transparent',
    YTUC: 'UC Y Transparent',
    YTDE: 'Descender Y',
    YTAS: 'Ascender Y',
};

export default function AxesPanel({font, axisValues, onChange}: Props) {
    const fvar = (font.opentype.tables as Record<string, unknown>).fvar as {
        axes: Array<{ tag: string; minValue: number; maxValue: number; defaultValue: number }>;
    } | undefined;

    if (!fvar?.axes?.length) {
        return (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 italic">
                No variable axes found — this may not be a variable font.
            </p>
        );
    }

    function handleChange(tag: string, value: number) {
        onChange({...axisValues, [tag]: value});
    }

    return (
        <div className="flex flex-col gap-6">
            {fvar.axes.map((axis) => {
                const value = axisValues[axis.tag] ?? axis.defaultValue;
                const pct = ((value - axis.minValue) / (axis.maxValue - axis.minValue)) * 100;
                return (
                    <div key={axis.tag} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span
                                    className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-600 dark:text-zinc-400">
                                  {axis.tag}
                                </span>
                                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                  {AXIS_NAMES[axis.tag] ?? axis.tag}
                                </span>
                            </div>
                            <span className="text-sm tabular-nums text-zinc-600 dark:text-zinc-400">
                                {Math.round(value * 10) / 10}
                              </span>
                        </div>
                        <div className="relative flex items-center gap-3 text-xs text-zinc-400">
                            <span className="w-10 text-right tabular-nums">{axis.minValue}</span>
                            <input
                                type="range"
                                min={axis.minValue}
                                max={axis.maxValue}
                                step={(axis.maxValue - axis.minValue) / 1000}
                                value={value}
                                onChange={(e) => handleChange(axis.tag, parseFloat(e.target.value))}
                                className="flex-1 accent-blue-500"
                            />
                            <span className="w-10 tabular-nums">{axis.maxValue}</span>
                        </div>
                        <div className="text-xs text-zinc-400 text-center"
                             style={{marginLeft: `calc(${pct}% * 0.8 + 10%)`}}>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
