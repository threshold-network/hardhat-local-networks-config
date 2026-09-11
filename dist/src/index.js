"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHomeConfigDir = exports.getDefaultHomeLocalNetworksConfigPath = exports.readLocalNetworksConfig = exports.readHomeNetworksConfig = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const os_1 = require("os");
const deepmerge_1 = __importDefault(require("deepmerge"));
const config_1 = require("hardhat/config");
const plugins_1 = require("hardhat/plugins");
const utils_1 = require("./utils");
require("./type-extensions");
const HARDHAT_CONFIG_DIR = '.hardhat';
const HARDHAT_NETWORK_CONFIG_FILE = 'networks.json';
(0, config_1.extendConfig)((hardhatConfig, userConfig) => {
    const homeLocalNetworksConfig = readHomeNetworksConfig();
    const localNetworksConfig = readLocalNetworksConfig(hardhatConfig, userConfig);
    const userNetworkConfigs = userConfig.networks || [];
    Object.entries(userNetworkConfigs).forEach(([networkName, userNetworkConfig]) => {
        hardhatConfig.networks[networkName] = deepmerge_1.default.all([
            hardhatConfig.networks[networkName] || {},
            homeLocalNetworksConfig.defaultConfig,
            homeLocalNetworksConfig.networks[networkName] || {},
            localNetworksConfig.defaultConfig,
            userNetworkConfig,
            localNetworksConfig.networks[networkName] || {},
        ]);
    });
    Object.entries(localNetworksConfig.networks).forEach(([networkName, localNetworkConfig]) => {
        if (!hardhatConfig.networks[networkName]) {
            hardhatConfig.networks[networkName] = deepmerge_1.default.all([
                hardhatConfig.networks[networkName] || {},
                homeLocalNetworksConfig.defaultConfig,
                localNetworksConfig.defaultConfig,
                localNetworkConfig,
            ]);
        }
    });
    Object.entries(homeLocalNetworksConfig.networks).forEach(([networkName, localNetworkConfig]) => {
        if (!hardhatConfig.networks[networkName]) {
            hardhatConfig.networks[networkName] = deepmerge_1.default.all([
                hardhatConfig.networks[networkName] || {},
                homeLocalNetworksConfig.defaultConfig,
                localNetworksConfig.defaultConfig,
                localNetworkConfig,
            ]);
        }
    });
});
function readHomeNetworksConfig() {
    const configPath = getDefaultHomeLocalNetworksConfigPath();
    const networksConfig = fs_1.default.existsSync(configPath) ? require(configPath) : {};
    if (!networksConfig.networks)
        networksConfig.networks = [];
    if (!networksConfig.defaultConfig)
        networksConfig.defaultConfig = {};
    return networksConfig;
}
exports.readHomeNetworksConfig = readHomeNetworksConfig;
function readLocalNetworksConfig(hardhatConfig, userConfig) {
    const localNetworksConfigPath = (0, utils_1.parseLocalNetworksConfigPath)(userConfig, hardhatConfig.paths.root);
    if (localNetworksConfigPath && !fs_1.default.existsSync(localNetworksConfigPath)) {
        throw new plugins_1.HardhatPluginError(`hardhat-local-networks-config-plugin`, `configuration file not found under "localNetworksConfig" path: ${userConfig.localNetworksConfig}; ` +
            `resolved path: ${localNetworksConfigPath}`);
    }
    const localNetworksConfig = localNetworksConfigPath ? require(localNetworksConfigPath) : {};
    if (!localNetworksConfig.networks)
        localNetworksConfig.networks = [];
    if (!localNetworksConfig.defaultConfig)
        localNetworksConfig.defaultConfig = {};
    return localNetworksConfig;
}
exports.readLocalNetworksConfig = readLocalNetworksConfig;
function getDefaultHomeLocalNetworksConfigPath() {
    return path_1.default.join(getHomeConfigDir(), HARDHAT_NETWORK_CONFIG_FILE);
}
exports.getDefaultHomeLocalNetworksConfigPath = getDefaultHomeLocalNetworksConfigPath;
function getHomeConfigDir() {
    return path_1.default.join((0, os_1.homedir)(), HARDHAT_CONFIG_DIR);
}
exports.getHomeConfigDir = getHomeConfigDir;
//# sourceMappingURL=index.js.map