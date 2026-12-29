// Dichiarazioni minime di @playwright/test per il typecheck: i tipi completi sono nella libreria
declare module "@playwright/test" {
    export const test: any;
    export const expect: any;
    export const devices: any;
    export function defineConfig(config: any): any;
}
