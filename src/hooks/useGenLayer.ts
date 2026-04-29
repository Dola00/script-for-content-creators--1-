import { useState, useEffect, useCallback } from 'react';
import { createClient, createAccount } from 'genlayer-js';
// Using studionet as a more standard export if simulator is missing
import * as chains from 'genlayer-js/chains';

const CONTRACT_ADDRESS = (import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000";

export function useGenLayer() {
  const [client, setClient] = useState<any>(null);
  const [account, setAccount] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const newAccount = createAccount();
      // Dynamically pick a chain or fallback to a custom one
      const chain = (chains as any).studionet || (chains as any).simulator || { id: 61999, rpcUrl: 'https://studio.genlayer.com/api' };
      
      const newClient = createClient({
        chain,
        account: newAccount,
      });
      setAccount(newAccount);
      setClient(newClient);
      setIsConnected(true);
    } catch (err: any) {
      console.error("Failed to initialize GenLayer client", err);
      setError(err.message);
    }
  }, []);

  const readContract = useCallback(async (functionName: string, args: any[] = []) => {
    if (!client) return null;
    try {
      setLoading(true);
      const result = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName,
        args,
      });
      return result;
    } catch (err: any) {
      console.error(`Error reading ${functionName}:`, err);
      // For demo purposes, we'll return mock data if the contract isn't deployed
      return null;
    } finally {
      setLoading(false);
    }
  }, [client]);

  const writeContract = useCallback(async (functionName: string, args: any[] = []) => {
    if (!client) return null;
    try {
      setLoading(true);
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName,
        args,
      });
      return hash;
    } catch (err: any) {
      console.error(`Error writing to ${functionName}:`, err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [client]);

  return {
    client,
    account,
    isConnected,
    loading,
    error,
    readContract,
    writeContract,
  };
}
