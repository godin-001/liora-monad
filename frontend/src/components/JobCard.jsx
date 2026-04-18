export default function JobCard({ job, statusMap }) {
  if (!job) return null;

  return (
    <div className="card">
      <h2>Trabajo cargado</h2>
      <p><strong>ID:</strong> {job.id?.toString()}</p>
      <p><strong>Cliente:</strong> {job.client}</p>
      <p><strong>Freelancer:</strong> {job.freelancer}</p>
      <p><strong>Título:</strong> {job.title}</p>
      <p><strong>Descripción:</strong> {job.description}</p>
      <p><strong>Monto:</strong> {job.amountFormatted}</p>
      <p><strong>Status:</strong> {statusMap[Number(job.status)]}</p>
    </div>
  );
}
