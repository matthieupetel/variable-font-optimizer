declare module 'lib-font' {
    interface FontOptions {
        skipStyleSheet?: boolean;
        styleRules?: Record<string, string>;
        errorOnStyle?: boolean;
    }

    export class Font {
        constructor(name: string, options?: FontOptions);
        name: string;
        onload: ((evt: CustomEvent<{ font: Font }>) => void) | null;
        onerror: ((evt: CustomEvent) => void) | null;
        fromDataBuffer(buffer: ArrayBuffer, filename: string): Promise<void>;
        opentype: {
            tables: Record<string, any>;
        };
    }
}
