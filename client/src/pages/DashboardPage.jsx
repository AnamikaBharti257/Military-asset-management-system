import { useEffect, useState } from "react";
import useMasterData from "../hooks/useMasterData";
import FilterBar from "../components/FilterBar";
import MetricCard from "../components/MetricCard";
import NetMovementModal from "../components/NetMovementModal";
import { getDashboard } from "../services/dataService";

export default function DashboardPage() {
  const { bases, equipmentTypes } = useMasterData();
  const [filters, setFilters] = useState({});
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    getDashboard(filters)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load dashboard"))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Dashboard</h1>

      <FilterBar bases={bases} equipmentTypes={equipmentTypes} onApply={setFilters} />

      {error && <div className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">{error}</div>}
      {loading && <div className="py-6 text-center text-gray-500">Loading...</div>}

      {data && !loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard label="Opening Balance" value={data.openingBalance} hint="Stock at the start of the period" />
          <MetricCard
            label="Net Movement"
            value={data.netMovement}
            hint="Purchases + Transfers In − Transfers Out (click for details)"
            onClick={() => setShowDetails(true)}
          />
          <MetricCard label="Closing Balance" value={data.closingBalance} hint="Opening + Net Movement − Expended" />
          <MetricCard label="Assigned" value={data.assigned} hint="Given to personnel in this period" />
          <MetricCard label="Expended" value={data.expended} hint="Used up in this period" />
        </div>
      )}

      {showDetails && <NetMovementModal filters={filters} onClose={() => setShowDetails(false)} />}
    </div>
  );
}