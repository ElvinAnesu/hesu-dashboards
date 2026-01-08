export default function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-md shadow p-6 flex flex-col items-center">
      <span className="text-gray-500 text-xs font-medium mb-2">{label}</span>
      <span className="text-3xl font-bold text-blue-800">{value}</span>
    </div>
  );
}
