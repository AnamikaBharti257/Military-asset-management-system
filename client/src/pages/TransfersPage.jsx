import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../constants/roles";
import useMasterData from "../hooks/useMasterData";
import useModalForm from "../hooks/useModalForm";
import FilterBar from "../components/FilterBar";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Field, { Select, inputClass, buttonClass } from "../components/Field";
import { getTransfers, createTransfer } from "../services/dataService";
import { formatDate, formatDateTime, today } from "../utils/formatters";

export default function TransfersPage() {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useMasterData();
  const [filters, setFilters] = useState({});
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = user.role === ROLES.ADMIN;

  const load = () => {
    setLoading(true);
    getTransfers(filters)
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filters]);

  const modal = useModalForm(
    () => ({ fromBaseId: "", toBaseId: "", equipmentTypeId: "", quantity: "", transferDate: today(), notes: "" }),
    (f) =>
      createTransfer({
        ...(isAdmin && { fromBaseId: Number(f.fromBaseId) }),
        toBaseId: Number(f.toBaseId),
        equipmentTypeId: Number(f.equipmentTypeId),
        quantity: Number(f.quantity),
        transferDate: f.transferDate,
        notes: f.notes || undefined,
      }),
    load
  );

  // The destination list excludes the sending base
  const senderId = isAdmin ? Number(modal.form.fromBaseId) : user.baseId;
  const destinationBases = bases.filter((b) => b.id !== senderId);

  const columns = [
    { header: "Transfer Date", render: (r) => formatDate(r.transferDate) },
    { header: "From", render: (r) => r.fromBase.name },
    { header: "To", render: (r) => r.toBase.name },
    { header: "Equipment", render: (r) => r.equipmentType.name },
    { header: "Quantity", render: (r) => `${r.quantity} ${r.equipmentType.unit}` },
    { header: "Initiated by", render: (r) => r.initiatedBy.name },
    { header: "Recorded at", render: (r) => formatDateTime(r.createdAt) },
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Transfers</h1>
        <button onClick={modal.openForm} className={buttonClass}>+ New Transfer</button>
      </div>

      <FilterBar bases={bases} equipmentTypes={equipmentTypes} onApply={setFilters} />
      <DataTable columns={columns} rows={rows} loading={loading} />

      {modal.open && (
        <Modal
          title="New Transfer"
          onClose={modal.close}
          onSubmit={modal.submit}
          submitting={modal.saving}
          error={modal.error}
        >
          {isAdmin ? (
            <Field label="From Base">
              <Select name="fromBaseId" value={modal.form.fromBaseId} onChange={modal.set} items={bases} placeholder="Select sending base" required />
            </Field>
          ) : (
            <Field label="From Base">
              <input disabled value={user.baseName} className={`${inputClass} bg-gray-100`} />
            </Field>
          )}
          <Field label="To Base">
            <Select name="toBaseId" value={modal.form.toBaseId} onChange={modal.set} items={destinationBases} placeholder="Select receiving base" required />
          </Field>
          <Field label="Equipment Type">
            <Select name="equipmentTypeId" value={modal.form.equipmentTypeId} onChange={modal.set} items={equipmentTypes} placeholder="Select equipment" required />
          </Field>
          <Field label="Quantity">
            <input type="number" min="1" name="quantity" value={modal.form.quantity} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Transfer Date">
            <input type="date" name="transferDate" value={modal.form.transferDate} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Notes (optional)">
            <input name="notes" value={modal.form.notes} onChange={modal.set} className={inputClass} />
          </Field>
        </Modal>
      )}
    </div>
  );
}