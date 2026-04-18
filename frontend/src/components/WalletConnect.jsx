export default function WalletConnect({ account, onConnect }) {
  return (
    <div className="card">
      <h2>Wallet</h2>
      <button onClick={onConnect}>Conectar wallet</button>
      <p>{account ? `Conectada: ${account}` : 'No conectada'}</p>
    </div>
  );
}
