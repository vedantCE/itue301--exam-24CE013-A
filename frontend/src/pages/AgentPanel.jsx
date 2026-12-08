// AgentPanel: lazy-loaded, agent-only. Lists a heading and a status-update placeholder.
function AgentPanel() {
  return (
    <div className="page">
      <h1>Agent Panel</h1>
      <p className="muted">Welcome, delivery agent. Use this panel to update parcel status.</p>

      <div className="card">
        <h2>Status Updates</h2>
        <p className="muted">
          Placeholder: move a parcel forward through booked → in-transit → out-for-delivery → delivered.
          (Status-update UI to be wired to PATCH /api/v1/parcels/:id/status.)
        </p>
      </div>
    </div>
  );
}

export default AgentPanel;
