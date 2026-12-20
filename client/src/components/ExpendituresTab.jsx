import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../constants/roles";
import useModalForm from "../hooks/useModalForm";
import FilterBar from "./FilterBar";
import DataTable from "./DataTable";
import Modal from "./Modal";
import Field, { Select, inputClass, buttonClass } from "./Field";
import { getExpenditures, createExpenditure } from "../services/dataService";
import { formatDate, formatLabel, today } from "../utils/formatters";

const REASONS = ["TRAINING", "OPERATION", "DAMAGED", "WRITTEN_OFF"];

export default function ExpendituresTab({ bases, equipmentTypes }) {
  const { user } = useAuth();
  const [filters, setFilters] = useState({});
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = user.role === ROLES.ADMIN;

  const load = () => {
    setLoading(true);
    getExpenditures(filters)
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filters]);

  const modal = useModalForm(
    () => ({ baseId: "", equipmentTypeId: "", quantity: "", reason: "", expenditureDate: today(), notes: "" }),
    (f) =>
      createExpenditure({
        ...(isAdmin && { baseId: Number(f.baseId) }),
        equipmentTypeId: Number(f.equipmentTypeId),
        quantity: Number(f.quantity),
        reason: f.reason,
        expenditureDate: f.expenditureDate,
        notes: f.notes || undefined,
      }),
    load
  );

  const columns = [
    { header: "Date", render: (r) => formatDate(r.expenditureDate) },
    { header: "Base", render: (r) => r.base.name },
    { header: "Equipment", render: (r) => r.equipmentType.name },
    { header: "Quantity", render: (r) => `${r.quantity} ${r.equipmentType.unit}` },
    { header: "Reason", render: (r) => formatLabel(r.reason) },
    { header: "Recorded by", render: (r) => r.createdBy.name },
  ];

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={modal.openForm} className={buttonClass}>+ New Expenditure</button>
      </div>

      <FilterBar bases={bases} equipmentTypes={equipmentTypes} onApply={setFilters} />
      <DataTable columns={columns} rows={rows} loading={loading} />

      {modal.open && (
        <Modal title="New Expenditure" onClose={modal.close} onSubmit={modal.submit} submitting={modal.saving} error={modal.error}>
          {isAdmin ? (
            <Field label="Base">
              <Select name="baseId" value={modal.form.baseId} onChange={modal.set} items={bases} placeholder="Select base" required />
            </Field>
          ) : (
            <Field label="Base">
              <input disabled value={user.baseName} className={`${inputClass} bg-gray-100`} />
            </Field>
          )}
          <Field label="Equipment Type">
            <Select name="equipmentTypeId" value={modal.form.equipmentTypeId} onChange={modal.set} items={equipmentTypes} placeholder="Select equipment" required />
          </Field>
          <Field label="Quantity">
            <input type="number" min="1" name="quantity" value={modal.form.quantity} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Reason">
            <select name="reason" value={modal.form.reason} onChange={modal.set} className={inputClass} required>
              <option value="">Select reason</option>
              {REASONS.map((r) => (
                <option key={r} value={r}>{formatLabel(r)}</option>
              ))}
            </select>
          </Field>
          <Field label="Date">
            <input type="date" name="expenditureDate" value={modal.form.expenditureDate} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Notes (optional)">
            <input name="notes" value={modal.form.notes} onChange={modal.set} className={inputClass} />
          </Field>
        </Modal>
      )}
    </div>
  );
}