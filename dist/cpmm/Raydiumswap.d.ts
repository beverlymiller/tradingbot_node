import { CpmmKeys, Raydium, ApiV3PoolInfoStandardItemCpmm, CpmmRpcData, SwapResult } from '@raydium-io/raydium-sdk-v2';
import { VersionedTransaction, BlockhashWithExpiryBlockHeight, Connection, PublicKey, Keypair } from '@solana/web3.js';
import BN from 'bn.js';
export declare const getPoolInfo: (connection: Connection, wallet: Keypair) => Promise<{
    raydium: Raydium;
    poolInfo: ApiV3PoolInfoStandardItemCpmm;
    poolKeys: CpmmKeys | undefined;
    rpcData: CpmmRpcData;
}>;
export declare const getAmountOut: (inputAmount: BN, baseIn: boolean, rpcData: CpmmRpcData) => Promise<SwapResult>;
export declare const makeSwapTransaction: (raydium: Raydium, poolInfo: ApiV3PoolInfoStandardItemCpmm, poolKeys: CpmmKeys, payer: PublicKey, baseIn: boolean, slippage: number, swapResult: SwapResult) => Promise<VersionedTransaction>;
export declare const confirm: (connection: Connection, signature: string, latestBlockhash: BlockhashWithExpiryBlockHeight) => Promise<{
    confirmed: boolean;
    signature: string;
}>;
export declare const executeAndConfirm: (connection: Connection, transaction: VersionedTransaction, latestBlockhash: BlockhashWithExpiryBlockHeight) => Promise<{
    confirmed: boolean;
    signature?: string;
    error?: string;
}>;
