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
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeAndConfirm = exports.confirm = exports.makeSwapTransaction = exports.getAmountOut = exports.getPoolInfo = void 0;
const raydium_sdk_v2_1 = require("@raydium-io/raydium-sdk-v2");
const web3_js_1 = require("@solana/web3.js");
const config_1 = require("../config");
// Constants at the top level
const POOL_ID = config_1.POOL_ADDRESS;
const JITP_TIP_ACCOUNTS = [
    'Cw8CFyM9FkoMi7K7Crf6HNQqf4uEMzpKw6QNghXLvLkY',
    'DttWaMuVvTiduZRnguLF7jNxTgiMBZ1hyAumKUiL2KRL',
    '96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5',
    '3AVi9Tg9Uo68tJfuvoKvqKNWKkC5wPdSSdeBnizKZ6jT',
    'HFqU5x63VTqvQss8hp11i4wVV8bD44PvwucfZ2bU7gRe',
    'ADaUMid9yfUytqMBgopwjb2DTLSokTSzL1zt6iGPaS49',
    'ADuUkR4vqLUMWXxW9gh6D6L8pMSawimctcNZ5pGwDcEt',
    'DfXygSm4jCyNCybVYYK6DwvWqjKee8pbDmJGcLWNDXjh',
];
/**
 * Returns a random validator public key
 */
const getRandomValidatorKey = () => {
    const randomValidator = JITP_TIP_ACCOUNTS[Math.floor(Math.random() * JITP_TIP_ACCOUNTS.length)];
    return new web3_js_1.PublicKey(randomValidator);
};
const getPoolInfo = (connection, wallet) => __awaiter(void 0, void 0, void 0, function* () {
    const raydium = yield (0, config_1.initSdk)(connection, wallet);
    let poolInfo;
    let poolKeys;
    let tickCache;
    let cpmmPoolInfo;
    let rpcData;
    if (raydium.cluster === 'mainnet') {
        const data = yield raydium.api.fetchPoolById({ ids: POOL_ID });
        poolInfo = data[0];
        if (!(0, config_1.isValidCpmm)(poolInfo.programId))
            throw new Error('target pool is not CPMM pool');
        rpcData = yield raydium.cpmm.getRpcPoolInfo(poolInfo.id, true);
    }
    else {
        const data = yield raydium.cpmm.getPoolInfoFromRpc(POOL_ID);
        poolInfo = data.poolInfo;
        poolKeys = data.poolKeys;
        rpcData = data.rpcData;
    }
    return {
        raydium: raydium,
        poolInfo: poolInfo,
        poolKeys: poolKeys,
        rpcData: rpcData,
    };
});
exports.getPoolInfo = getPoolInfo;
const getAmountOut = (inputAmount, baseIn, rpcData) => __awaiter(void 0, void 0, void 0, function* () {
    return raydium_sdk_v2_1.CurveCalculator.swap(inputAmount, baseIn ? rpcData.baseReserve : rpcData.quoteReserve, baseIn ? rpcData.quoteReserve : rpcData.baseReserve, rpcData.configInfo.tradeFeeRate);
});
exports.getAmountOut = getAmountOut;
const makeSwapTransaction = (raydium, poolInfo, poolKeys, payer, baseIn, slippage, swapResult) => __awaiter(void 0, void 0, void 0, function* () {
    const { transaction, execute } = yield raydium.cpmm.swap({
        poolInfo,
        poolKeys,
        payer,
        baseIn,
        slippage,
        swapResult,
    });
    const { signedTx } = yield execute();
    let transaction1 = signedTx;
    return transaction;
});
exports.makeSwapTransaction = makeSwapTransaction;
const confirm = (connection, signature, latestBlockhash) => __awaiter(void 0, void 0, void 0, function* () {
    const confirmation = yield connection.confirmTransaction({
        signature,
        lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
        blockhash: latestBlockhash.blockhash,
    }, 'confirmed');
    return { confirmed: !confirmation.value.err, signature };
});
exports.confirm = confirm;
const executeAndConfirm = (connection, transaction, latestBlockhash) => __awaiter(void 0, void 0, void 0, function* () {
    config_1.logger.debug('Executing transaction...');
    const signature = yield connection.sendRawTransaction(transaction.serialize(), {
        preflightCommitment: connection.commitment,
    });
    return yield (0, exports.confirm)(connection, signature, latestBlockhash);
});
exports.executeAndConfirm = executeAndConfirm;
function tyepof(secretKey) {
    throw new Error('Function not implemented.');
}
//# sourceMappingURL=Raydiumswap.js.map