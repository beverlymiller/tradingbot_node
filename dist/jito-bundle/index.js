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
exports.executeAndConfirmByJito = exports.getRandomValidatorKey = void 0;
const web3_js_1 = require("@solana/web3.js");
const axios_1 = __importStar(require("axios"));
const config_1 = require("../config");
const Raydiumswap_1 = require("../cpmm/Raydiumswap");
const raydium_sdk_v2_1 = require("@raydium-io/raydium-sdk-v2");
const bs58_1 = __importDefault(require("bs58"));
const jitoTipAccounts = [
    'Cw8CFyM9FkoMi7K7Crf6HNQqf4uEMzpKw6QNghXLvLkY',
    'DttWaMuVvTiduZRnguLF7jNxTgiMBZ1hyAumKUiL2KRL',
    '96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5',
    '3AVi9Tg9Uo68tJfuvoKvqKNWKkC5wPdSSdeBnizKZ6jT',
    'HFqU5x63VTqvQss8hp11i4wVV8bD44PvwucfZ2bU7gRe',
    'ADaUMid9yfUytqMBgopwjb2DTLSokTSzL1zt6iGPaS49',
    'ADuUkR4vqLUMWXxW9gh6D6L8pMSawimctcNZ5pGwDcEt',
    'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh',
];
const getRandomValidatorKey = () => {
    const randomValidator = jitoTipAccounts[Math.floor(Math.random() * jitoTipAccounts.length)];
    return new web3_js_1.PublicKey(randomValidator);
};
exports.getRandomValidatorKey = getRandomValidatorKey;
const executeAndConfirmByJito = (connection, payer, jitoFee, bundleTransactionLimit, transactions, latestBlockhash) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (transactions.length > bundleTransactionLimit) {
        console.error('Exceeded bundleTransactionLimit');
        return { confirmed: false, signature: '' };
    }
    config_1.logger.info('Starting Kitty transaction execution...');
    const JitoFeeWallet = (0, exports.getRandomValidatorKey)();
    config_1.logger.trace(`Selected Kitty fee wallet: ${JitoFeeWallet.toBase58()}`);
    try {
        const fee = new raydium_sdk_v2_1.CurrencyAmount(raydium_sdk_v2_1.Currency.SOL, jitoFee, true).raw.toNumber();
        config_1.logger.info(`Calculated fee: ${fee} lamports`);
        const jitTipTxFeeMessage = new web3_js_1.TransactionMessage({
            payerKey: payer.publicKey,
            recentBlockhash: latestBlockhash.blockhash,
            instructions: [
                web3_js_1.SystemProgram.transfer({
                    fromPubkey: payer.publicKey,
                    toPubkey: JitoFeeWallet,
                    lamports: fee,
                }),
            ],
        }).compileToV0Message();
        const jitoFeeTx = new web3_js_1.VersionedTransaction(jitTipTxFeeMessage);
        jitoFeeTx.sign([payer]);
        const jitoTxsignature = bs58_1.default.encode(jitoFeeTx.signatures[0]);
        // Serialize the transactions once here
        const serializedjitoFeeTx = bs58_1.default.encode(jitoFeeTx.serialize());
        let serializedTransaction = [];
        transactions.map((transaction) => {
            // transaction.message.recentBlockhash = blockhash;
            serializedTransaction.push(bs58_1.default.encode(transaction.serialize()));
        });
        const serializedTransactions = [serializedjitoFeeTx, ...serializedTransaction];
        // const serializedTransactions = [serializedjitoFeeTx];
        // https://jito-labs.gitbook.io/mev/searcher-resources/json-rpc-api-reference/url
        const endpoint = 'https://ny.mainnet.block-engine.jito.wtf/api/v1/bundles';
        let flag = false;
        try {
            let result = yield axios_1.default.post(endpoint, {
                jsonrpc: '2.0',
                id: 1,
                method: 'sendBundle',
                params: [serializedTransactions],
            });
            if (result) {
                flag = true;
            }
        }
        catch (error) {
            config_1.logger.error(error.code);
        }
        config_1.logger.info('Sending transactions to endpoints...');
        if (flag) {
            config_1.logger.info(`At least one successful response`);
            config_1.logger.info(`Confirming jito transaction...`);
            return yield (0, Raydiumswap_1.confirm)(connection, jitoTxsignature, latestBlockhash);
        }
        else {
            config_1.logger.info(`No successful responses received for jito`);
        }
        return { confirmed: false, signature: jitoTxsignature };
    }
    catch (error) {
        if (error instanceof axios_1.AxiosError) {
            config_1.logger.info({ error: (_a = error.response) === null || _a === void 0 ? void 0 : _a.data }, 'Failed to execute jito transaction');
        }
        console.error('Error during transaction execution', error);
        return { confirmed: false, signature: '' };
    }
});
exports.executeAndConfirmByJito = executeAndConfirmByJito;
//# sourceMappingURL=index.js.map