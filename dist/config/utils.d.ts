import { Raydium } from '@raydium-io/raydium-sdk-v2';
import { Connection, PublicKey, Signer, Keypair } from '@solana/web3.js';
import { Account } from '@solana/spl-token';
export declare const initSdk: (connection: Connection, owner: Keypair) => Promise<Raydium>;
export declare function sleep(ms: number): Promise<unknown>;
export declare const isValidCpmm: (id: string) => boolean;
export declare function getWallet(wallet: string): Keypair;
export declare function getTokenAccountBalance(connection: Connection, wallet: string, mint_token: string): Promise<{
    uiAmount: any;
    amount: any;
}>;
export declare const fetchWithTimeout: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
export declare const getTokenDecimal: (connection: Connection, tokenAddress: PublicKey) => Promise<number>;
export declare const getRandomNumber: (min: number, max: number) => string;
export declare const getRandomRunTime: (min: number, max: number) => number;
export declare const getCoinBalance: (connection: Connection, pubKey: PublicKey) => Promise<number>;
export declare const getTokenBalance: (connection: Connection, tokenAccount: Account) => Promise<number>;
export declare const getTokenAccount: (connection: Connection, wallet: Signer, tokenAddress: PublicKey, is_token_2022?: boolean) => Promise<Account>;
