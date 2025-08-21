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
const bn_js_1 = __importDefault(require("bn.js"));
const config_1 = require("./config");
const config_2 = require("./config");
const Raydiumswap_1 = require("./cpmm/Raydiumswap");
const jito_bundle_1 = require("./jito-bundle");
const bs58_1 = __importDefault(require("bs58"));
const wallets_json_1 = __importDefault(require("../wallets.json"));
let cpmmPoolInfomation;
const connection = new web3_js_1.Connection(config_2.RPC_ENDPOINT, {
    fetch: config_1.fetchWithTimeout,
    commitment: 'confirmed',
});
const providerWallet = (0, config_1.getWallet)(config_2.PROVIDER_PRIVATE_KEY);
const jitoFeeWallet = (0, config_1.getWallet)(config_2.JITO_FEE_PAYER_PRIVATE_KEY);
let tokenDecimal;
let transactionCountPerBundle = config_2.TRANSACTION_COUNT_PER_BUNDLE;
let walletArray = [];
let timeout = (0, config_1.getRandomRunTime)(config_2.MIN_TIME, config_2.MAX_TIME);
const main = () => __awaiter(void 0, void 0, void 0, function* () {
    config_1.logger.info(`Randomly Buying & Selling`);
    config_1.logger.info(`We will exit this process after ${timeout} miliseconds...`);
    for (let i = 0; i < config_2.NUMBER_OF_WALLETS; i++) {
        const keypair = (0, config_1.getWallet)(wallets_json_1.default[i].secretKey);
        walletArray = [...walletArray, { wallet: keypair, id: i }];
    }
    yield balance();
});
setInterval(() => {
    if (timeout === 0) {
        config_1.logger.info('process is exited\n\t Times up!');
        process.exit(1);
    }
    timeout--;
}, 1000);
const shuffle = (arr) => {
    return arr.sort((a, b) => {
        return Math.random() - 0.5;
    });
};
const balance = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let bundleTransactions = [];
        if (!tokenDecimal) {
            tokenDecimal = yield (0, config_1.getTokenDecimal)(connection, new web3_js_1.PublicKey(config_2.TOKEN_ADDRESS));
        }
        let walletAmount = walletArray.length;
        if (walletAmount === 0) {
            config_1.logger.info('Please send sol to child wallets.');
            process.exit(1);
        }
        walletArray = [...shuffle(walletArray)];
        for (let i = 0; i < transactionCountPerBundle; i++) {
            const signers = web3_js_1.Keypair.fromSecretKey(new Uint8Array(bs58_1.default.decode(config_2.YOUR_WALLET_SECRET_KEY)));
            //Reconfig transaction number per bundle
            if (transactionCountPerBundle > walletAmount) {
                transactionCountPerBundle = walletAmount;
                i--;
                continue;
            }
            let method = (0, config_1.getRandomRunTime)(1, 2);
            if (!cpmmPoolInfomation) {
                cpmmPoolInfomation = yield (0, Raydiumswap_1.getPoolInfo)(connection, signers);
            }
            const inputMint = cpmmPoolInfomation.poolInfo.mintA.address;
            const baseIn = inputMint === cpmmPoolInfomation.poolInfo.mintA.address;
            const raydium = yield (0, config_1.initSdk)(connection, walletArray[i].wallet);
            console.log(method === 1 ? "Will buy" : "Will sell");
            // 1: buy   2: sell
            if (method === 1) {
                let tokenAmount = (0, config_1.getRandomNumber)(config_2.MIN_BUY_QUANTITY, config_2.MAX_BUY_QUANTITY);
                const lampAmount = yield (0, config_1.getCoinBalance)(connection, walletArray[i].wallet.publicKey);
                let tokenUnitAmount = Number(tokenAmount) * Math.pow(10, tokenDecimal);
                const swapResult = yield (0, Raydiumswap_1.getAmountOut)(new bn_js_1.default(tokenUnitAmount), false, cpmmPoolInfomation.rpcData);
                const solAmount = Number(swapResult.destinationAmountSwapped) * (1 + config_2.SLIPPAGE / 100);
                if (new bn_js_1.default(lampAmount).lt(new bn_js_1.default(solAmount + config_2.BUFFER * Math.pow(10, 9)))) {
                    //Check if it could sell
                    let tokenAmount = (0, config_1.getRandomNumber)(config_2.MIN_SELL_QUANTITY, config_2.MAX_SELL_QUANTITY);
                    let tokenUnitAmount = Number(tokenAmount) * Math.pow(10, tokenDecimal);
                    let token_in_wallet = yield (0, config_1.getTokenAccountBalance)(connection, walletArray[i].wallet.publicKey.toBase58(), config_2.TOKEN_ADDRESS);
                    if (lampAmount / web3_js_1.LAMPORTS_PER_SOL < 0.0015) {
                        walletArray = [...walletArray.filter((item, index) => index !== i)];
                        walletAmount--;
                        i--;
                        continue;
                    }
                    else {
                        if (token_in_wallet.uiAmount > +tokenAmount) {
                            const swapResult = yield (0, Raydiumswap_1.getAmountOut)(new bn_js_1.default(tokenUnitAmount), false, cpmmPoolInfomation.rpcData);
                            const transaction = yield (0, Raydiumswap_1.makeSwapTransaction)(raydium, cpmmPoolInfomation.poolInfo, cpmmPoolInfomation.poolKeys, providerWallet.publicKey, false, 0.1, swapResult);
                            bundleTransactions = [...bundleTransactions, transaction];
                        }
                        else {
                            walletArray = [...walletArray.filter((item, index) => index !== i)];
                            walletAmount--;
                            i--;
                            continue;
                        }
                    }
                }
                else {
                    const swapResult = yield (0, Raydiumswap_1.getAmountOut)(new bn_js_1.default(solAmount), baseIn, cpmmPoolInfomation.rpcData);
                    const transaction = yield (0, Raydiumswap_1.makeSwapTransaction)(raydium, cpmmPoolInfomation.poolInfo, cpmmPoolInfomation.poolKeys, providerWallet.publicKey, baseIn, 0.1, swapResult);
                    bundleTransactions = [...bundleTransactions, transaction];
                }
            }
            else {
                let tokenAmount = (0, config_1.getRandomNumber)(config_2.MIN_SELL_QUANTITY, config_2.MAX_SELL_QUANTITY);
                let lampAmount = yield (0, config_1.getCoinBalance)(connection, walletArray[i].wallet.publicKey);
                let tokenUnitAmount = Number(tokenAmount) * Math.pow(10, tokenDecimal);
                let token_in_wallet = yield (0, config_1.getTokenAccountBalance)(connection, walletArray[i].wallet.publicKey.toBase58(), config_2.TOKEN_ADDRESS);
                if (lampAmount / web3_js_1.LAMPORTS_PER_SOL < 0.0015) {
                    walletArray = [...walletArray.filter((item, index) => index !== i)];
                    walletAmount--;
                    i--;
                }
                else {
                    if (token_in_wallet.uiAmount < +tokenAmount) {
                        const swapResult = yield (0, Raydiumswap_1.getAmountOut)(new bn_js_1.default(tokenUnitAmount), false, cpmmPoolInfomation.rpcData);
                        const solAmount = Number(swapResult.destinationAmountSwapped) * (1 + config_2.SLIPPAGE / 100);
                        if (new bn_js_1.default(lampAmount).lt(new bn_js_1.default(solAmount + config_2.BUFFER * Math.pow(10, 9)))) {
                            walletArray = [...walletArray.filter((item, index) => index !== i)];
                            walletAmount--;
                            i--;
                            continue;
                        }
                        else {
                            const swapResult = yield (0, Raydiumswap_1.getAmountOut)(new bn_js_1.default(solAmount), baseIn, cpmmPoolInfomation.rpcData);
                            const transaction = yield (0, Raydiumswap_1.makeSwapTransaction)(raydium, cpmmPoolInfomation.poolInfo, cpmmPoolInfomation.poolKeys, providerWallet.publicKey, baseIn, 0.1, swapResult);
                            bundleTransactions = [...bundleTransactions, transaction];
                        }
                    }
                    else {
                        const swapResult = yield (0, Raydiumswap_1.getAmountOut)(new bn_js_1.default(tokenUnitAmount), false, cpmmPoolInfomation.rpcData);
                        const transaction = yield (0, Raydiumswap_1.makeSwapTransaction)(raydium, cpmmPoolInfomation.poolInfo, cpmmPoolInfomation.poolKeys, providerWallet.publicKey, false, 0.1, swapResult);
                        bundleTransactions = [...bundleTransactions, transaction];
                    }
                }
            }
        }
        if (transactionCountPerBundle !== config_2.TRANSACTION_COUNT_PER_BUNDLE)
            transactionCountPerBundle++;
        if (bundleTransactions.length) {
            let latestBlockhash = yield connection.getLatestBlockhash();
            const result = yield (0, jito_bundle_1.executeAndConfirmByJito)(connection, jitoFeeWallet, config_1.JITO_FEE, transactionCountPerBundle, bundleTransactions, latestBlockhash);
            console.log("==================== Multi =============", result);
            if (result.confirmed) {
                config_1.logger.info(`https://explorer.jito.wtf/bundle/${result.signature}`);
            }
            else {
                config_1.logger.info(`BlockheightError`);
            }
        }
        else {
            config_1.logger.info('Not found available wallets');
        }
        const wtime = (0, config_1.getRandomRunTime)(config_2.MIN_TRADE_WAIT, config_2.MAX_TRADE_WAIT);
        config_1.logger.info(`waiting ${wtime} miliseconds...`);
        setTimeout(balance, wtime);
    }
    catch (error) {
        console.log(error);
    }
});
main();
//# sourceMappingURL=main.js.map