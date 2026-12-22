import { useState } from "react";


export default function useModalForm(getInitial, save, onSaved) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(getInitial());
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const openForm = () => {
    setForm(getInitial());
    setError("");
    setOpen(true);
  };
  const close = () => setOpen(false);
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await save(form);
      setOpen(false);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return { open, openForm, close, form, set, submit, saving, error };
}