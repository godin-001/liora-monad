export const CONTRACT_ABI = [
  "function createJob(address _freelancer, string _title, string _description, uint256 _amount) external returns (uint256)",
  "function fundJob(uint256 _jobId) external payable",
  "function acceptJob(uint256 _jobId) external",
  "function submitWork(uint256 _jobId) external",
  "function releasePayment(uint256 _jobId) external",
  "function getJob(uint256 _jobId) external view returns ((uint256 id, address client, address freelancer, string title, string description, uint256 amount, uint8 status, bool exists))",
  "function jobCounter() external view returns (uint256)"
];
