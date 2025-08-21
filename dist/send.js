"use strict";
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
const web3_js_1 = require("@solana/web3.js");
const fs_1 = __importDefault(require("fs"));
const config_1 = require("./config");
const config_2 = require("./config");
const Raydiumswap_1 = require("./cpmm/Raydiumswap");
const bs58_1 = __importDefault(require("bs58"));
const wallets_json_1 = __importDefault(require("../wallets.json"));
const connection = new web3_js_1.Connection(config_2.RPC_ENDPOINT);
const providerWallet = (0, config_1.getWallet)(config_2.PROVIDER_PRIVATE_KEY);
let tokenDecimal;
let walletArray = [];
const createWalletsAndSendSol = (connection) => __awaiter(void 0, void 0, void 0, function* () {
    tokenDecimal = yield (0, config_1.getTokenDecimal)(connection, new web3_js_1.PublicKey(config_2.TOKEN_ADDRESS));
    const walletBalance = yield (0, config_1.getCoinBalance)(connection, providerWallet.publicKey);
    if (walletBalance / web3_js_1.LAMPORTS_PER_SOL < config_2.SEND_SOL_AMOUNT * config_2.NUMBER_OF_WALLETS) {
        config_1.logger.error('Deposite sol into the provider wallet');
        process.exit(1);
    }
    let diffWalletCount = config_2.NUMBER_OF_WALLETS - wallets_json_1.default.length;
    if (diffWalletCount > 0) {
        let newWallets = [...wallets_json_1.default];
        for (diffWalletCount; diffWalletCount > 0; diffWalletCount--) {
            // Generating a new random Solana keypair
            const keypair = web3_js_1.Keypair.generate();
            newWallets.push({
                publicKey: keypair.publicKey.toBase58(),
                secretKey: bs58_1.default.encode(keypair.secretKey),
            });
        }
        fs_1.default.writeFileSync('../wallets.json', JSON.stringify(newWallets, null, 1));
    }
    for (let i = 0; i < config_2.NUMBER_OF_WALLETS; i++) {
        const keypair = (0, config_1.getWallet)(wallets_json_1.default[i].secretKey);
        walletArray = [...walletArray, { wallet: keypair, id: i }];
    }
    config_1.logger.info('Wallet Checking Now...');
    for (let i = 0; i < config_2.NUMBER_OF_WALLETS; i++) {
        config_1.logger.info(`${i + 1}. Checking ${walletArray[i].wallet.publicKey.toBase58()}`);
        let walletBalance = yield (0, config_1.getCoinBalance)(connection, walletArray[i].wallet.publicKey);
        if (walletBalance < config_2.SEND_SOL_AMOUNT * web3_js_1.LAMPORTS_PER_SOL) {
            let diffBalance = config_2.SEND_SOL_AMOUNT * web3_js_1.LAMPORTS_PER_SOL - walletBalance;
            const latestBlockhash = yield connection.getLatestBlockhash();
            const instructions = [
                web3_js_1.SystemProgram.transfer({
                    fromPubkey: providerWallet.publicKey,
                    toPubkey: walletArray[i].wallet.publicKey,
                    lamports: diffBalance,
                }),
                web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: config_2.COMPUTE_UNIT_PRICE }),
                web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: config_2.COMPUTE_UNIT_LIMIT }),
            ];
            const messageV0 = new web3_js_1.TransactionMessage({
                payerKey: providerWallet.publicKey,
                recentBlockhash: latestBlockhash.blockhash,
                instructions,
            }).compileToV0Message();
            const transaction = new web3_js_1.VersionedTransaction(messageV0);
            transaction.sign([providerWallet]);
            let result;
            try {
                result = yield (0, Raydiumswap_1.executeAndConfirm)(connection, transaction, latestBlockhash);
                if (result.confirmed) {
                    config_1.logger.info(`transaction Sent: https://solscan.io/tx/${result.signature}`);
                }
                else {
                    config_1.logger.error('Transaction sending is failed, retrying now');
                    i--;
                    continue;
                }
            }
            catch (error) {
                config_1.logger.error('Transaction sending is failed, retrying now');
                i--;
                continue;
            }
        }
        config_1.logger.info('This wallet has enough sol balance');
    }
});
createWalletsAndSendSol(connection);
//# sourceMappingURL=send.js.map