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
exports.getTokenAccount = exports.getTokenBalance = exports.getCoinBalance = exports.getRandomRunTime = exports.getRandomNumber = exports.getTokenDecimal = exports.fetchWithTimeout = exports.isValidCpmm = exports.initSdk = void 0;
exports.sleep = sleep;
exports.getWallet = getWallet;
exports.getTokenAccountBalance = getTokenAccountBalance;
const raydium_sdk_v2_1 = require("@raydium-io/raydium-sdk-v2");
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const bs58_1 = __importDefault(require("bs58"));
const bip39_1 = require("bip39");
const ed25519_hd_key_1 = require("ed25519-hd-key");
const logger_1 = require("./logger");
const constants_1 = require("./constants");
const Raydiumswap_1 = require("../cpmm/Raydiumswap");
// export const connection = new Connection(RPC_ENDPOINT); //<YOUR_RPC_URL>
// export const owner: Keypair = Keypair.fromSecretKey(bs58.decode(YOUR_WALLET_SECRET_KEY));
// const VALID_PROGRAM_ID = new Set([CREATE_CPMM_POOL_PROGRAM.toBase58(), DEV_CREATE_CPMM_POOL_PROGRAM.toBase58()])
const initSdk = (connection, owner) => __awaiter(void 0, void 0, void 0, function* () {
    const cluster = 'mainnet'; // 'mainnet' | 'devnet'
    const raydium = yield raydium_sdk_v2_1.Raydium.load({
        owner,
        connection,
        cluster,
        disableFeatureCheck: true,
        disableLoadToken: true,
        blockhashCommitment: 'finalized',
    });
    return raydium;
});
exports.initSdk = initSdk;
function sleep(ms) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield new Promise((resolve) => setTimeout(resolve, ms));
    });
}
const isValidCpmm = (id) => new Set([raydium_sdk_v2_1.CREATE_CPMM_POOL_PROGRAM.toBase58(), raydium_sdk_v2_1.DEV_CREATE_CPMM_POOL_PROGRAM.toBase58()]).has(id);
exports.isValidCpmm = isValidCpmm;
function getWallet(wallet) {
    // most likely someone pasted the private key in binary format
    if (wallet.startsWith('[')) {
        const raw = new Uint8Array(JSON.parse(wallet));
        return web3_js_1.Keypair.fromSecretKey(raw);
    }
    // most likely someone pasted mnemonic
    if (wallet.split(' ').length > 1) {
        const seed = (0, bip39_1.mnemonicToSeedSync)(wallet, '');
        const path = `m/44'/501'/0'/0'`; // we assume it's first path
        return web3_js_1.Keypair.fromSeed((0, ed25519_hd_key_1.derivePath)(path, seed.toString('hex')).key);
    }
    // most likely someone pasted base58 encoded private key
    return web3_js_1.Keypair.fromSecretKey(bs58_1.default.decode(wallet));
}
function getTokenAccountBalance(connection, wallet, mint_token) {
    return __awaiter(this, void 0, void 0, function* () {
        const token_account = yield connection.getParsedTokenAccountsByOwner(new web3_js_1.PublicKey(wallet), { programId: spl_token_1.TOKEN_PROGRAM_ID }, 'confirmed');
        const token_2022_accounts = yield connection.getParsedTokenAccountsByOwner(new web3_js_1.PublicKey(wallet), { programId: spl_token_1.TOKEN_PROGRAM_ID }, 'confirmed');
        let token_accounts = [...token_account.value, ...token_2022_accounts.value];
        for (const account of token_accounts) {
            const parsedAccountInfo = account.account.data;
            if (parsedAccountInfo.parsed.info.mint === mint_token) {
                return {
                    uiAmount: parsedAccountInfo.parsed.info.tokenAmount.uiAmount,
                    amount: parsedAccountInfo.parsed.info.tokenAmount.amount,
                };
            }
        }
        return {
            uiAmount: 0,
            amount: 0,
        };
    });
}
const fetchWithTimeout = (input, init) => __awaiter(void 0, void 0, void 0, function* () {
    const maxRetries = 300; // Number of retry attempts
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            yield sleep(200);
            let res = yield Promise.race([
                fetch(input, init), // This fetch call returns a Promise<Response>
                // Timeout Promise that rejects after 5 seconds
                new Promise((_, reject) => setTimeout(() => reject(new Error('Request Timeout')), 5000)),
            ]);
            if (res.status === 429 /* Too many requests */) {
                throw Error();
            }
            return res;
        }
        catch (error) {
            if (attempt === maxRetries) {
                // If it's the last attempt, reject the promise
                break;
            }
            // Wait for a brief moment before retrying (optional)
            yield new Promise((resolve) => setTimeout(resolve, 1000)); // Optionally wait for 1 second before retrying
        }
    }
    // If we exit the loop without returning, throw an error (this should not happen)
    throw new Error('Request Timeout');
});
exports.fetchWithTimeout = fetchWithTimeout;
const getTokenDecimal = (connection, tokenAddress) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield sleep(200);
        const tokenSupply = yield connection.getTokenSupply(tokenAddress);
        return tokenSupply.value.decimals;
    }
    catch (error) {
        logger_1.logger.error('getTokenDecimal');
        throw error;
    }
});
exports.getTokenDecimal = getTokenDecimal;
const getRandomNumber = (min, max) => {
    const result = Math.random() * (max - min) + min;
    return result.toFixed(6);
};
exports.getRandomNumber = getRandomNumber;
const getRandomRunTime = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1) + min);
};
exports.getRandomRunTime = getRandomRunTime;
const getCoinBalance = (connection, pubKey) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield sleep(200);
        return yield connection.getBalance(pubKey);
    }
    catch (error) {
        logger_1.logger.error('getCoinBalance');
        throw error;
    }
});
exports.getCoinBalance = getCoinBalance;
const getTokenBalance = (connection, tokenAccount) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        yield sleep(200);
        const balance = yield connection.getTokenAccountBalance(tokenAccount.address);
        return ((_a = balance === null || balance === void 0 ? void 0 : balance.value) === null || _a === void 0 ? void 0 : _a.uiAmount) ? (_b = balance === null || balance === void 0 ? void 0 : balance.value) === null || _b === void 0 ? void 0 : _b.uiAmount : 0;
    }
    catch (error) {
        throw error;
    }
});
exports.getTokenBalance = getTokenBalance;
const getTokenAccount = (connection_1, wallet_1, tokenAddress_1, ...args_1) => __awaiter(void 0, [connection_1, wallet_1, tokenAddress_1, ...args_1], void 0, function* (connection, wallet, tokenAddress, is_token_2022 = false) {
    try {
        yield sleep(200);
        let programId = is_token_2022 ? spl_token_1.TOKEN_2022_PROGRAM_ID : spl_token_1.TOKEN_PROGRAM_ID;
        const associatedToken = (0, spl_token_1.getAssociatedTokenAddressSync)(new web3_js_1.PublicKey(tokenAddress), wallet.publicKey, false, programId);
        // This is the optimal logic, considering TX fee, client-side computation, RPC roundtrips and guaranteed idempotent.
        // Sadly we can't do this atomically.
        let account;
        try {
            account = yield (0, spl_token_1.getAccount)(connection, associatedToken, 'confirmed', programId);
        }
        catch (error) {
            // TokenAccountNotFoundError can be possible if the associated address has already received some lamports,
            // becoming a system account. Assuming program derived addressing is safe, this is the only case for the
            // TokenInvalidAccountOwnerError in this code path.
            if (error instanceof spl_token_1.TokenAccountNotFoundError || error instanceof spl_token_1.TokenInvalidAccountOwnerError) {
                // As this isn't atomic, it's possible others can create associated accounts meanwhile.
                try {
                    const instructions = [
                        (0, spl_token_1.createAssociatedTokenAccountInstruction)(wallet.publicKey, associatedToken, wallet.publicKey, tokenAddress, programId),
                        web3_js_1.ComputeBudgetProgram.setComputeUnitPrice({ microLamports: constants_1.COMPUTE_UNIT_PRICE }),
                        web3_js_1.ComputeBudgetProgram.setComputeUnitLimit({ units: constants_1.COMPUTE_UNIT_LIMIT }),
                    ];
                    const latestBlockhash = yield connection.getLatestBlockhash();
                    const messageV0 = new web3_js_1.TransactionMessage({
                        payerKey: wallet.publicKey,
                        recentBlockhash: latestBlockhash.blockhash,
                        instructions,
                    }).compileToV0Message();
                    const transaction = new web3_js_1.VersionedTransaction(messageV0);
                    transaction.sign([wallet]);
                    let result1 = yield (0, Raydiumswap_1.executeAndConfirm)(connection, transaction, latestBlockhash);
                    if (!result1.confirmed) {
                        console.log(result1.error);
                        process.exit(1);
                    }
                }
                catch (error) {
                    // Ignore all errors; for now there is no API-compatible way to selectively ignore the expected
                    // instruction error if the associated account exists already.
                }
                // Now this should always succeed
                account = yield (0, spl_token_1.getAccount)(connection, associatedToken, 'confirmed', programId);
            }
            else {
                throw error;
            }
        }
        if (!account.mint.equals(tokenAddress))
            throw new spl_token_1.TokenInvalidMintError();
        if (!account.owner.equals(wallet.publicKey))
            throw new spl_token_1.TokenInvalidOwnerError();
        return account;
    }
    catch (error) {
        throw error;
    }
});
exports.getTokenAccount = getTokenAccount;
//# sourceMappingURL=utils.js.map