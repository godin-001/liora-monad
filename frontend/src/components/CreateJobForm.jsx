export default function CreateJobForm({ form, setForm, onCreate }) {
  return (
    <div className="card">
      <h2>Crear trabajo</h2>
      <input
        placeholder="Freelancer address"
        value={form.freelancer}
        onChange={(e) => setForm({ ...form, freelancer: e.target.value })}
      />
      <input
        placeholder="Título"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <textarea
        placeholder="Descripción"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <input
        placeholder="Monto en MON/ETH"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />
      <button onClick={onCreate}>Crear trabajo</button>
    </div>
  );
}
