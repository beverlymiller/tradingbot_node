"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("./config");
const wallets_json_1 = __importDefault(require("../wallets.json"));
const config_2 = require("./config");
const config_3 = require("./config");
const web3_js_1 = require("@solana/web3.js");
const bs58_1 = __importDefault(require("bs58"));
const fs = __importStar(require("fs"));
const connection = new web3_js_1.Connection(config_1.RPC_ENDPOINT, {
    fetch: config_2.fetchWithTimeout,
    commitment: 'confirmed',
});
function getFormattedDate() {
    const now = new Date();
    const year = String(now.getFullYear()); // Get last two digits of the year
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Get month and pad with zero
    const day = String(now.getDate()).padStart(2, '0'); // Get day and pad with zero
    const hours = String(now.getHours()).padStart(2, '0'); // Get hours and pad with zero
    const minutes = String(now.getMinutes()).padStart(2, '0'); // Get minutes and pad with zero
    const seconds = String(now.getSeconds()).padStart(2, '0'); // Get seconds and pad with zero
    // Combine into the specified format
    return `${year}${month}${day}${hours}${minutes}${seconds}`;
}
let walletArray = [];
let filename = './WalletScanData/';
function scan() {
    return __awaiter(this, void 0, void 0, function* () {
        for (let i = 0; i < wallets_json_1.default.length; i++) {
            try {
                let keypair = (0, config_2.getWallet)(wallets_json_1.default[i].secretKey);
                let token_in_wallet = yield (0, config_2.getTokenAccountBalance)(connection, wallets_json_1.default[i].publicKey, config_1.TOKEN_ADDRESS);
                const walletBalance = yield (0, config_2.getCoinBalance)(connection, keypair.publicKey);
                walletArray.push({
                    publicKey: keypair.publicKey.toBase58(),
                    secretKey: bs58_1.default.encode(keypair.secretKey),
                    tokenBalance: token_in_wallet.uiAmount,
                    solBalance: walletBalance / Math.pow(10, 9),
                });
            }
            catch (e) {
                config_3.logger.info(`[SWAP - SELL - ERROR] ${e}`);
            }
        }
        filename = filename + getFormattedDate() + '.json';
        fs.writeFileSync(filename, JSON.stringify(walletArray));
        config_3.logger.info('Wallet scanning is finished!!');
    });
}
scan();
//# sourceMappingURL=scan.js.map