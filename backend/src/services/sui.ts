import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import dotenv from 'dotenv';

dotenv.config();

const network = (process.env.SUI_NETWORK as 'mainnet' | 'testnet' | 'devnet' | 'localnet') || 'testnet';

export const suiClient = new SuiClient({
    url: getFullnodeUrl(network),
});

// Placeholder - Replace with actual deployed package ID
export const PACKAGE_ID = process.env.PACKAGE_ID || '0x0'; 
