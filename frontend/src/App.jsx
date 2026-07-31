import useHumidityData from './hooks/useHumidityData';
import HumidityGauge from './components/HumidityGauge';
import AlertBanner from './components/AlertBanner';
import HumidityChart from './components/HumidityChart';

export default function App() {
  const { data, loading } = useHumidityData();

  const latest = data.length > 0 ? data[data.length - 1].humidity : null;

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">

        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              Monitoring Irrigation
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Relevé d'humidité du sol en temps réel
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500' : 'bg-green-500'}`} />
            {loading ? 'Connexion...' : 'Connecté'}
          </div>
        </header>

        {latest !== null && <AlertBanner humidity={latest} />}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-gray-900/60 backdrop-blur border border-gray-800 rounded-2xl p-6 flex flex-col items-center justify-center">
            <p className="text-sm text-gray-400 mb-4">Humidité actuelle</p>
            {latest !== null ? (
              <HumidityGauge value={latest} />
            ) : (
              <p className="text-gray-500">En attente de données...</p>
            )}
          </div>

          <div className="md:col-span-2 bg-gray-900/60 backdrop-blur border border-gray-800 rounded-2xl p-6">
            <p className="text-sm text-gray-400 mb-4">Évolution de l'humidité (20 dernières mesures)</p>
            {data.length > 0 ? (
              <HumidityChart data={data} />
            ) : (
              <div className="flex items-center justify-center h-[280px] text-gray-500">
                {loading ? 'Chargement...' : 'Aucune donnée'}
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur border border-gray-800 rounded-2xl p-4 overflow-x-auto">
          <p className="text-sm text-gray-400 mb-3">Dernières mesures</p>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-gray-500 border-b border-gray-800">
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 font-medium">Humidité</th>
                <th className="pb-2 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(-10).reverse().map((row, i) => {
                const d = new Date(row.timestamp);
                const status = row.humidity > 60 ? 'Normal' : row.humidity > 30 ? 'Faible' : 'Critique';
                const statusColor = row.humidity > 60 ? 'text-green-400' : row.humidity > 30 ? 'text-yellow-400' : 'text-red-400';
                return (
                  <tr key={i} className="border-b border-gray-800/50">
                    <td className="py-2 text-gray-300">{d.toLocaleString('fr-FR')}</td>
                    <td className="py-2">{row.humidity}%</td>
                    <td className={`py-2 font-medium ${statusColor}`}>{status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
