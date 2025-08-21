"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const web3_js_1 = require("@solana/web3.js");
const fs_1 = __importDefault(require("fs"));
const bs58_1 = __importDefault(require("bs58"));
const config_1 = require("./config");
let newWallets = [];
for (let i = 0; i < config_1.NUMBER_OF_WALLETS; i++) {
    // Generating a new random Solana keypair
    const keypair = web3_js_1.Keypair.generate();
    newWallets.push({
        publicKey: keypair.publicKey.toBase58(),
        secretKey: bs58_1.default.encode(keypair.secretKey),
    });
}
fs_1.default.writeFileSync('./wallets.json', JSON.stringify(newWallets));
console.log('Successfully Created!');
console.log("Available wallets:\n", newWallets);
//# sourceMappingURL=wallets.js.map