export default function AlertBanner({ humidity }) {
  if (humidity >= 30) return null;

  return (
    <div className="bg-red-900/40 border border-red-700 rounded-xl p-4 flex items-center gap-3 animate-pulse">
      <span className="text-3xl">⚠️</span>
      <div>
        <p className="font-semibold text-red-400 text-lg">Besoin d'arrosage</p>
        <p className="text-sm text-red-300">
          Humidité critique : {humidity}% — irrigation recommandée
        </p>
      </div>
    </div>
  );
}
