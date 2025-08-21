import { Connection, Keypair, PublicKey, VersionedTransaction, BlockhashWithExpiryBlockHeight } from '@solana/web3.js';
export declare const getRandomValidatorKey: () => PublicKey;
export declare const executeAndConfirmByJito: (connection: Connection, payer: Keypair, jitoFee: string, bundleTransactionLimit: number, transactions: Array<VersionedTransaction>, latestBlockhash: BlockhashWithExpiryBlockHeight) => Promise<{
    confirmed: boolean;
    signature: string;
}>;
