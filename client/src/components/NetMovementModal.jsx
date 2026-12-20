import { useEffect, useState } from "react";
import { getNetMovementDetails } from "../services/dataService";
import { formatDate } from "../utils/formatters";

function Section({ title, total, headers, rows, renderRow }) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold">{title}</h3>
        <span className="rounded bg-slate-100 px-2 py-1 text-sm font-semibold">Total: {total}</span>
      </div>
      <div className="overflow-x-auto rounded border">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              {headers.map((h) => (
                <th key={h} className="whitespace-nowrap px-3 py-2 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="px-3 py-4 text-center text-gray-500">No records</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t">
                  {renderRow(row).map((cell, i) => (
                    <td key={i} className="whitespace-nowrap px-3 py-2">{cell}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function NetMovementModal({ filters, onClose }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getNetMovementDetails(filters)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load details"));
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-full w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Net Movement Details</h2>
          <button onClick={onClose} className="text-gray-500">✕</button>
        </div>

        {error && <div className="rounded bg-red-100 p-2 text-sm text-red-700">{error}</div>}
        {!data && !error && <div className="py-6 text-center text-gray-500">Loading...</div>}

        {data && (
          <>
            <Section
              title="Purchases"
              total={data.purchases.total}
              headers={["Date", "Base", "Equipment", "Quantity"]}
              rows={data.purchases.rows}
              renderRow={(r) => [
                formatDate(r.purchaseDate),
                r.base.name,
                r.equipmentType.name,
                `${r.quantity} ${r.equipmentType.unit}`,
              ]}
            />
            <Section
              title="Transfers In"
              total={data.transfersIn.total}
              headers={["Date", "From", "To", "Equipment", "Quantity"]}
              rows={data.transfersIn.rows}
              renderRow={(r) => [
                formatDate(r.transferDate),
                r.fromBase.name,
                r.toBase.name,
                r.equipmentType.name,
                `${r.quantity} ${r.equipmentType.unit}`,
              ]}
            />
            <Section
              title="Transfers Out"
              total={data.transfersOut.total}
              headers={["Date", "From", "To", "Equipment", "Quantity"]}
              rows={data.transfersOut.rows}
              renderRow={(r) => [
                formatDate(r.transferDate),
                r.fromBase.name,
                r.toBase.name,
                r.equipmentType.name,
                `${r.quantity} ${r.equipmentType.unit}`,
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}