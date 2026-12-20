// columns: [{ header: "Date", render: (row) => ... }]
export default function DataTable({ columns, rows, loading }) {
  return (
    <div className="overflow-x-auto rounded bg-white shadow">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>
            {columns.map((col) => (
              <th key={col.header} className="whitespace-nowrap px-4 py-3 font-semibold">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={columns.length} className="px-4 py-6 text-center text-gray-500">Loading...</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-6 text-center text-gray-500">No records found</td></tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className="border-t">
                {columns.map((col) => (
                  <td key={col.header} className="whitespace-nowrap px-4 py-3">{col.render(row)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}