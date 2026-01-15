export const getThemeColors = (theme: 'dark' | 'light') => {
  if (theme === 'light') {
    return {
      background: '#ffffff',
      textColor: '#000000',
      gridColor: '#f0f0f0',
      upColor: '#10b981',
      downColor: '#ef4444',
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444'
    };
  } else {
    return {
      background: '#000000',
      textColor: '#ffffff',
      gridColor: '#1a1a1a',
      upColor: '#26a69a',
      downColor: '#ef5350',
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350'
    };
  }
};
