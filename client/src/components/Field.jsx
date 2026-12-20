export const inputClass = "w-full rounded border px-3 py-2";
export const buttonClass =
  "rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700";

export default function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

// items: [{ id, name }]
export function Select({ items, placeholder, ...props }) {
  return (
    <select className={inputClass} {...props}>
      <option value="">{placeholder}</option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>{item.name}</option>
      ))}
    </select>
  );
}