import type {NextConfig} from "next";

const nextConfig: NextConfig = {
    turbopack: {
        resolveAlias: {
            fs: {
                browser: './empty-module.ts',
            },
        },
    },
};

export default nextConfig;
