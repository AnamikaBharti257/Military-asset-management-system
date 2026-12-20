import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../constants/roles";
import Field, { Select, inputClass } from "./Field";

const empty = { from: "", to: "", baseId: "", equipmentTypeId: "" };

export default function FilterBar({ bases, equipmentTypes, onApply }) {
  const { user } = useAuth();
  const [draft, setDraft] = useState(empty);
  const set = (e) => setDraft({ ...draft, [e.target.name]: e.target.value });

  const apply = (e) => {
    e.preventDefault();
    // Send only the filters that have a value
    const clean = Object.fromEntries(Object.entries(draft).filter(([, v]) => v !== ""));
    onApply(clean);
  };

  const reset = () => {
    setDraft(empty);
    onApply({});
  };

  return (
    <form onSubmit={apply} className="mb-4 flex flex-wrap items-end gap-3 rounded bg-white p-4 shadow">
      <Field label="From">
        <input type="date" name="from" value={draft.from} onChange={set} className={inputClass} />
      </Field>
      <Field label="To">
        <input type="date" name="to" value={draft.to} onChange={set} className={inputClass} />
      </Field>

      {/* Only Admin can pick a base; others are locked to their own */}
      {user.role === ROLES.ADMIN && (
        <Field label="Base">
          <Select name="baseId" value={draft.baseId} onChange={set} items={bases} placeholder="All bases" />
        </Field>
      )}

      <Field label="Equipment Type">
        <Select
          name="equipmentTypeId"
          value={draft.equipmentTypeId}
          onChange={set}
          items={equipmentTypes}
          placeholder="All types"
        />
      </Field>

      <button type="submit" className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white">
        Apply
      </button>
      <button type="button" onClick={reset} className="rounded border px-4 py-2 text-sm">
        Reset
      </button>
    </form>
  );
}