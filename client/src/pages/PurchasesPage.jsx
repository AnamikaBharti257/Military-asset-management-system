import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../constants/roles";
import useMasterData from "../hooks/useMasterData";
import useModalForm from "../hooks/useModalForm";
import FilterBar from "../components/FilterBar";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Field, { Select, inputClass, buttonClass } from "../components/Field";
import { getPurchases, createPurchase } from "../services/dataService";
import { formatDate, today } from "../utils/formatters";

export default function PurchasesPage() {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useMasterData();
  const [filters, setFilters] = useState({});
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = user.role === ROLES.ADMIN;
  const canCreate = user.role !== ROLES.COMMANDER; // Commander can only view

  const load = () => {
    setLoading(true);
    getPurchases(filters)
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filters]);

  const modal = useModalForm(
    () => ({ baseId: "", equipmentTypeId: "", quantity: "", purchaseDate: today(), notes: "" }),
    (f) =>
      createPurchase({
        ...(isAdmin && { baseId: Number(f.baseId) }),
        equipmentTypeId: Number(f.equipmentTypeId),
        quantity: Number(f.quantity),
        purchaseDate: f.purchaseDate,
        notes: f.notes || undefined,
      }),
    load
  );

  const columns = [
    { header: "Date", render: (r) => formatDate(r.purchaseDate) },
    { header: "Base", render: (r) => r.base.name },
    { header: "Equipment", render: (r) => r.equipmentType.name },
    { header: "Quantity", render: (r) => `${r.quantity} ${r.equipmentType.unit}` },
    { header: "Recorded by", render: (r) => r.createdBy.name },
    { header: "Notes", render: (r) => r.notes || "-" },
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Purchases</h1>
        {canCreate && (
          <button onClick={modal.openForm} className={buttonClass}>+ New Purchase</button>
        )}
      </div>

      <FilterBar bases={bases} equipmentTypes={equipmentTypes} onApply={setFilters} />
      <DataTable columns={columns} rows={rows} loading={loading} />

      {modal.open && (
        <Modal
          title="New Purchase"
          onClose={modal.close}
          onSubmit={modal.submit}
          submitting={modal.saving}
          error={modal.error}
        >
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
          <Field label="Purchase Date">
            <input type="date" name="purchaseDate" value={modal.form.purchaseDate} onChange={modal.set} className={inputClass} required />
          </Field>
          <Field label="Notes (optional)">
            <input name="notes" value={modal.form.notes} onChange={modal.set} className={inputClass} />
          </Field>
        </Modal>
      )}
    </div>
  );
}