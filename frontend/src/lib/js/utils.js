/**
 * Formats a number to a readable string 
 * example
 * 12345 -> 12.3K
 * 12000.0 -> 12K
 * 
 * @param {number} num Number to format.
 * @returns {string} Formatted string.
 * @author Nathan Naylin
 */
export const formatNumToReadableStr = (num = 0) => {
  if (num === undefined || num === null || isNaN(Number(num))) {
    return '0';
  }
  num = Number(num);

  // 1 Billion
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
  }
  // 1 Million
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  // 1000
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }

  return num.toFixed(0);
}