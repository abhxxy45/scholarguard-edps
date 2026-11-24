import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Preferences } from '@capacitor/preferences';
import apiClient from '../api/axiosClient';

const ServerConfigContext = createContext(null);

const DEFAULT_CONFIG = {
  ip: '127.0.0.1',
  port: 8081,
  prefix: '/api',
};

const STORAGE_KEY = 'edps_server_config';

const isValidPrivateIPv4 = (ip) => {
  if (!ip || typeof ip !== 'string') return false;
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  for (const part of parts) {
    const num = parseInt(part, 10);
    if (isNaN(num) || num < 0 || num > 255) return false;
    if (part.length > 1 && part[0] === '0') return false;
  }
  const firstOctet = parseInt(parts[0], 10);
  const secondOctet = parseInt(parts[1], 10);
  const isPrivate = 
    (firstOctet === 10) ||
    (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
    (firstOctet === 192 && secondOctet === 168) ||
    (firstOctet === 127);
  return isPrivate;
};

const buildBaseURL = (config) => {
  return `http://${config.ip}:${config.port}${config.prefix}`;
};

export const ServerConfigProvider = ({ children }) => {
  const [config, setConfigState] = useState(DEFAULT_CONFIG);
  const [baseURL, setBaseURL] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('unknown');
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState(null);

  const updateBaseURL = useCallback((newConfig) => {
    const url = buildBaseURL(newConfig);
    setBaseURL(url);
    apiClient.defaults.baseURL = url;
  }, []);

  const loadConfig = useCallback(async () => {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEY });
      if (value) {
        const savedConfig = JSON.parse(value);
        const mergedConfig = { ...DEFAULT_CONFIG, ...savedConfig };
        setConfigState(mergedConfig);
        updateBaseURL(mergedConfig);
      } else if (import.meta.env.VITE_API_BASE_URL) {
        const envURL = import.meta.env.VITE_API_BASE_URL;
        const match = envURL.match(/^https?:\/\/([^:]+):(\d+)(\/.*)?$/);
        if (match) {
          const mergedConfig = { ...DEFAULT_CONFIG, ip: match[1], port: parseInt(match[2], 10), prefix: match[3] || '/api' };
          setConfigState(mergedConfig);
          updateBaseURL(mergedConfig);
        } else {
          updateBaseURL(DEFAULT_CONFIG);
        }
      } else {
        updateBaseURL(DEFAULT_CONFIG);
      }
    } catch (e) {
      console.warn('Failed to load server config:', e);
      updateBaseURL(DEFAULT_CONFIG);
    } finally {
      setIsLoading(false);
    }
  }, [updateBaseURL]);

  const saveConfig = useCallback(async (newConfig) => {
    try {
      await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(newConfig) });
      setConfigState(newConfig);
      updateBaseURL(newConfig);
      return true;
    } catch (e) {
      console.error('Failed to save server config:', e);
      return false;
    }
  }, [updateBaseURL]);

  const verifyConnection = useCallback(async (testConfig) => {
    const testURL = buildBaseURL(testConfig);
    try {
      const response = await fetch(`${testURL}/status`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) return false;
      const data = await response.json();
      return data.status === 'ONLINE' && data.databaseConnected === true;
    } catch (e) {
      return false;
    }
  }, []);

  const connect = useCallback(async (ip, port = 8081) => {
    if (!isValidPrivateIPv4(ip)) {
      setConnectionError('Invalid IP address. Please enter a valid private IPv4 address (e.g., 10.x.x.x, 192.168.x.x, 172.16-31.x.x, 127.0.0.1).');
      setConnectionStatus('failed');
      return false;
    }

    const testConfig = { ...DEFAULT_CONFIG, ip, port };
    setIsConnecting(true);
    setConnectionError(null);
    setConnectionStatus('connecting');

    const success = await verifyConnection(testConfig);

    if (success) {
      const saved = await saveConfig(testConfig);
      if (saved) {
        setConnectionStatus('connected');
        setConnectionError(null);
        return true;
      } else {
        setConnectionError('Failed to save configuration.');
        setConnectionStatus('failed');
        return false;
      }
    } else {
      setConnectionError('Cannot reach backend at this address. Verify the IP, port, and that the Spring Boot server is running.');
      setConnectionStatus('failed');
      return false;
    }
  }, [saveConfig, verifyConnection]);

  const checkConnection = useCallback(async () => {
    if (!config.ip) {
      setConnectionStatus('not_configured');
      return false;
    }
    setConnectionStatus('checking');
    const success = await verifyConnection(config);
    setConnectionStatus(success ? 'connected' : 'disconnected');
    return success;
  }, [config, verifyConnection]);

  const clearError = useCallback(() => {
    setConnectionError(null);
    if (connectionStatus === 'failed') {
      setConnectionStatus(config.ip ? 'disconnected' : 'not_configured');
    }
  }, [config.ip, connectionStatus]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  useEffect(() => {
    if (!isLoading && config.ip) {
      checkConnection();
    }
  }, [isLoading, config.ip, checkConnection]);

  const value = {
    config,
    baseURL,
    connectionStatus,
    isLoading,
    isConnecting,
    connectionError,
    connect,
    checkConnection,
    clearError,
    isConfigured: !!config.ip,
  };

  return (
    <ServerConfigContext.Provider value={value}>
      {children}
    </ServerConfigContext.Provider>
  );
};

export const useServerConfig = () => {
  const context = useContext(ServerConfigContext);
  if (!context) {
    throw new Error('useServerConfig must be used within a ServerConfigProvider');
  }
  return context;
};

export default ServerConfigContext;