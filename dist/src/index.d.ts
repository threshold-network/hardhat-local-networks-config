import { HardhatConfig, NetworksUserConfig, NetworkUserConfig, HardhatUserConfig } from 'hardhat/types';
import "./type-extensions";
export interface LocalNetworksConfig {
    networks?: NetworksUserConfig;
    defaultConfig?: NetworkUserConfig;
}
interface LocalNetworksConfigInternal extends LocalNetworksConfig {
    networks: NetworksUserConfig;
    defaultConfig: NetworkUserConfig;
}
export declare function applyLocalNetworksConfig(hardhatConfig: HardhatConfig, userConfig: HardhatUserConfig): void;
export declare function readHomeNetworksConfig(): LocalNetworksConfigInternal;
export declare function readLocalNetworksConfig(hardhatConfig: HardhatConfig, userConfig: HardhatUserConfig): LocalNetworksConfigInternal;
export declare function getDefaultHomeLocalNetworksConfigPath(): string;
export declare function getHomeConfigDir(): string;
export {};
//# sourceMappingURL=index.d.ts.map