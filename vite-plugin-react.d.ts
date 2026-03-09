// Type declaration for @vitejs/plugin-react
// This resolves the IDE "Cannot find module" false positive.
// The actual module is resolved at runtime by Vite — no behaviour change.
declare module "@vitejs/plugin-react" {
    import type { Plugin } from "vite";
    interface ReactPluginOptions {
        include?: string | RegExp | (string | RegExp)[];
        exclude?: string | RegExp | (string | RegExp)[];
        jsxRuntime?: "classic" | "automatic";
        babel?: Record<string, unknown>;
        fastRefresh?: boolean;
    }
    function react(options?: ReactPluginOptions): Plugin;
    export default react;
}
