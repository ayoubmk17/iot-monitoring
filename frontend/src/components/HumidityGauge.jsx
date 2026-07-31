export default function HumidityGauge({ value }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  const color = value > 60 ? '#22c55e' : value > 30 ? '#eab308' : '#ef4444';

  return (
    <div className="flex flex-col items-center">
      <svg width="180" height="180" className="transform -rotate-90">
        <circle
          cx="90" cy="90" r={radius}
          fill="none"
          stroke="#1e293b"
          strokeWidth="14"
        />
        <circle
          cx="90" cy="90" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center mt-[-130px]">
        <span className="text-5xl font-bold" style={{ color }}>{value}</span>
        <span className="text-sm text-gray-400 mt-1">%</span>
      </div>
    </div>
  );
}
