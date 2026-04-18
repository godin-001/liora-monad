import { useState } from 'react';
import { ethers } from 'ethers';
import WalletConnect from './components/WalletConnect';
import CreateJobForm from './components/CreateJobForm';
import JobCard from './components/JobCard';
import { CONTRACT_ADDRESS } from './contracts/config';
import { CONTRACT_ABI } from './contracts/abi';

const statusMap = ['Created', 'Funded', 'Accepted', 'Submitted', 'Released', 'Cancelled'];

function App() {
  const [account, setAccount] = useState('');
  const [form, setForm] = useState({ freelancer: '', title: '', description: '', amount: '' });
  const [jobId, setJobId] = useState('');
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function getContract() {
    if (!window.ethereum) throw new Error('MetaMask no detectado');
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  }

  async function connectWallet() {
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      setAccount(await signer.getAddress());
      setMessage('Wallet conectada');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function runTx(action, successMessage) {
    setLoading(true);
    setMessage('Procesando transacción...');
    try {
      await action();
      setMessage(successMessage);
    } catch (error) {
      setMessage(error.reason || error.message);
    } finally {
      setLoading(false);
    }
  }

  async function createJob() {
    await runTx(async () => {
      const contract = await getContract();
      const tx = await contract.createJob(
        form.freelancer,
        form.title,
        form.description,
        ethers.parseEther(form.amount)
      );
      await tx.wait();
    }, 'Trabajo creado');
  }

  async function fundJob() {
    await runTx(async () => {
      const contract = await getContract();
      const tx = await contract.fundJob(jobId, { value: ethers.parseEther(form.amount) });
      await tx.wait();
    }, 'Fondos depositados');
  }

  async function acceptJob() {
    await runTx(async () => {
      const contract = await getContract();
      const tx = await contract.acceptJob(jobId);
      await tx.wait();
    }, 'Trabajo aceptado');
  }

  async function submitWork() {
    await runTx(async () => {
      const contract = await getContract();
      const tx = await contract.submitWork(jobId);
      await tx.wait();
    }, 'Trabajo marcado como completado');
  }

  async function releasePayment() {
    await runTx(async () => {
      const contract = await getContract();
      const tx = await contract.releasePayment(jobId);
      await tx.wait();
    }, 'Pago liberado');
  }

  async function loadJob() {
    setLoading(true);
    setMessage('Cargando trabajo...');
    try {
      const contract = await getContract();
      const data = await contract.getJob(jobId);
      setJob({ ...data, amountFormatted: `${ethers.formatEther(data.amount)} MON/ETH` });
      setMessage('Trabajo cargado');
    } catch (error) {
      setMessage(error.reason || error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <header className="hero">
        <div className="heroBrand heroBrandClassic">
          <div className="brandBlock">
            <img src="/logo-liora-header.png" alt="Liora logo" className="brandLogo brandLogoWide" />
            <p className="brandTagline">Escrow onchain para freelancers en Monad.</p>
          </div>
        </div>
      </header>

      <WalletConnect account={account} onConnect={connectWallet} />
      <CreateJobForm form={form} setForm={setForm} onCreate={createJob} />

      <div className="card">
        <h2>Operar trabajo</h2>
        <input placeholder="Job ID" value={jobId} onChange={(e) => setJobId(e.target.value)} />
        <div className="actions">
          <button onClick={loadJob} disabled={loading}>Cargar</button>
          <button onClick={fundJob} disabled={loading}>Depositar fondos</button>
          <button onClick={acceptJob} disabled={loading}>Aceptar</button>
          <button onClick={submitWork} disabled={loading}>Completar</button>
          <button onClick={releasePayment} disabled={loading}>Liberar pago</button>
        </div>
        <div className="statusbar">
          {statusMap.map((status) => (
            <span key={status}>{status}</span>
          ))}
        </div>
      </div>

      <JobCard job={job} statusMap={statusMap} />

      {message && <p className="message">{message}</p>}

      <footer className="footer">
        <p>Built on Monad testnet, designed for trustless freelance payments.</p>
      </footer>
    </div>
  );
}

export default App;
