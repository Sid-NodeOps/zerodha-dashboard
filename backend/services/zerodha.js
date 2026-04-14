/**
 * Mock Zerodha Kite API service.
 * In production replace fetchZerodhaHoldings with real Kite Connect SDK calls.
 */
export async function fetchZerodhaHoldings() {
  // Simulate realistic Zerodha API network latency
  await new Promise(r => setTimeout(r, 800));

  return [
    {
      symbol: 'INFY',
      name: 'Infosys Ltd',
      industry: 'Information Technology',
      qty: 50,
      avgBuyPrice: 1420.50,
      ltp: 1654.30,
      pe: 24.8,
      pb: 7.2
    },
    {
      symbol: 'TCS',
      name: 'Tata Consultancy Services',
      industry: 'Information Technology',
      qty: 20,
      avgBuyPrice: 3200.00,
      ltp: 3892.45,
      pe: 31.5,
      pb: 13.8
    },
    {
      symbol: 'HDFCBANK',
      name: 'HDFC Bank Ltd',
      industry: 'Banking',
      qty: 100,
      avgBuyPrice: 1580.00,
      ltp: 1723.60,
      pe: 18.2,
      pb: 2.9
    },
    {
      symbol: 'RELIANCE',
      name: 'Reliance Industries',
      industry: 'Energy',
      qty: 30,
      avgBuyPrice: 2450.00,
      ltp: 2891.75,
      pe: 27.4,   // overvalued PE for Energy sector (max is 20)
      pb: 4.1     // overvalued PB for Energy sector (max is 3.5)
    },
    {
      symbol: 'SUNPHARMA',
      name: 'Sun Pharmaceutical',
      industry: 'Pharmaceuticals',
      qty: 75,
      avgBuyPrice: 980.00,
      ltp: 1189.20,
      pe: 38.6,
      pb: 5.4
    },
    {
      symbol: 'HINDUNILVR',
      name: 'Hindustan Unilever',
      industry: 'FMCG',
      qty: 40,
      avgBuyPrice: 2350.00,
      ltp: 2698.50,
      pe: 58.3,
      pb: 14.2
    },
    {
      symbol: 'TATAMOTORS',
      name: 'Tata Motors Ltd',
      industry: 'Automobile',
      qty: 200,
      avgBuyPrice: 450.00,
      ltp: 812.30,
      pe: 9.4,    // undervalued PE for Automobile (min is 12)
      pb: 2.8
    },
    {
      symbol: 'ADANIPORTS',
      name: 'Adani Ports & SEZ',
      industry: 'Infrastructure',
      qty: 60,
      avgBuyPrice: 720.00,
      ltp: 1248.60,
      pe: 42.1,   // overvalued PE for Infrastructure (max is 35)
      pb: 6.8     // overvalued PB for Infrastructure (max is 5)
    },
    {
      symbol: 'WIPRO',
      name: 'Wipro Ltd',
      industry: 'Information Technology',
      qty: 150,
      avgBuyPrice: 380.00,
      ltp: 452.75,
      pe: 22.1,
      pb: 4.8
    },
    {
      symbol: 'AXISBANK',
      name: 'Axis Bank Ltd',
      industry: 'Banking',
      qty: 80,
      avgBuyPrice: 890.00,
      ltp: 1089.40,
      pe: 12.8,
      pb: 2.1
    },
    {
      symbol: 'DRREDDY',
      name: "Dr. Reddy's Laboratories",
      industry: 'Pharmaceuticals',
      qty: 25,
      avgBuyPrice: 4800.00,
      ltp: 5634.80,
      pe: 19.3,   // slightly below Pharma min of 18 → borderline UNDERVALUED
      pb: 3.8
    },
    {
      symbol: 'TITAN',
      name: 'Titan Company Ltd',
      industry: 'Consumer Goods',
      qty: 35,
      avgBuyPrice: 2800.00,
      ltp: 3456.90,
      pe: 88.4,   // well above Consumer Goods max of 70
      pb: 24.6    // well above Consumer Goods max of 20
    }
  ];
}
