// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract LioraEscrow {
    enum Status {
        Created,
        Funded,
        Accepted,
        Submitted,
        Released,
        Cancelled
    }

    struct Job {
        uint256 id;
        address client;
        address freelancer;
        string title;
        string description;
        uint256 amount;
        Status status;
        bool exists;
    }

    uint256 public jobCounter;
    mapping(uint256 => Job) public jobs;

    event JobCreated(uint256 indexed jobId, address indexed client, address indexed freelancer, uint256 amount);
    event JobFunded(uint256 indexed jobId, uint256 amount);
    event JobAccepted(uint256 indexed jobId, address indexed freelancer);
    event JobSubmitted(uint256 indexed jobId);
    event PaymentReleased(uint256 indexed jobId, address indexed freelancer, uint256 amount);

    modifier onlyClient(uint256 _jobId) {
        require(jobs[_jobId].client == msg.sender, "Only client");
        _;
    }

    modifier onlyFreelancer(uint256 _jobId) {
        require(jobs[_jobId].freelancer == msg.sender, "Only freelancer");
        _;
    }

    modifier jobExists(uint256 _jobId) {
        require(jobs[_jobId].exists, "Job does not exist");
        _;
    }

    function createJob(
        address _freelancer,
        string memory _title,
        string memory _description,
        uint256 _amount
    ) external returns (uint256) {
        require(_freelancer != address(0), "Invalid freelancer");
        require(_amount > 0, "Amount must be greater than 0");

        jobCounter++;

        jobs[jobCounter] = Job({
            id: jobCounter,
            client: msg.sender,
            freelancer: _freelancer,
            title: _title,
            description: _description,
            amount: _amount,
            status: Status.Created,
            exists: true
        });

        emit JobCreated(jobCounter, msg.sender, _freelancer, _amount);
        return jobCounter;
    }

    function fundJob(uint256 _jobId) external payable jobExists(_jobId) onlyClient(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == Status.Created, "Job not in Created state");
        require(msg.value == job.amount, "Incorrect amount sent");

        job.status = Status.Funded;
        emit JobFunded(_jobId, msg.value);
    }

    function acceptJob(uint256 _jobId) external jobExists(_jobId) onlyFreelancer(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == Status.Funded, "Job not funded");

        job.status = Status.Accepted;
        emit JobAccepted(_jobId, msg.sender);
    }

    function submitWork(uint256 _jobId) external jobExists(_jobId) onlyFreelancer(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == Status.Accepted, "Job not accepted");

        job.status = Status.Submitted;
        emit JobSubmitted(_jobId);
    }

    function releasePayment(uint256 _jobId) external jobExists(_jobId) onlyClient(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == Status.Submitted, "Work not submitted");

        job.status = Status.Released;

        (bool sent, ) = payable(job.freelancer).call{value: job.amount}("");
        require(sent, "Payment failed");

        emit PaymentReleased(_jobId, job.freelancer, job.amount);
    }

    function getJob(uint256 _jobId) external view returns (Job memory) {
        require(jobs[_jobId].exists, "Job does not exist");
        return jobs[_jobId];
    }
}
