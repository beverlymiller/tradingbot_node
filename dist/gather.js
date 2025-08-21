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
exports.wallet_2_gather_keypair = void 0;
const config_1 = require("./config");
const wallets_json_1 = __importDefault(require("../wallets.json"));
const config_2 = require("./config");
const config_3 = require("./config");
const web3_js_1 = require("@solana/web3.js");
const Raydiumswap_1 = require("./cpmm/Raydiumswap");
const spl_token_1 = require("@solana/spl-token");
const bs58_1 = __importDefault(require("bs58"));
exports.wallet_2_gather_keypair = web3_js_1.Keypair.fromSecretKey(new Uint8Array(bs58_1.default.decode(config_1.GATHER_WALLET_ADDRESS)));
const connection = new web3_js_1.Connection(config_1.RPC_ENDPOINT, {
    fetch: config_3.fetchWithTimeout,
    commitment: 'confirmed',
});
let walletArray = [];
const getWalletAndgather = () => __awaiter(void 0, void 0, void 0, function* () {
    const toTokenAccount = yield (0, config_1.getTokenAccount)(connection, exports.wallet_2_gather_keypair, new web3_js_1.PublicKey(config_1.TOKEN_ADDRESS), config_3.IS_TOKEN_2022);
    let numberOfWallets = wallets_json_1.default.length;
    for (let i = 0; i < numberOfWallets; i++) {
        const keypair = (0, config_2.getWallet)(wallets_json_1.default[i].secretKey);
        walletArray = [...walletArray, { wallet: keypair, id: i, origin: i % 2 }];
    }
    const gather = (origin) => __awaiter(void 0, void 0, void 0, function* () {
        let mwalletArray = walletArray.filter((item) => item.origin === origin);
        for (let i = 0; i < mwalletArray.length; i++) {
            try {
                let selWallet = mwalletArray[i].wallet;
                try {
                    let fromTokenAccount;
                    try {
                        fromTokenAccount = yield (0, config_1.getTokenAccount)(connection, selWallet, new web3_js_1.PublicKey(config_1.TOKEN_ADDRESS), config_3.IS_TOKEN_2022);
                    }
                    catch (error) {
                        throw new Error(`${selWallet.publicKey.toBase58()} - Can't find Token Account`);
                    }
                    let tokenAmount = yield (0, config_2.getTokenAccountBalance)(connection, selWallet.publicKey.toBase58(), config_1.TOKEN_ADDRESS);
                    if (tokenAmount.amount != 0) {
                        const latestBlockhash = yield connection.getLatestBlockhash();
                        let programId = config_3.IS_TOKEN_2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID;
                        const instructions = [
                            (0, spl_token_1.createTransferInstruction)(fromTokenAccount.address, toTokenAccount.address, selWallet.publicKey, tokenAmount.amount, [], programId),
                            web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: config_1.COMPUTE_UNIT_PRICE }),
                            web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: config_1.COMPUTE_UNIT_LIMIT }),
                        ];
                        const messageV0 = new web3_js_1.TransactionMessage({
                            payerKey: selWallet.publicKey,
                            recentBlockhash: latestBlockhash.blockhash,
                            instructions,
                        }).compileToV0Message();
                        const transaction = new web3_js_1.VersionedTransaction(messageV0);
                        transaction.sign([selWallet]);
                        let result1 = yield (0, Raydiumswap_1.executeAndConfirm)(connection, transaction, latestBlockhash);
                        if (result1.confirmed) {
                            config_3.logger.info(`Token Sent! =>',
                ${selWallet.publicKey.toBase58()},
                https://solscan.io/tx/${result1.signature}`);
                        }
                    }
                }
                catch (error) {
                    config_3.logger.info(`Can't find Token Account! - ${selWallet.publicKey.toBase58()}`);
                }
                const walletBalance = yield (0, config_2.getCoinBalance)(connection, selWallet.publicKey);
                if (walletBalance < 1000000) {
                    console.log(`This wallet(${selWallet.publicKey.toBase58()}) don't have enough coin balance!!`);
                }
                else {
                    const latestBlockhash = yield connection.getLatestBlockhash();
                    const instructions = [
                        web3_js_1.SystemProgram.transfer({
                            fromPubkey: selWallet.publicKey,
                            toPubkey: exports.wallet_2_gather_keypair.publicKey,
                            lamports: walletBalance - 1000000,
                        }),
                        web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: config_1.COMPUTE_UNIT_PRICE }),
                        web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: config_1.COMPUTE_UNIT_LIMIT }),
                    ];
                    const messageV0 = new web3_js_1.TransactionMessage({
                        payerKey: selWallet.publicKey,
                        recentBlockhash: latestBlockhash.blockhash,
                        instructions,
                    }).compileToV0Message();
                    const transaction = new web3_js_1.VersionedTransaction(messageV0);
                    transaction.sign([selWallet]);
                    let result2 = yield (0, Raydiumswap_1.executeAndConfirm)(connection, transaction, latestBlockhash);
                    if (result2.confirmed) {
                        config_3.logger.info(`Sol Sent! =>, ${selWallet.publicKey.toBase58()}, https://solscan.io/tx/${result2.signature}`);
                    }
                }
            }
            catch (e) {
                config_3.logger.info(`[SWAP - SELL - ERROR] ${e}`);
            }
        }
    });
    const callGather = () => __awaiter(void 0, void 0, void 0, function* () {
        if (numberOfWallets === 1) {
            yield gather(0);
        }
        else {
            gather(0);
            gather(1);
        }
    });
    yield callGather();
});
getWalletAndgather();
//# sourceMappingURL=gather.js.map