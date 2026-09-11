"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseLocalNetworksConfigPath = void 0;
const path_1 = __importDefault(require("path"));
const untildify_1 = __importDefault(require("untildify"));
function parseLocalNetworksConfigPath(userConfig, projectRootPath) {
    const configuredLocalNetworksConfigPath = userConfig.localNetworksConfig;
    if (typeof configuredLocalNetworksConfigPath === 'string' && configuredLocalNetworksConfigPath) {
        const resolvedLocalNetworksConfigPath = (0, untildify_1.default)(configuredLocalNetworksConfigPath);
        const localNetworksConfigPath = path_1.default.isAbsolute(resolvedLocalNetworksConfigPath)
            ? resolvedLocalNetworksConfigPath
            : path_1.default.resolve(projectRootPath, resolvedLocalNetworksConfigPath);
        return localNetworksConfigPath;
    }
}
exports.parseLocalNetworksConfigPath = parseLocalNetworksConfigPath;
//# sourceMappingURL=utils.js.map