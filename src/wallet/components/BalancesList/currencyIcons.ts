// Import currency icon SVGs
import BTCIcon from 'assets/svgs/BTC.svg';
import ETHIcon from 'assets/svgs/ETH.svg';
import GroupIcon from 'assets/svgs/Group.svg'; // AVAX
import USDTIcon from 'assets/svgs/USDTIcon.svg';
import AlemIcon from 'assets/svgs/ALEM.svg';
import BNBIcon from 'assets/svgs/BNB.svg';
import ADAIcon from 'assets/svgs/ADA.svg'; // Cardano
import LINKCurrencyIcon from 'assets/svgs/LINKCurrency.svg'; // Chainlink
import DollarBtnIcon from 'assets/svgs/dollarBtn.svg'; // USD
import USDCImage from 'assets/images/Usdc.png';

// Currency Icons Enum - Comprehensive list for wallet part
export enum CurrencyIcon {
  BTC = 'BTC',
  ETH = 'ETH',
  AVAX = 'AVAX',
  USDT = 'USDT',
  ALEM = 'ALEM',
  BNB = 'BNB',
  ADA = 'ADA', // Cardano
  LINK = 'LINK', // Chainlink
  USD = 'USD',
  // Add more currencies as needed
}

// Currency to Icon mapping
export const currencyIconMap: Record<string, any> = {
  [CurrencyIcon.BTC]: BTCIcon,
  [CurrencyIcon.ETH]: ETHIcon,
  [CurrencyIcon.AVAX]: GroupIcon,
  [CurrencyIcon.USDT]: USDTIcon,
  [CurrencyIcon.ALEM]: AlemIcon,
  [CurrencyIcon.BNB]: BNBIcon,
  [CurrencyIcon.ADA]: ADAIcon,
  [CurrencyIcon.LINK]: LINKCurrencyIcon,
  [CurrencyIcon.USD]: DollarBtnIcon,
  ['USDC']: USDCImage,
};

/**
 * Get currency icon by symbol
 * @param symbol - Currency symbol (e.g., 'USDT', 'ETH', 'BTC', 'USD', 'EUR')
 * @returns Icon component or null if not found
 */
export const getCurrencyIcon = (symbol: string): any => {
  const upperSymbol = symbol.toUpperCase();
  
  // Check if symbol exists in the mapping
  if (currencyIconMap[upperSymbol]) {
    return currencyIconMap[upperSymbol];
  }
  
  // Return null for default handling (will show text fallback)
  return null;
};

/**
 * Check if currency icon exists
 * @param symbol - Currency symbol
 * @returns boolean indicating if icon exists
 */
export const hasCurrencyIcon = (symbol: string): boolean => {
  const upperSymbol = symbol.toUpperCase();
  return currencyIconMap[upperSymbol] !== undefined;
};

