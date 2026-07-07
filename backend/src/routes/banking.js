import express from 'express';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';
import ComplianceReport from '../models/ComplianceReport.js';
import FraudAlert from '../models/FraudAlert.js';

const router = express.Router();

// Helper to run fraud engine on transactions
const runFraudEngine = async (account, txType, amount, description, txId = null) => {
  const result = {
    isFlagged: false,
    riskScore: 10,
    fraudStatus: 'approved',
    flagReason: null,
    autoBlocked: false
  };

  // CTR (Currency Transaction Report) Rule: Cash value transactions > $10,000
  if (amount >= 10000) {
    result.isFlagged = true;
    result.riskScore = Math.max(result.riskScore, 40);
    result.flagReason = 'Regulatory CTR: Transaction exceeds $10,000 threshold';
    
    // Create CTR Report
    await ComplianceReport.create({
      type: 'CTR',
      accountId: account._id,
      accountName: account.name,
      transactionId: txId,
      amount: amount,
      details: `Large currency transaction of type ${txType}. Value: $${amount}. Description: ${description}`,
      status: 'filed'
    });
  }

  // Suspicious Transaction Rule: Transaction > $15,000 triggers Fraud Alert for review
  if (amount >= 15000 && amount < 50000) {
    result.isFlagged = true;
    result.riskScore = 65;
    result.fraudStatus = 'flagged';
    result.flagReason = 'High risk: Transaction exceeds $15,000 verification limit';

    await FraudAlert.create({
      accountId: account._id,
      accountName: account.name,
      transactionId: txId,
      severity: 'medium',
      reason: `Flagged transaction: $${amount} of type ${txType} requires administrative review. Memo: ${description}`,
      amount: amount,
      status: 'active'
    });
  }

  // Critical Fraud Rule: Transaction > $50,000 triggers immediate system block
  if (amount >= 50000) {
    result.isFlagged = true;
    result.riskScore = 95;
    result.fraudStatus = 'blocked';
    result.flagReason = 'CRITICAL FRAUD ALERT: Transaction exceeds $50,000 risk cap. Immediate account suspension.';
    result.autoBlocked = true;

    // Create High Fraud Alert
    await FraudAlert.create({
      accountId: account._id,
      accountName: account.name,
      transactionId: txId,
      severity: 'high',
      reason: `AUTO-BLOCK: Suspicious transaction of $${amount} triggered system protection locks.`,
      amount: amount,
      status: 'blocked'
    });

    // Suspend the account
    await Account.findByIdAndUpdate(account._id, {
      $set: {
        isBlocked: true,
        blockReason: `Auto-suspended: Suspicious transaction of $${amount} detected.`,
        riskScore: 90
      }
    });

    // Create SAR Report
    await ComplianceReport.create({
      type: 'SAR',
      accountId: account._id,
      accountName: account.name,
      transactionId: txId,
      amount: amount,
      details: `Suspicious Activity Report: Account automatically blocked after attempting a transaction of $${amount}.`,
      status: 'pending'
    });
  }

  return result;
};

// 1. Get all accounts
router.get('/accounts', async (req, res) => {
  try {
    const accounts = await Account.find({});
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Create new account (Checking/Savings)
router.post('/accounts', async (req, res) => {
  try {
    const { name, type, balance, currency, ownerName, ownerIdType, ownerIdNumber } = req.body;
    if (!name) return res.status(400).json({ error: 'Account name is required' });

    const accountNumber = 'ACC-' + Math.floor(100000000 + Math.random() * 900000000).toString();
    const initialBalance = Number(balance) || 0;

    const account = await Account.create({
      accountNumber,
      name,
      type: type || 'checking',
      balance: initialBalance,
      currency: currency || 'USD',
      ownerName: ownerName || 'Company Owner',
      ownerIdType: ownerIdType || 'EIN',
      ownerIdNumber: ownerIdNumber || '99-0000000',
      kycStatus: 'pending', // Seed as pending for KYC flow
      riskScore: 10,
      isBlocked: false
    });

    // If initial balance is positive, log a deposit transaction
    if (initialBalance > 0) {
      await Transaction.create({
        accountId: account._id,
        accountName: account.name,
        type: 'deposit',
        amount: initialBalance,
        description: 'Initial account funding',
        runningBalance: initialBalance,
        isFlagged: false,
        riskScore: 10,
        fraudStatus: 'approved'
      });
    }

    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Disburse Loan Account
router.post('/accounts/loan', async (req, res) => {
  try {
    const { name, loanPrincipal, interestRate, termMonths, fundingAccountId, ownerName, ownerIdType, ownerIdNumber } = req.body;
    
    const principal = Number(loanPrincipal);
    const rate = Number(interestRate);
    const term = Number(termMonths);

    if (!name || isNaN(principal) || principal <= 0 || isNaN(rate) || isNaN(term) || term <= 0 || !fundingAccountId) {
      return res.status(400).json({ error: 'Valid name, principal, rate, term, and funding account are required' });
    }

    // Check funding account
    const fundingAccount = await Account.findById(fundingAccountId);
    if (!fundingAccount) return res.status(404).json({ error: 'Funding bank account not found' });
    if (fundingAccount.isBlocked) return res.status(400).json({ error: 'Funding account is currently blocked' });

    // Simple Interest Loan Repayment Calculation
    const totalPayable = principal * (1 + (rate / 100) * (term / 12));
    const monthlyPayment = Number((totalPayable / term).toFixed(2));

    const accountNumber = 'LN-' + Math.floor(100000000 + Math.random() * 900000000).toString();

    // 1. Create the loan account (liability established, starts with negative balance)
    const loan = await Account.create({
      accountNumber,
      name,
      type: 'loan',
      balance: -principal,
      currency: 'USD',
      loanPrincipal: principal,
      interestRate: rate,
      termMonths: term,
      monthlyPayment,
      remainingBalance: principal,
      dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 15),
      ownerName: ownerName || fundingAccount.ownerName || 'Company Owner',
      ownerIdType: ownerIdType || fundingAccount.ownerIdType || 'EIN',
      ownerIdNumber: ownerIdNumber || fundingAccount.ownerIdNumber || '99-0000000',
      kycStatus: 'verified',
      riskScore: 15
    });

    // 2. Deposit principal into funding account
    const updatedFunding = await Account.findByIdAndUpdate(
      fundingAccountId,
      { $inc: { balance: principal } },
      { new: true }
    );

    // 3. Log transaction for Checking/Savings
    await Transaction.create({
      accountId: fundingAccountId,
      accountName: fundingAccount.name,
      type: 'deposit',
      amount: principal,
      description: `Loan Disbursement Receipts: ${loan.name} (Acct: ${loan.accountNumber})`,
      runningBalance: updatedFunding.balance,
      isFlagged: false,
      riskScore: 10,
      fraudStatus: 'approved'
    });

    // 4. Log transaction on the Loan Account itself (Liability Start)
    await Transaction.create({
      accountId: loan._id,
      accountName: loan.name,
      type: 'withdraw',
      amount: principal,
      description: 'Initial Loan Disbursement (Liability Established)',
      runningBalance: -principal,
      isFlagged: false,
      riskScore: 15,
      fraudStatus: 'approved'
    });

    res.status(201).json({ loan, fundingAccount: updatedFunding });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Pay Loan Installment
router.post('/loan/pay', async (req, res) => {
  try {
    const { loanAccountId, fundingAccountId, paymentAmount } = req.body;
    const amount = Number(paymentAmount);

    if (!loanAccountId || !fundingAccountId || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Valid loan account, funding account, and amount are required' });
    }

    const loanAccount = await Account.findById(loanAccountId);
    const fundingAccount = await Account.findById(fundingAccountId);

    if (!loanAccount || !fundingAccount) {
      return res.status(404).json({ error: 'One or both accounts not found' });
    }

    if (loanAccount.type !== 'loan') {
      return res.status(400).json({ error: 'Target account is not a loan account' });
    }

    if (fundingAccount.isBlocked) {
      return res.status(400).json({ error: 'Funding account is blocked' });
    }

    if (fundingAccount.balance < amount) {
      return res.status(400).json({ error: 'Insufficient funds in paying account' });
    }

    // 1. Deduct from funding checking/savings account
    const updatedFunding = await Account.findByIdAndUpdate(
      fundingAccountId,
      { $inc: { balance: -amount } },
      { new: true }
    );

    // 2. Add to loan balance (bringing the negative balance closer to 0)
    // and deduct from outstanding remaining balance
    const updatedLoan = await Account.findByIdAndUpdate(
      loanAccountId,
      { 
        $inc: { 
          balance: amount, 
          remainingBalance: -amount 
        } 
      },
      { new: true }
    );

    // Update loan due date to next month
    const nextDueDate = new Date(loanAccount.dueDate || new Date());
    nextDueDate.setMonth(nextDueDate.getMonth() + 1);
    await Account.findByIdAndUpdate(loanAccountId, { $set: { dueDate: nextDueDate } });
    updatedLoan.dueDate = nextDueDate;

    // 3. Log transaction on checking account (debit)
    await Transaction.create({
      accountId: fundingAccountId,
      accountName: fundingAccount.name,
      type: 'withdraw',
      amount: amount,
      description: `Loan payment installment: ${loanAccount.name} (${loanAccount.accountNumber})`,
      runningBalance: updatedFunding.balance,
      isFlagged: false,
      riskScore: 10,
      fraudStatus: 'approved'
    });

    // 4. Log transaction on loan account (credit)
    await Transaction.create({
      accountId: loanAccountId,
      accountName: loanAccount.name,
      type: 'deposit',
      amount: amount,
      description: 'Monthly loan installment payment received',
      runningBalance: updatedLoan.balance,
      isFlagged: false,
      riskScore: 10,
      fraudStatus: 'approved'
    });

    res.json({ loan: updatedLoan, fundingAccount: updatedFunding });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Deposit money
router.post('/deposit', async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;
    const depositAmount = Number(amount);
    
    if (!accountId || isNaN(depositAmount) || depositAmount <= 0) {
      return res.status(400).json({ error: 'Valid accountId and positive amount are required' });
    }

    const account = await Account.findById(accountId);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    if (account.isBlocked) return res.status(400).json({ error: 'Account is blocked due to security restrictions' });

    // Run Fraud Engine Checks
    const fraudResult = await runFraudEngine(account, 'deposit', depositAmount, description || 'Cash deposit');
    if (fraudResult.autoBlocked) {
      return res.status(403).json({ error: 'Transaction blocked automatically. Account suspended for compliance audit.' });
    }

    // Update account balance
    const updatedAccount = await Account.findByIdAndUpdate(
      accountId,
      { $inc: { balance: depositAmount } },
      { new: true }
    );

    // Create transaction ledger record
    const transaction = await Transaction.create({
      accountId: accountId,
      accountName: account.name,
      type: 'deposit',
      amount: depositAmount,
      description: description || 'Cash deposit',
      runningBalance: updatedAccount.balance,
      isFlagged: fraudResult.isFlagged,
      riskScore: fraudResult.riskScore,
      fraudStatus: fraudResult.fraudStatus,
      flagReason: fraudResult.flagReason
    });

    res.json({ account: updatedAccount, transaction });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Withdraw money
router.post('/withdraw', async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;
    const withdrawAmount = Number(amount);

    if (!accountId || isNaN(withdrawAmount) || withdrawAmount <= 0) {
      return res.status(400).json({ error: 'Valid accountId and positive amount are required' });
    }

    const account = await Account.findById(accountId);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    if (account.isBlocked) return res.status(400).json({ error: 'Account is blocked due to security restrictions' });

    if (account.balance < withdrawAmount && account.type !== 'loan') {
      return res.status(400).json({ error: 'Insufficient funds' });
    }

    // Run Fraud Engine Checks
    const fraudResult = await runFraudEngine(account, 'withdraw', withdrawAmount, description || 'Cash withdrawal');
    if (fraudResult.autoBlocked) {
      return res.status(403).json({ error: 'Transaction blocked automatically. Account suspended for compliance audit.' });
    }

    // Update account balance
    const updatedAccount = await Account.findByIdAndUpdate(
      accountId,
      { $inc: { balance: -withdrawAmount } },
      { new: true }
    );

    // Create transaction ledger record
    const transaction = await Transaction.create({
      accountId: accountId,
      accountName: account.name,
      type: 'withdraw',
      amount: withdrawAmount,
      description: description || 'Cash withdrawal',
      runningBalance: updatedAccount.balance,
      isFlagged: fraudResult.isFlagged,
      riskScore: fraudResult.riskScore,
      fraudStatus: fraudResult.fraudStatus,
      flagReason: fraudResult.flagReason
    });

    res.json({ account: updatedAccount, transaction });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Transfer money
router.post('/transfer', async (req, res) => {
  try {
    const { sourceAccountId, targetAccountId, amount, description } = req.body;
    const transferAmount = Number(amount);

    if (!sourceAccountId || !targetAccountId || isNaN(transferAmount) || transferAmount <= 0) {
      return res.status(400).json({ error: 'Valid source, target accounts, and positive amount are required' });
    }

    if (sourceAccountId === targetAccountId) {
      return res.status(400).json({ error: 'Source and target accounts must be different' });
    }

    const sourceAccount = await Account.findById(sourceAccountId);
    const targetAccount = await Account.findById(targetAccountId);

    if (!sourceAccount || !targetAccount) {
      return res.status(404).json({ error: 'One or both accounts not found' });
    }

    if (sourceAccount.isBlocked) return res.status(400).json({ error: 'Source account is blocked' });
    if (targetAccount.isBlocked) return res.status(400).json({ error: 'Destination account is blocked' });

    if (sourceAccount.balance < transferAmount && sourceAccount.type !== 'loan') {
      return res.status(400).json({ error: 'Insufficient funds in source account' });
    }

    // Run Fraud Engine Checks
    const fraudResult = await runFraudEngine(sourceAccount, 'transfer_out', transferAmount, description || `Transfer to ${targetAccount.name}`);
    if (fraudResult.autoBlocked) {
      return res.status(403).json({ error: 'Transaction blocked automatically. Account suspended for compliance audit.' });
    }

    // 1. Deduct from source
    const updatedSource = await Account.findByIdAndUpdate(
      sourceAccountId,
      { $inc: { balance: -transferAmount } },
      { new: true }
    );

    // 2. Add to target
    const updatedTarget = await Account.findByIdAndUpdate(
      targetAccountId,
      { $inc: { balance: transferAmount } },
      { new: true }
    );

    // 3. Log transaction for source (transfer_out)
    const txOut = await Transaction.create({
      accountId: sourceAccountId,
      accountName: sourceAccount.name,
      type: 'transfer_out',
      amount: transferAmount,
      description: description || `Transfer to ${targetAccount.name}`,
      runningBalance: updatedSource.balance,
      isFlagged: fraudResult.isFlagged,
      riskScore: fraudResult.riskScore,
      fraudStatus: fraudResult.fraudStatus,
      flagReason: fraudResult.flagReason
    });

    // 4. Log transaction for target (transfer_in)
    await Transaction.create({
      accountId: targetAccountId,
      accountName: targetAccount.name,
      type: 'transfer_in',
      amount: transferAmount,
      description: description || `Transfer from ${sourceAccount.name}`,
      runningBalance: updatedTarget.balance,
      isFlagged: false,
      riskScore: 10,
      fraudStatus: 'approved'
    });

    res.json({
      sourceAccount: updatedSource,
      targetAccount: updatedTarget,
      transaction: txOut
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 8. Get transactions ledger
router.get('/transactions', async (req, res) => {
  try {
    const transactions = await Transaction.find({}, { date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 9. Update KYC status
router.post('/accounts/:id/kyc', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid KYC status' });
    }

    const updatedAccount = await Account.findByIdAndUpdate(
      req.params.id,
      { $set: { kycStatus: status, riskScore: status === 'verified' ? 10 : 50 } },
      { new: true }
    );

    if (!updatedAccount) return res.status(404).json({ error: 'Account not found' });
    res.json(updatedAccount);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 10. Toggle account security blocks
router.post('/accounts/:id/block', async (req, res) => {
  try {
    const { isBlocked, blockReason } = req.body;
    const update = { isBlocked: !!isBlocked };
    if (isBlocked) {
      update.blockReason = blockReason || 'Manual administrative lock';
      update.riskScore = 80;
    } else {
      update.blockReason = null;
      update.riskScore = 15;
    }

    const updatedAccount = await Account.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );

    if (!updatedAccount) return res.status(404).json({ error: 'Account not found' });
    res.json(updatedAccount);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 11. Manually Flag a transaction for SAR audit
router.post('/transactions/:id/flag', async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ error: 'Reason for flag/SAR filing is required' });

    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ error: 'Transaction log not found' });

    // Update transaction flag details
    const updatedTx = await Transaction.findByIdAndUpdate(
      req.params.id,
      { 
        $set: { 
          isFlagged: true, 
          fraudStatus: 'flagged', 
          flagReason: reason 
        } 
      },
      { new: true }
    );

    // Create SAR compliance report
    await ComplianceReport.create({
      type: 'SAR',
      accountId: tx.accountId,
      accountName: tx.accountName,
      transactionId: tx._id,
      amount: tx.amount,
      details: `Manual Suspicious Activity Report (SAR) filing. Reason: ${reason}. Original Tx Memo: ${tx.description}`,
      status: 'pending'
    });

    res.json(updatedTx);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 12. Fetch security fraud alerts
router.get('/security/alerts', async (req, res) => {
  try {
    const alerts = await FraudAlert.find({}, { createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 13. Resolve Fraud Alert
router.post('/security/alerts/:id/resolve', async (req, res) => {
  try {
    const { status } = req.body; // resolved, blocked
    if (!['resolved', 'blocked'].includes(status)) {
      return res.status(400).json({ error: 'Invalid resolve status' });
    }

    const alert = await FraudAlert.findById(req.params.id);
    if (!alert) return res.status(404).json({ error: 'Security alert not found' });

    // Update alert status
    const updatedAlert = await FraudAlert.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );

    // If resolved, lower risk score of account
    if (status === 'resolved') {
      await Account.findByIdAndUpdate(alert.accountId, {
        $set: { riskScore: 15 }
      });
    }

    res.json(updatedAlert);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 14. Fetch regulatory compliance reports (CTRs & SARs)
router.get('/compliance/reports', async (req, res) => {
  try {
    const reports = await ComplianceReport.find({}, { date: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
