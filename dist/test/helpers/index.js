"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useEnvironment = void 0;
const plugins_testing_1 = require("hardhat/plugins-testing");
function useEnvironment(projectPath, homePath) {
    let previousCWD;
    let previousHome;
    beforeEach('Loading hardhat environment', function () {
        previousCWD = process.cwd();
        process.chdir(projectPath);
        if (homePath) {
            previousHome = process.env.HOME;
            process.env.HOME = homePath;
        }
        this.hre = require('hardhat');
        this.userNetworks = require(`${projectPath}/hardhat.config.ts`).networks;
        this.resolvedNetworks = this.hre.config.networks;
    });
    afterEach('Resetting hardhat', function () {
        (0, plugins_testing_1.resetHardhatContext)();
        process.chdir(previousCWD);
        if (homePath) {
            process.env.HOME = previousHome;
        }
    });
}
exports.useEnvironment = useEnvironment;
//# sourceMappingURL=index.js.map