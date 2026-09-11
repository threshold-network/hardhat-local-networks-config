import { HardhatRuntimeEnvironment } from 'hardhat/types';
declare module 'mocha' {
    interface Context {
        hre: HardhatRuntimeEnvironment;
    }
}
export declare function useEnvironment(projectPath: string, homePath?: string): void;
//# sourceMappingURL=index.d.ts.map