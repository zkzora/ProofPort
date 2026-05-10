//! # ImpactEscrow — ProofPort MVP Contract
//!
//! Core escrow, proof-submission, and quorum-verification contract for the
//! ProofPort protocol on **Portaldot Testnet**.
//!
//! ## Flow
//! 1. Sponsor calls `create_task` with value attached → task is created + funded.
//! 2. Worker calls `submit_proof` with proof/metadata hashes.
//! 3. Verifiers call `review_submission` (approve or reject).
//! 4. Once approval count ≥ `verifier_quorum`, reward is auto-released to worker.
//!
//! ## Design choices (MVP)
//! - One active submission per task at a time.
//! - Funding happens at task creation (transferred value = reward).
//! - Rejection tracking is recorded but does not auto-finalise in MVP.
//! - No role whitelist — any account may verify in this MVP.

#![cfg_attr(not(feature = "std"), no_std, no_main)]

#[ink::contract]
mod impact_escrow {
    use ink::prelude::string::String;
    use ink::storage::Mapping;

    // ─── Type aliases ─────────────────────────────────────────────────────────

    pub type TaskId       = u64;
    pub type SubmissionId = u64;

    // ─── Enums ────────────────────────────────────────────────────────────────

    /// Lifecycle status of a Task.
    #[derive(Debug, Clone, PartialEq, Eq, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub enum TaskStatus {
        /// Created and funded; awaiting proof submission.
        Open,
        /// Proof has been submitted; awaiting verifier quorum.
        Submitted,
        /// Quorum reached; reward released to worker.
        Released,
        /// Hard-rejected by a majority of verifiers.
        Rejected,
    }

    /// Lifecycle status of a Submission.
    #[derive(Debug, Clone, PartialEq, Eq, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub enum SubmissionStatus {
        /// Submitted; reviews pending.
        Pending,
        /// Approval quorum reached.
        Approved,
        /// Hard-rejected.
        Rejected,
    }

    // ─── Storage structs ─────────────────────────────────────────────────────

    /// On-chain representation of a ProofPort task.
    #[derive(Debug, Clone, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub struct Task {
        pub id: TaskId,
        /// Account that created and funded the task.
        pub sponsor: AccountId,
        /// Reward locked in escrow (in chain-native token units).
        pub reward: Balance,
        /// Block number deadline. 0 means no deadline enforced in MVP.
        pub deadline: u64,
        /// Number of approvals required for quorum.
        pub verifier_quorum: u32,
        /// Expected total number of verifiers.
        pub verifier_target: u32,
        /// Short descriptor of the required proof type, e.g. "photo+geo".
        pub proof_type: String,
        /// SHA-256 hash of the off-chain task manifest (as 32-byte array).
        pub manifest_hash: [u8; 32],
        /// Current task lifecycle status.
        pub status: TaskStatus,
        /// Whether the escrow has been funded.
        pub funded: bool,
        /// Active submission id, if one has been made.
        pub active_submission: Option<SubmissionId>,
        /// Whether the reward has been released.
        pub payout_released: bool,
    }

    /// On-chain representation of a proof submission.
    #[derive(Debug, Clone, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub struct Submission {
        pub id: SubmissionId,
        pub task_id: TaskId,
        /// Account that submitted the proof.
        pub worker: AccountId,
        /// SHA-256 of the proof content bundle.
        pub proof_hash: [u8; 32],
        /// SHA-256 of the metadata / EXIF manifest.
        pub metadata_hash: [u8; 32],
        /// Submission block number.
        pub submitted_at: u64,
        pub status: SubmissionStatus,
        pub approvals: u32,
        pub rejections: u32,
        pub finalized: bool,
    }

    // ─── Events ───────────────────────────────────────────────────────────────

    #[ink(event)]
    pub struct TaskCreated {
        #[ink(topic)]
        pub task_id: TaskId,
        #[ink(topic)]
        pub sponsor: AccountId,
        pub reward: Balance,
        pub deadline: u64,
        pub verifier_quorum: u32,
    }

    #[ink(event)]
    pub struct TaskFunded {
        #[ink(topic)]
        pub task_id: TaskId,
        pub amount: Balance,
    }

    #[ink(event)]
    pub struct ProofSubmitted {
        #[ink(topic)]
        pub submission_id: SubmissionId,
        #[ink(topic)]
        pub task_id: TaskId,
        #[ink(topic)]
        pub worker: AccountId,
        pub proof_hash: [u8; 32],
    }

    #[ink(event)]
    pub struct ProofApproved {
        #[ink(topic)]
        pub submission_id: SubmissionId,
        #[ink(topic)]
        pub verifier: AccountId,
        pub approvals: u32,
        pub quorum: u32,
    }

    #[ink(event)]
    pub struct ProofRejected {
        #[ink(topic)]
        pub submission_id: SubmissionId,
        #[ink(topic)]
        pub verifier: AccountId,
        pub rejections: u32,
    }

    #[ink(event)]
    pub struct QuorumReached {
        #[ink(topic)]
        pub submission_id: SubmissionId,
        #[ink(topic)]
        pub task_id: TaskId,
        pub approvals: u32,
    }

    #[ink(event)]
    pub struct RewardReleased {
        #[ink(topic)]
        pub task_id: TaskId,
        #[ink(topic)]
        pub worker: AccountId,
        pub amount: Balance,
    }

    #[ink(event)]
    pub struct TaskFinalized {
        #[ink(topic)]
        pub task_id: TaskId,
        pub status: TaskStatus,
    }

    // ─── Errors ───────────────────────────────────────────────────────────────

    #[derive(Debug, PartialEq, Eq, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
    pub enum Error {
        TaskNotFound,
        SubmissionNotFound,
        TaskNotFunded,
        TaskAlreadyFunded,
        TaskAlreadyFinalized,
        SubmissionAlreadyFinalized,
        TaskAlreadyHasSubmission,
        DuplicateReview,
        QuorumInvalid,
        InsufficientFunding,
        Unauthorized,
        TransferFailed,
        DeadlinePassed,
        InvalidState,
    }

    pub type Result<T> = core::result::Result<T, Error>;

    // ─── Contract storage ─────────────────────────────────────────────────────

    #[ink(storage)]
    pub struct ImpactEscrow {
        tasks:        Mapping<TaskId, Task>,
        submissions:  Mapping<SubmissionId, Submission>,
        /// (submission_id, verifier) → true if already reviewed
        reviews:      Mapping<(SubmissionId, AccountId), bool>,
        task_count:   u64,
        submission_count: u64,
    }

    // ─── Implementation ───────────────────────────────────────────────────────

    impl ImpactEscrow {
        /// Deploy the contract. No constructor arguments required.
        #[ink(constructor)]
        pub fn new() -> Self {
            Self {
                tasks:            Mapping::default(),
                submissions:      Mapping::default(),
                reviews:          Mapping::default(),
                task_count:       0,
                submission_count: 0,
            }
        }

        // ── Write messages ────────────────────────────────────────────────────

        /// Create and fund a task in one step.
        ///
        /// The caller must attach exactly `reward` as the transferred value.
        /// Returns the new task id.
        #[ink(message, payable)]
        pub fn create_task(
            &mut self,
            reward: Balance,
            deadline: u64,
            verifier_quorum: u32,
            verifier_target: u32,
            proof_type: String,
            manifest_hash: [u8; 32],
        ) -> Result<TaskId> {
            let transferred = self.env().transferred_value();
            if transferred < reward {
                return Err(Error::InsufficientFunding);
            }
            if verifier_quorum == 0 || verifier_quorum > verifier_target {
                return Err(Error::QuorumInvalid);
            }

            let task_id = self.next_task_id();
            let sponsor = self.env().caller();

            let task = Task {
                id: task_id,
                sponsor,
                reward,
                deadline,
                verifier_quorum,
                verifier_target,
                proof_type,
                manifest_hash,
                status: TaskStatus::Open,
                funded: true,
                active_submission: None,
                payout_released: false,
            };

            self.tasks.insert(task_id, &task);

            self.env().emit_event(TaskCreated {
                task_id,
                sponsor,
                reward,
                deadline,
                verifier_quorum,
            });
            self.env().emit_event(TaskFunded { task_id, amount: reward });

            Ok(task_id)
        }

        /// Submit a proof for an open, funded task.
        ///
        /// Only one active submission per task is allowed in MVP.
        /// Returns the new submission id.
        #[ink(message)]
        pub fn submit_proof(
            &mut self,
            task_id: TaskId,
            proof_hash: [u8; 32],
            metadata_hash: [u8; 32],
        ) -> Result<SubmissionId> {
            let mut task = self.tasks.get(task_id).ok_or(Error::TaskNotFound)?;

            if !task.funded {
                return Err(Error::TaskNotFunded);
            }
            if task.payout_released {
                return Err(Error::TaskAlreadyFinalized);
            }
            if task.active_submission.is_some() {
                return Err(Error::TaskAlreadyHasSubmission);
            }
            if !matches!(task.status, TaskStatus::Open) {
                return Err(Error::InvalidState);
            }

            // Deadline check (block-number based; 0 means no deadline)
            if task.deadline > 0 && self.env().block_number() as u64 > task.deadline {
                return Err(Error::DeadlinePassed);
            }

            let worker = self.env().caller();
            let sub_id = self.next_submission_id();

            let submission = Submission {
                id: sub_id,
                task_id,
                worker,
                proof_hash,
                metadata_hash,
                submitted_at: self.env().block_number() as u64,
                status: SubmissionStatus::Pending,
                approvals: 0,
                rejections: 0,
                finalized: false,
            };

            self.submissions.insert(sub_id, &submission);

            task.status = TaskStatus::Submitted;
            task.active_submission = Some(sub_id);
            self.tasks.insert(task_id, &task);

            self.env().emit_event(ProofSubmitted {
                submission_id: sub_id,
                task_id,
                worker,
                proof_hash,
            });

            Ok(sub_id)
        }

        /// Review a submitted proof.
        ///
        /// - `approved = true`  → approval vote
        /// - `approved = false` → rejection vote
        ///
        /// When approval count reaches `verifier_quorum`, reward is auto-released.
        /// Each verifier account may only vote once per submission.
        #[ink(message)]
        pub fn review_submission(
            &mut self,
            submission_id: SubmissionId,
            approved: bool,
        ) -> Result<()> {
            let verifier = self.env().caller();

            // Duplicate review guard
            if self.reviews.get((submission_id, verifier)).is_some() {
                return Err(Error::DuplicateReview);
            }

            let mut submission = self
                .submissions
                .get(submission_id)
                .ok_or(Error::SubmissionNotFound)?;

            if submission.finalized {
                return Err(Error::SubmissionAlreadyFinalized);
            }

            let mut task = self
                .tasks
                .get(submission.task_id)
                .ok_or(Error::TaskNotFound)?;

            if task.payout_released {
                return Err(Error::TaskAlreadyFinalized);
            }

            // Record vote
            self.reviews.insert((submission_id, verifier), &true);

            if approved {
                submission.approvals = submission.approvals.saturating_add(1);

                self.env().emit_event(ProofApproved {
                    submission_id,
                    verifier,
                    approvals: submission.approvals,
                    quorum: task.verifier_quorum,
                });

                // ── Quorum check ──────────────────────────────────────────────
                if submission.approvals >= task.verifier_quorum {
                    submission.status    = SubmissionStatus::Approved;
                    submission.finalized = true;
                    task.status          = TaskStatus::Released;
                    task.payout_released = true;

                    self.env().emit_event(QuorumReached {
                        submission_id,
                        task_id: submission.task_id,
                        approvals: submission.approvals,
                    });

                    // Release reward to worker
                    let amount = task.reward;
                    let worker = submission.worker;

                    self.submissions.insert(submission_id, &submission);
                    self.tasks.insert(submission.task_id, &task);

                    if self.env().transfer(worker, amount).is_err() {
                        return Err(Error::TransferFailed);
                    }

                    self.env().emit_event(RewardReleased {
                        task_id: submission.task_id,
                        worker,
                        amount,
                    });
                    self.env().emit_event(TaskFinalized {
                        task_id: submission.task_id,
                        status: TaskStatus::Released,
                    });

                    return Ok(());
                }
            } else {
                submission.rejections = submission.rejections.saturating_add(1);

                self.env().emit_event(ProofRejected {
                    submission_id,
                    verifier,
                    rejections: submission.rejections,
                });

                // Hard-rejection: majority of verifier_target voted to reject
                let reject_threshold = task
                    .verifier_target
                    .checked_div(2)
                    .unwrap_or_default()
                    .saturating_add(1);
                if submission.rejections >= reject_threshold {
                    submission.status    = SubmissionStatus::Rejected;
                    submission.finalized = true;
                    task.status          = TaskStatus::Rejected;

                    self.submissions.insert(submission_id, &submission);
                    self.tasks.insert(submission.task_id, &task);

                    self.env().emit_event(TaskFinalized {
                        task_id: submission.task_id,
                        status: TaskStatus::Rejected,
                    });

                    return Ok(());
                }
            }

            self.submissions.insert(submission_id, &submission);
            self.tasks.insert(submission.task_id, &task);

            Ok(())
        }

        // ── Read messages (getters) ───────────────────────────────────────────

        /// Return the full Task struct for a given id.
        #[ink(message)]
        pub fn get_task(&self, task_id: TaskId) -> Option<Task> {
            self.tasks.get(task_id)
        }

        /// Return the full Submission struct for a given id.
        #[ink(message)]
        pub fn get_submission(&self, submission_id: SubmissionId) -> Option<Submission> {
            self.submissions.get(submission_id)
        }

        /// Current task count (next id will be this value).
        #[ink(message)]
        pub fn task_count(&self) -> u64 {
            self.task_count
        }

        /// Current submission count.
        #[ink(message)]
        pub fn submission_count(&self) -> u64 {
            self.submission_count
        }

        /// Quick quorum progress for a submission: (approvals, required).
        #[ink(message)]
        pub fn quorum_progress(&self, submission_id: SubmissionId) -> Option<(u32, u32)> {
            let sub  = self.submissions.get(submission_id)?;
            let task = self.tasks.get(sub.task_id)?;
            Some((sub.approvals, task.verifier_quorum))
        }

        /// Whether a given verifier has already reviewed a submission.
        #[ink(message)]
        pub fn has_reviewed(&self, submission_id: SubmissionId, verifier: AccountId) -> bool {
            self.reviews.get((submission_id, verifier)).is_some()
        }

        // ── Private helpers ───────────────────────────────────────────────────

        fn next_task_id(&mut self) -> TaskId {
            let id = self.task_count;
            self.task_count = self.task_count.saturating_add(1);
            id
        }

        fn next_submission_id(&mut self) -> SubmissionId {
            let id = self.submission_count;
            self.submission_count = self.submission_count.saturating_add(1);
            id
        }
    }

    // ─── Unit tests ───────────────────────────────────────────────────────────

    #[cfg(test)]
    mod tests {
        use super::*;
        use ink::env::{test, DefaultEnvironment};

        // Helpers

        fn default_accounts() -> test::DefaultAccounts<DefaultEnvironment> {
            test::default_accounts::<DefaultEnvironment>()
        }

        fn set_caller(account: AccountId) {
            test::set_caller::<DefaultEnvironment>(account);
        }

        fn set_value(value: Balance) {
            test::set_value_transferred::<DefaultEnvironment>(value);
        }

        fn set_block(block: u32) {
            test::set_block_number::<DefaultEnvironment>(block);
        }

        const REWARD: Balance = 1_000_000_000_000; // 1 POT (12 decimals)
        const QUORUM: u32     = 3;
        const TARGET: u32     = 5;
        const DEADLINE: u64   = 0; // no deadline in unit tests

        fn dummy_hash(seed: u8) -> [u8; 32] {
            let mut h = [0u8; 32];
            h[0] = seed;
            h
        }

        fn create_funded_task(escrow: &mut ImpactEscrow) -> TaskId {
            let accts = default_accounts();
            set_caller(accts.alice);
            set_value(REWARD);
            let id = escrow
                .create_task(REWARD, DEADLINE, QUORUM, TARGET, "photo+geo".into(), dummy_hash(1))
                .expect("create task should succeed");
            // In the ink! mock env, set_value_transferred doesn't credit the contract's
            // account balance. We must do it manually so env().transfer() doesn't underflow.
            let contract = test::callee::<DefaultEnvironment>();
            test::set_account_balance::<DefaultEnvironment>(contract, REWARD);
            id
        }

        fn submit(escrow: &mut ImpactEscrow, task_id: TaskId) -> SubmissionId {
            let accts = default_accounts();
            set_caller(accts.bob);
            set_value(0);
            escrow
                .submit_proof(task_id, dummy_hash(10), dummy_hash(11))
                .expect("submit proof should succeed")
        }

        // ── 1. Create task ────────────────────────────────────────────────────

        #[ink::test]
        fn test_create_task_succeeds() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            assert_eq!(task_id, 0);
            assert_eq!(escrow.task_count(), 1);

            let task = escrow.get_task(task_id).expect("task must exist");
            assert!(task.funded);
            assert_eq!(task.reward, REWARD);
            assert_eq!(task.verifier_quorum, QUORUM);
            assert_eq!(task.status, TaskStatus::Open);
        }

        #[ink::test]
        fn test_create_task_insufficient_funding_fails() {
            let mut escrow = ImpactEscrow::new();
            let accts = default_accounts();
            set_caller(accts.alice);
            set_value(REWARD / 2); // not enough
            let res = escrow.create_task(
                REWARD, DEADLINE, QUORUM, TARGET, "photo+geo".into(), dummy_hash(1),
            );
            assert_eq!(res, Err(Error::InsufficientFunding));
        }

        #[ink::test]
        fn test_create_task_invalid_quorum_fails() {
            let mut escrow = ImpactEscrow::new();
            let accts = default_accounts();
            set_caller(accts.alice);
            set_value(REWARD);
            // quorum > target is invalid
            let res = escrow.create_task(
                REWARD, DEADLINE, 6, 5, "photo+geo".into(), dummy_hash(1),
            );
            assert_eq!(res, Err(Error::QuorumInvalid));
        }

        // ── 2. Fund task (implicit in create_task) ────────────────────────────

        #[ink::test]
        fn test_task_is_funded_on_creation() {
            let mut escrow = ImpactEscrow::new();
            let id = create_funded_task(&mut escrow);
            let task = escrow.get_task(id).unwrap();
            assert!(task.funded);
        }

        // ── 3. Submit proof ───────────────────────────────────────────────────

        #[ink::test]
        fn test_submit_proof_succeeds() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);
            assert_eq!(sub_id, 0);

            let sub = escrow.get_submission(sub_id).expect("submission must exist");
            assert_eq!(sub.task_id, task_id);
            assert_eq!(sub.approvals, 0);
            assert!(!sub.finalized);

            let task = escrow.get_task(task_id).unwrap();
            assert_eq!(task.status, TaskStatus::Submitted);
            assert_eq!(task.active_submission, Some(sub_id));
        }

        #[ink::test]
        fn test_submit_proof_for_unknown_task_fails() {
            let mut escrow = ImpactEscrow::new();
            let accts = default_accounts();
            set_caller(accts.bob);
            set_value(0);
            let res = escrow.submit_proof(99, dummy_hash(1), dummy_hash(2));
            assert_eq!(res, Err(Error::TaskNotFound));
        }

        #[ink::test]
        fn test_double_submission_fails() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            submit(&mut escrow, task_id);

            // second submit should fail
            let accts = default_accounts();
            set_caller(accts.charlie);
            set_value(0);
            let res = escrow.submit_proof(task_id, dummy_hash(20), dummy_hash(21));
            assert_eq!(res, Err(Error::TaskAlreadyHasSubmission));
        }

        #[ink::test]
        fn test_submit_after_deadline_fails() {
            let mut escrow = ImpactEscrow::new();
            let accts = default_accounts();
            set_caller(accts.alice);
            set_value(REWARD);

            // deadline is block 5
            let task_id = escrow
                .create_task(REWARD, 5, QUORUM, TARGET, "photo+geo".into(), dummy_hash(1))
                .unwrap();

            // advance past deadline
            set_block(6);

            set_caller(accts.bob);
            set_value(0);
            let res = escrow.submit_proof(task_id, dummy_hash(1), dummy_hash(2));
            assert_eq!(res, Err(Error::DeadlinePassed));
        }

        // ── 4. Duplicate review rejection ─────────────────────────────────────

        #[ink::test]
        fn test_duplicate_review_fails() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            let accts = default_accounts();
            set_caller(accts.charlie);
            set_value(0);
            escrow.review_submission(sub_id, true).unwrap();

            // same verifier tries again
            let res = escrow.review_submission(sub_id, true);
            assert_eq!(res, Err(Error::DuplicateReview));
        }

        // ── 5. Approve flow / quorum tracking ────────────────────────────────

        #[ink::test]
        fn test_approvals_increment_correctly() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            let accts = default_accounts();

            set_caller(accts.charlie); set_value(0);
            escrow.review_submission(sub_id, true).unwrap();
            assert_eq!(escrow.quorum_progress(sub_id), Some((1, QUORUM)));

            set_caller(accts.django); set_value(0);
            escrow.review_submission(sub_id, true).unwrap();
            assert_eq!(escrow.quorum_progress(sub_id), Some((2, QUORUM)));
        }

        // ── 6. Reject flow ────────────────────────────────────────────────────

        #[ink::test]
        fn test_rejections_recorded_correctly() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            let accts = default_accounts();
            set_caller(accts.charlie); set_value(0);
            escrow.review_submission(sub_id, false).unwrap();

            let sub = escrow.get_submission(sub_id).unwrap();
            assert_eq!(sub.rejections, 1);
            assert!(!sub.finalized); // one rejection is not enough for TARGET=5
        }

        // ── 7. Quorum triggers reward release ─────────────────────────────────

        #[ink::test]
        fn test_quorum_releases_reward() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            let accts = default_accounts();
            let verifiers = [accts.charlie, accts.django, accts.eve];

            for v in verifiers.iter() {
                set_caller(*v); set_value(0);
                escrow.review_submission(sub_id, true).unwrap();
            }

            let task = escrow.get_task(task_id).unwrap();
            assert_eq!(task.status, TaskStatus::Released);
            assert!(task.payout_released);

            let sub = escrow.get_submission(sub_id).unwrap();
            assert_eq!(sub.status, SubmissionStatus::Approved);
            assert!(sub.finalized);
        }

        // ── 8. Cannot finalize twice ──────────────────────────────────────────

        #[ink::test]
        fn test_review_after_finalization_fails() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            let accts = default_accounts();
            let verifiers = [accts.charlie, accts.django, accts.eve];
            for v in verifiers.iter() {
                set_caller(*v); set_value(0);
                escrow.review_submission(sub_id, true).unwrap();
            }

            // Submission is now finalized — any new reviewer should fail
            set_caller(accts.frank); set_value(0);
            let res = escrow.review_submission(sub_id, true);
            assert_eq!(res, Err(Error::SubmissionAlreadyFinalized));
        }

        // ── 9. Submit proof for finalized/unfunded tasks fails ────────────────

        #[ink::test]
        fn test_submit_on_released_task_fails() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            let accts = default_accounts();
            for v in [accts.charlie, accts.django, accts.eve] {
                set_caller(v); set_value(0);
                escrow.review_submission(sub_id, true).unwrap();
            }

            // Try to submit again after release
            set_caller(accts.bob); set_value(0);
            let res = escrow.submit_proof(task_id, dummy_hash(99), dummy_hash(100));
            assert_eq!(res, Err(Error::TaskAlreadyFinalized));
        }

        // ── 10. Hard rejection finalises submission ───────────────────────────

        #[ink::test]
        fn test_hard_rejection_finalises() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            // Need majority of TARGET=5, so 3 rejections
            let accts = default_accounts();
            let rejectors = [accts.charlie, accts.django, accts.eve];
            for v in rejectors.iter() {
                set_caller(*v); set_value(0);
                escrow.review_submission(sub_id, false).unwrap();
            }

            let sub = escrow.get_submission(sub_id).unwrap();
            assert_eq!(sub.status, SubmissionStatus::Rejected);
            assert!(sub.finalized);

            let task = escrow.get_task(task_id).unwrap();
            assert_eq!(task.status, TaskStatus::Rejected);
        }

        // ── 11. has_reviewed tracks votes ────────────────────────────────────

        #[ink::test]
        fn test_has_reviewed_tracks_state() {
            let mut escrow = ImpactEscrow::new();
            let task_id = create_funded_task(&mut escrow);
            let sub_id  = submit(&mut escrow, task_id);

            let accts = default_accounts();
            assert!(!escrow.has_reviewed(sub_id, accts.charlie));

            set_caller(accts.charlie); set_value(0);
            escrow.review_submission(sub_id, true).unwrap();

            assert!(escrow.has_reviewed(sub_id, accts.charlie));
            assert!(!escrow.has_reviewed(sub_id, accts.django));
        }

        // ── 12. Review non-existent submission ───────────────────────────────

        #[ink::test]
        fn test_review_nonexistent_submission_fails() {
            let mut escrow = ImpactEscrow::new();
            let accts = default_accounts();
            set_caller(accts.charlie); set_value(0);
            let res = escrow.review_submission(999, true);
            assert_eq!(res, Err(Error::SubmissionNotFound));
        }

        // ── 13. Getters return correct data ──────────────────────────────────

        #[ink::test]
        fn test_getters() {
            let mut escrow = ImpactEscrow::new();
            assert_eq!(escrow.task_count(), 0);
            assert_eq!(escrow.submission_count(), 0);

            let task_id = create_funded_task(&mut escrow);
            assert_eq!(escrow.task_count(), 1);
            assert!(escrow.get_task(task_id).is_some());
            assert!(escrow.get_task(99).is_none());

            let sub_id = submit(&mut escrow, task_id);
            assert_eq!(escrow.submission_count(), 1);
            assert!(escrow.get_submission(sub_id).is_some());
            assert!(escrow.get_submission(99).is_none());

            assert_eq!(escrow.quorum_progress(sub_id), Some((0, QUORUM)));
        }
    }
}
