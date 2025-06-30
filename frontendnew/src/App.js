import React, { useState, useEffect, useCallback } from 'react';

function App() {
  const [arbs, setArbs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [gasInfo, setGasInfo] = useState(null);

  const fetchArbs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3001/api/arbs');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const apiData = await response.json();
      setArbs(apiData);
      // Prendo il gas dalla prima entry valida
      const firstValid = apiData.find(x => x.gasCostEth !== undefined && x.gasCostUsd !== undefined);
      if (firstValid) setGasInfo({ eth: firstValid.gasCostEth, usd: firstValid.gasCostUsd });
    } catch (err) {
      console.error("Errore nel fetching delle opportunità di arbitraggio:", err);
      setError("Impossibile caricare i dati di arbitraggio. Riprova più tardi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArbs();
    const interval = setInterval(fetchArbs, 5000); // Aggiorna ogni 5 secondi
    return () => clearInterval(interval);
  }, [fetchArbs]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-gray-100 p-4 font-inter antialiased">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 mb-2 rounded-lg p-2 inline-block">
          Monitoraggio Arbitraggio DEX
        </h1>
        <p className="text-gray-400 text-lg">Analisi multi-DEX: Uniswap, Sushiswap, KyberSwap (e altri in arrivo). Mostra tutte le coppie e i risultati, anche non profittevoli.</p>
      </header>

      <div className="flex flex-col sm:flex-row items-center justify-between bg-gray-800 p-4 rounded-xl shadow-lg mb-8">
        <div className="flex items-center space-x-4 mb-4 sm:mb-0">
          <span className="text-gray-300 font-semibold text-lg">Ethereum Mainnet</span>
          <p className="text-gray-500 text-sm">
            Opportunità e dettagli da Uniswap, Sushiswap, KyberSwap. Tutte le coppie, breakdown completo.
          </p>
        </div>
        <button
          onClick={fetchArbs}
          className={`flex items-center px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition duration-300 ease-in-out ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={loading}
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <span className="font-bold">Aggiorna Dati</span>
          )}
        </button>
      </div>

      {gasInfo && (
        <div className="mb-4 text-center">
          <span className="inline-block bg-gray-700 text-yellow-300 px-4 py-2 rounded-lg font-bold text-lg">
            Costo Gas stimato: {gasInfo.eth.toFixed(6)} ETH ({gasInfo.usd.toFixed(2)} USD)
          </span>
        </div>
      )}

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative mb-8 shadow-md" role="alert">
          <strong className="font-bold">Errore:</strong>
          <span className="block sm:inline ml-2">{error}</span>
        </div>
      )}

      {loading && arbs.length === 0 && (
        <div className="text-center py-10 text-blue-400">
          <p className="text-xl">Caricamento delle opportunità di arbitraggio...</p>
        </div>
      )}

      <div className="overflow-x-auto bg-gray-800 rounded-xl shadow-lg p-6">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider rounded-tl-lg">Coppia</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Compra su</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Prezzo acquisto</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Vendi su</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Prezzo vendita</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Profitto lordo</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Gas fee (ETH)</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Flash Loan Fee</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Profitto netto (ETH)</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {arbs.length === 0 && (
              <tr><td colSpan={10} className="text-center py-6 text-gray-400">Nessuna opportunità trovata.</td></tr>
            )}
            {arbs.map((item, idx) => (
              <tr key={idx} className={item.isProfitable ? 'bg-green-900 bg-opacity-30 hover:bg-green-800 hover:bg-opacity-40' : 'bg-gray-800 hover:bg-gray-700'}>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">{item.pair}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-blue-300">{item.buyDex || '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-yellow-400">{item.buyPrice ? `${item.buyPrice} ${item.pair.split('/')[1]}` : '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-blue-300">{item.sellDex || '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-yellow-400">{item.sellPrice ? `${item.sellPrice} ${item.pair.split('/')[1]}` : '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-green-200">{item.grossProfit !== undefined ? item.grossProfit.toFixed(6) : '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-yellow-200">{item.gasCostEth !== undefined ? item.gasCostEth.toFixed(6) : '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-yellow-200">{item.flashLoanFee !== undefined ? item.flashLoanFee.toFixed(6) : '-'}</td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${item.isProfitable ? 'text-green-500' : 'text-red-500'}`}>{item.netProfit !== undefined ? item.netProfit.toFixed(6) : 'N/A'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-bold">
                  {item.isProfitable ? <span className="text-green-400">PROFITTO</span> : <span className="text-gray-400">No</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="text-center text-gray-500 text-sm mt-10">
        <p>Analisi multi-DEX: Uniswap, Sushiswap, KyberSwap. Mostra tutte le coppie e i dettagli, anche non profittevoli.</p>
        <p>Dati recuperati da <code>http://localhost:3001/api/arbs</code>.</p>
      </footer>
    </div>
  );
}

export default App;
