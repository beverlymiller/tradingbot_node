"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.txVersion = exports.COMPUTE_UNIT_PRICE = exports.COMPUTE_UNIT_LIMIT = exports.SLIPPAGE = exports.JITO_FEE = exports.IS_TOKEN_2022 = exports.BUFFER = exports.TRANSACTION_COUNT_PER_BUNDLE = exports.SEND_SOL_AMOUNT = exports.NUMBER_OF_WALLETS = exports.MAX_BUY_QUANTITY = exports.MIN_BUY_QUANTITY = exports.MAX_SELL_QUANTITY = exports.MIN_SELL_QUANTITY = exports.MIN_TRADE_WAIT = exports.MAX_TRADE_WAIT = exports.MIN_TIME = exports.MAX_TIME = exports.TOKEN_ADDRESS = exports.POOL_ADDRESS = exports.YOUR_WALLET_SECRET_KEY = exports.RPC_ENDPOINT = exports.NETWORK = exports.GATHER_WALLET_ADDRESS = exports.JITO_FEE_PAYER_PRIVATE_KEY = exports.PROVIDER_PRIVATE_KEY = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const logger_1 = require("./logger");
const raydium_sdk_v2_1 = require("@raydium-io/raydium-sdk-v2");
dotenv_1.default.config();
const retrieveEnvVariable = (variableName, logger) => {
    const variable = process.env[variableName] || '';
    if (!variable) {
        logger.error(`${variableName} is not set`);
        process.exit(1);
    }
    return variable;
};
exports.PROVIDER_PRIVATE_KEY = retrieveEnvVariable('PROVIDER_PRIVATE_KEY', logger_1.logger);
exports.JITO_FEE_PAYER_PRIVATE_KEY = retrieveEnvVariable('JITO_FEE_PAYER_PRIVATE_KEY', logger_1.logger);
exports.GATHER_WALLET_ADDRESS = retrieveEnvVariable('GATHER_WALLET_ADDRESS', logger_1.logger);
// Connection
exports.NETWORK = 'mainnet-beta';
exports.RPC_ENDPOINT = retrieveEnvVariable('RPC_ENDPOINT', logger_1.logger);
exports.YOUR_WALLET_SECRET_KEY = retrieveEnvVariable('YOUR_WALLET_SECRET_KEY', logger_1.logger);
exports.POOL_ADDRESS = retrieveEnvVariable('POOL_ADDRESS', logger_1.logger);
exports.TOKEN_ADDRESS = retrieveEnvVariable('TOKEN_ADDRESS', logger_1.logger);
exports.MAX_TIME = Number(retrieveEnvVariable('MAX_TIME', logger_1.logger));
exports.MIN_TIME = Number(retrieveEnvVariable('MIN_TIME', logger_1.logger));
exports.MAX_TRADE_WAIT = Number(retrieveEnvVariable('MAX_TRADE_WAIT', logger_1.logger));
exports.MIN_TRADE_WAIT = Number(retrieveEnvVariable('MIN_TRADE_WAIT', logger_1.logger));
exports.MIN_SELL_QUANTITY = Number(retrieveEnvVariable('MIN_SELL_QUANTITY', logger_1.logger));
exports.MAX_SELL_QUANTITY = Number(retrieveEnvVariable('MAX_SELL_QUANTITY', logger_1.logger));
exports.MIN_BUY_QUANTITY = Number(retrieveEnvVariable('MIN_BUY_QUANTITY', logger_1.logger));
exports.MAX_BUY_QUANTITY = Number(retrieveEnvVariable('MAX_BUY_QUANTITY', logger_1.logger));
exports.NUMBER_OF_WALLETS = Number(retrieveEnvVariable('NUMBER_OF_WALLETS', logger_1.logger));
exports.SEND_SOL_AMOUNT = Number(retrieveEnvVariable('SEND_SOL_AMOUNT', logger_1.logger));
exports.TRANSACTION_COUNT_PER_BUNDLE = Number(retrieveEnvVariable('TRANSACTION_COUNT_PER_BUNDLE', logger_1.logger));
exports.BUFFER = Number(retrieveEnvVariable('BUFFER', logger_1.logger));
exports.IS_TOKEN_2022 = Boolean(retrieveEnvVariable('IS_TOKEN_2022', logger_1.logger) === 'true');
exports.JITO_FEE = retrieveEnvVariable('JITO_FEE', logger_1.logger);
exports.SLIPPAGE = Number(retrieveEnvVariable('SLIPPAGE', logger_1.logger));
exports.COMPUTE_UNIT_LIMIT = Number(retrieveEnvVariable('COMPUTE_UNIT_LIMIT', logger_1.logger));
exports.COMPUTE_UNIT_PRICE = Number(retrieveEnvVariable('COMPUTE_UNIT_PRICE', logger_1.logger));
exports.txVersion = raydium_sdk_v2_1.TxVersion.V0;
//# sourceMappingURL=constants.js.map