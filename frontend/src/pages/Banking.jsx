import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Landmark, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  RefreshCw, 
  Search,
  Filter,
  DollarSign,
  AlertCircle,
  FileText,
  Shield,
  ShieldCheck,
  UserCheck,
  UserX,
  Printer,
  Calendar,
  Lock,
  Unlock,
  AlertOctagon,
  Percent
} from 'lucide-react';

export default function Banking() {
  const { 
    accounts, 
    transactions, 
    complianceReports,
    fraudAlerts,
    createAccount, 
    createLoanAccount,
    payLoanInstallment,
    depositFunds, 
    withdrawFunds, 
    transferFunds,
    updateKycStatus,
    toggleAccountBlock,
    resolveFraudAlert
  } = useApp();

  // Navigation tab: 'accounts' | 'ledger' | 'security'
  const [activeTab, setActiveTab] = useState('accounts');

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');

  // Modals state
  const [activeModal, setActiveModal] = useState(null); // 'account', 'loan', 'pay_loan', 'deposit', 'withdraw', 'transfer', 'statement'
  const [selectedAccountForStatement, setSelectedAccountForStatement] = useState('');
  const [selectedMonthForStatement, setSelectedMonthForStatement] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Form inputs state
  const [accountForm, setAccountForm] = useState({ name: '', type: 'checking', balance: '', ownerName: '', ownerIdType: 'SSN', ownerIdNumber: '' });
  const [loanForm, setLoanForm] = useState({ name: '', loanPrincipal: '', interestRate: '6.5', termMonths: '24', fundingAccountId: '' });
  const [payLoanForm, setPayLoanForm] = useState({ loanAccountId: '', fundingAccountId: '', paymentAmount: '' });
  const [txForm, setTxForm] = useState({ accountId: '', amount: '', description: '' });
  const [transferForm, setTransferForm] = useState({ sourceAccountId: '', targetAccountId: '', amount: '', description: '' });

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  const handleCreateAccountSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    
    if (!accountForm.name) return setFormError('Account name is required');
    if (!accountForm.ownerName) return setFormError('Account owner name is required');
    if (!accountForm.ownerIdNumber) return setFormError('Identity number (SSN/EIN) is required');
    
    const res = await createAccount({
      ...accountForm,
      balance: accountForm.balance ? Number(accountForm.balance) : 0
    });

    if (res.success) {
      setFormSuccess('Account initialized! KYC status set to PENDING.');
      setTimeout(() => {
        setActiveModal(null);
        setAccountForm({ name: '', type: 'checking', balance: '', ownerName: '', ownerIdType: 'SSN', ownerIdNumber: '' });
        setFormSuccess('');
      }, 1500);
    } else {
      setFormError(res.error);
    }
  };

  const handleCreateLoanSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const { name, loanPrincipal, interestRate, termMonths, fundingAccountId } = loanForm;
    if (!name) return setFormError('Loan reference name is required');
    if (!loanPrincipal || Number(loanPrincipal) <= 0) return setFormError('Please enter a valid principal amount');
    if (!fundingAccountId) return setFormError('Please select checking/savings to receive funds');

    const res = await createLoanAccount({
      name,
      loanPrincipal: Number(loanPrincipal),
      interestRate: Number(interestRate),
      termMonths: Number(termMonths),
      fundingAccountId
    });

    if (res.success) {
      setFormSuccess('Loan disbursed successfully! Funds credited to checking.');
      setTimeout(() => {
        setActiveModal(null);
        setLoanForm({ name: '', loanPrincipal: '', interestRate: '6.5', termMonths: '24', fundingAccountId: '' });
        setFormSuccess('');
      }, 1500);
    } else {
      setFormError(res.error);
    }
  };

  const handlePayLoanSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const { loanAccountId, fundingAccountId, paymentAmount } = payLoanForm;
    if (!loanAccountId) return setFormError('Please select the loan account to pay');
    if (!fundingAccountId) return setFormError('Please select the source funding account');
    if (!paymentAmount || Number(paymentAmount) <= 0) return setFormError('Please enter a valid repayment amount');

    const res = await payLoanInstallment(loanAccountId, fundingAccountId, Number(paymentAmount));
    if (res.success) {
      setFormSuccess('Loan repayment installment processed!');
      setTimeout(() => {
        setActiveModal(null);
        setPayLoanForm({ loanAccountId: '', fundingAccountId: '', paymentAmount: '' });
        setFormSuccess('');
      }, 1500);
    } else {
      setFormError(res.error);
    }
  };

  const handleDepositSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const { accountId, amount, description } = txForm;
    if (!accountId) return setFormError('Please select a target account');
    if (!amount || Number(amount) <= 0) return setFormError('Please enter a valid deposit amount');

    const res = await depositFunds(accountId, Number(amount), description);
    if (res.success) {
      setFormSuccess('Funds deposited successfully!');
      setTimeout(() => {
        setActiveModal(null);
        setTxForm({ accountId: '', amount: '', description: '' });
        setFormSuccess('');
      }, 1000);
    } else {
      setFormError(res.error);
    }
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const { accountId, amount, description } = txForm;
    if (!accountId) return setFormError('Please select a funding account');
    if (!amount || Number(amount) <= 0) return setFormError('Please enter a valid withdrawal amount');

    const res = await withdrawFunds(accountId, Number(amount), description);
    if (res.success) {
      setFormSuccess('Funds withdrawn successfully!');
      setTimeout(() => {
        setActiveModal(null);
        setTxForm({ accountId: '', amount: '', description: '' });
        setFormSuccess('');
      }, 1000);
    } else {
      setFormError(res.error);
    }
  };

  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const { sourceAccountId, targetAccountId, amount, description } = transferForm;
    if (!sourceAccountId) return setFormError('Please select the source account');
    if (!targetAccountId) return setFormError('Please select the destination account');
    if (sourceAccountId === targetAccountId) return setFormError('Source and destination accounts must differ');
    if (!amount || Number(amount) <= 0) return setFormError('Please enter a valid transfer amount');

    const res = await transferFunds(sourceAccountId, targetAccountId, Number(amount), description);
    if (res.success) {
      setFormSuccess('Funds transferred successfully!');
      setTimeout(() => {
        setActiveModal(null);
        setTransferForm({ sourceAccountId: '', targetAccountId: '', amount: '', description: '' });
        setFormSuccess('');
      }, 1000);
    } else {
      setFormError(res.error);
    }
  };

  // Get months from transactions for statement generation
  const getAvailableMonths = () => {
    if (!transactions || transactions.length === 0) return [];
    const months = transactions.map(tx => {
      const date = new Date(tx.date || tx.createdAt);
      return {
        label: date.toLocaleString('default', { month: 'long', year: 'numeric' }),
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      };
    });
    // Remove duplicates
    return Array.from(new Set(months.map(m => JSON.stringify(m)))).map(m => JSON.parse(m));
  };

  // Generate Statement Modal Data
  const getStatementData = () => {
    if (!selectedAccountForStatement || !selectedMonthForStatement) return null;
    const account = accounts.find(a => a._id === selectedAccountForStatement);
    if (!account) return null;

    const [year, month] = selectedMonthForStatement.split('-').map(Number);
    
    // Filter transactions in that month
    const statementTx = transactions
      .filter(tx => {
        const d = new Date(tx.date || tx.createdAt);
        return tx.accountId === selectedAccountForStatement && 
               d.getFullYear() === year && 
               (d.getMonth() + 1) === month;
      })
      .sort((a, b) => new Date(a.date || a.createdAt) - new Date(b.date || b.createdAt));

    // Calculate summaries
    let totalDeposited = 0;
    let totalWithdrawn = 0;
    
    statementTx.forEach(tx => {
      const isCredit = ['deposit', 'transfer_in', 'sale'].includes(tx.type);
      if (isCredit) {
        totalDeposited += tx.amount;
      } else {
        totalWithdrawn += tx.amount;
      }
    });

    const endingTx = statementTx[statementTx.length - 1];
    const endingBalance = endingTx ? (endingTx.runningBalance || account.balance) : account.balance;
    const startingBalance = endingBalance - totalDeposited + totalWithdrawn;

    return {
      account,
      transactions: statementTx,
      startingBalance,
      totalDeposited,
      totalWithdrawn,
      endingBalance,
      monthLabel: new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })
    };
  };

  const handlePrint = () => {
    window.print();
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(search.toLowerCase()) || 
                          tx.accountName?.toLowerCase().includes(search.toLowerCase());
    
    let matchesType = true;
    if (typeFilter === 'credits') {
      matchesType = ['deposit', 'transfer_in', 'sale'].includes(tx.type);
    } else if (typeFilter === 'debits') {
      matchesType = ['withdraw', 'transfer_out', 'purchase'].includes(tx.type);
    } else if (typeFilter !== 'all') {
      matchesType = tx.type === typeFilter;
    }

    const matchesAccount = accountFilter === 'all' || tx.accountId === accountFilter;

    return matchesSearch && matchesType && matchesAccount;
  });

  const activeStatement = getStatementData();

  return (
    <div className="animate-fade-in" style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Banking Ledger & Security</h1>
          <p style={styles.subtitle}>Manage loan portfolios, generate monthly statements, and inspect compliance risk audit feeds</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => setActiveModal('account')} className="btn-secondary">
            <Plus size={16} /> New Account
          </button>
          <button onClick={() => {
            setActiveModal('loan');
            setLoanForm(p => ({ ...p, fundingAccountId: accounts.find(a => a.type !== 'loan')?._id || '' }));
          }} className="btn-primary">
            <Percent size={16} /> Disburse Loan
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div style={styles.tabContainer}>
        <button 
          onClick={() => setActiveTab('accounts')} 
          style={{ ...styles.tabBtn, ...(activeTab === 'accounts' ? styles.tabBtnActive : {}) }}
        >
          <Landmark size={16} /> Accounts & Loans
        </button>
        <button 
          onClick={() => setActiveTab('ledger')} 
          style={{ ...styles.tabBtn, ...(activeTab === 'ledger' ? styles.tabBtnActive : {}) }}
        >
          <FileText size={16} /> Audit Ledger
        </button>
        <button 
          onClick={() => setActiveTab('security')} 
          style={{ ...styles.tabBtn, ...(activeTab === 'security' ? styles.tabBtnActive : {}) }}
        >
          <Shield size={16} /> Security & KYC
        </button>
      </div>

      {/* TABS CONTENT */}

      {/* TAB 1: ACCOUNTS & LOANS */}
      {activeTab === 'accounts' && (
        <>
          {/* Card list: Separating deposits and liability loan portfolios */}
          <div>
            <h3 style={styles.sectionTitle}>Liquid Bank Accounts</h3>
            <div style={styles.cardList}>
              {accounts.filter(a => a.type !== 'loan').map((acc, idx) => {
                const cardGradients = [
                  'linear-gradient(135deg, #1d4ed8, #1e3a8a)', // deep blue
                  'linear-gradient(135deg, #4c1d95, #2e1065)', // purple
                  'linear-gradient(135deg, #0f766e, #115e59)'  // teal
                ];
                const bgGrad = cardGradients[idx % cardGradients.length];

                return (
                  <div key={acc._id} style={{ ...styles.creditCard, background: bgGrad }} className="credit-card-glow">
                    {acc.isBlocked && (
                      <div style={styles.blockedOverlay}>
                        <Lock size={32} color="var(--color-danger)" />
                        <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-danger)' }}>ACCOUNT BLOCKED</span>
                      </div>
                    )}
                    <div style={styles.cardHeader}>
                      <div style={styles.cardChip}></div>
                      <Landmark size={22} color="rgba(255,255,255,0.7)" />
                    </div>
                    <div style={styles.cardBody}>
                      <h3 style={styles.cardName}>{acc.name}</h3>
                      <p style={styles.cardNumber}>{acc.accountNumber.replace(/(\d{4})/g, '$1 ')}</p>
                    </div>
                    <div style={styles.cardFooter}>
                      <div style={styles.cardBalanceWrapper}>
                        <span style={styles.cardBalanceLabel}>Available Balance</span>
                        <h2 style={styles.cardBalance}>{formatCurrency(acc.balance)}</h2>
                      </div>
                      <span style={styles.cardBadge}>{acc.type}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <h3 style={styles.sectionTitle}>Outstanding Loan Portfolios</h3>
            {accounts.filter(a => a.type === 'loan').length > 0 ? (
              <div style={styles.cardList}>
                {accounts.filter(a => a.type === 'loan').map((loan) => (
                  <div key={loan._id} style={{ ...styles.creditCard, background: 'linear-gradient(135deg, #27272a, #09090b)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                    {loan.isBlocked && (
                      <div style={styles.blockedOverlay}>
                        <Lock size={32} color="var(--color-danger)" />
                        <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-danger)' }}>LOAN LOCKED</span>
                      </div>
                    )}
                    <div style={styles.cardHeader}>
                      <div style={{ ...styles.cardChip, background: 'linear-gradient(135deg, #94a3b8, #475569)' }}></div>
                      <Percent size={20} color="#f87171" />
                    </div>
                    <div style={styles.cardBody}>
                      <h3 style={styles.cardName}>{loan.name}</h3>
                      <p style={styles.cardNumber}>{loan.accountNumber}</p>
                      <div style={styles.loanDetailsGrid}>
                        <div>
                          <span style={styles.loanDetailLabel}>Rate:</span>
                          <span style={styles.loanDetailVal}>{loan.interestRate}% APR</span>
                        </div>
                        <div>
                          <span style={styles.loanDetailLabel}>Term:</span>
                          <span style={styles.loanDetailVal}>{loan.termMonths}m</span>
                        </div>
                        <div>
                          <span style={styles.loanDetailLabel}>Monthly:</span>
                          <span style={styles.loanDetailVal}>{formatCurrency(loan.monthlyPayment)}</span>
                        </div>
                      </div>
                    </div>
                    <div style={styles.cardFooter}>
                      <div style={styles.cardBalanceWrapper}>
                        <span style={styles.cardBalanceLabel}>Remaining Debt</span>
                        <h2 style={{ ...styles.cardBalance, color: 'var(--text-danger)' }}>{formatCurrency(Math.abs(loan.balance))}</h2>
                      </div>
                      <button 
                        onClick={() => {
                          setActiveModal('pay_loan');
                          setPayLoanForm({ 
                            loanAccountId: loan._id, 
                            fundingAccountId: accounts.find(a => a.type !== 'loan')?._id || '', 
                            paymentAmount: loan.monthlyPayment 
                          });
                        }} 
                        className="btn-primary" 
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', boxShadow: 'none' }}
                        disabled={loan.isBlocked}
                      >
                        Repay
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.noDataBox}>
                <p>No active loan portfolio liabilities logged for this workspace.</p>
              </div>
            )}
          </div>

          {/* Quick Operations Row */}
          <div style={{ marginTop: '1rem' }}>
            <h3 style={styles.sectionTitle}>Transactional Service Panel</h3>
            <div style={styles.actionsRow}>
              <button onClick={() => { setActiveModal('deposit'); setTxForm(p => ({ ...p, accountId: accounts[0]?._id || '' })); }} style={styles.actionBtn}>
                <div style={{ ...styles.actionIcon, backgroundColor: 'rgba(16, 185, 129, 0.15)' }}>
                  <ArrowDownLeft size={20} color="var(--color-success)" />
                </div>
                <div>
                  <h4 style={styles.actionBtnTitle}>Deposit Funds</h4>
                  <span style={styles.actionBtnDesc}>Inject liquid cash reserve</span>
                </div>
              </button>

              <button onClick={() => { setActiveModal('withdraw'); setTxForm(p => ({ ...p, accountId: accounts[0]?._id || '' })); }} style={styles.actionBtn}>
                <div style={{ ...styles.actionIcon, backgroundColor: 'rgba(239, 68, 68, 0.15)' }}>
                  <ArrowUpRight size={20} color="var(--color-danger)" />
                </div>
                <div>
                  <h4 style={styles.actionBtnTitle}>Withdraw Cash</h4>
                  <span style={styles.actionBtnDesc}>Withdraw cash liquidity</span>
                </div>
              </button>

              <button onClick={() => { 
                setActiveModal('transfer'); 
                setTransferForm(p => ({ 
                  ...p, 
                  sourceAccountId: accounts.find(a => a.type !== 'loan')?._id || '', 
                  targetAccountId: accounts.find(a => a.type !== 'loan' && a._id !== accounts[0]?._id)?._id || '' 
                })); 
              }} style={styles.actionBtn}>
                <div style={{ ...styles.actionIcon, backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
                  <RefreshCw size={18} color="var(--color-purple)" />
                </div>
                <div>
                  <h4 style={styles.actionBtnTitle}>Transfer Money</h4>
                  <span style={styles.actionBtnDesc}>Internal reserve allocation</span>
                </div>
              </button>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: AUDIT LEDGER */}
      {activeTab === 'ledger' && (
        <div className="premium-card" style={styles.ledgerCard}>
          <div style={styles.ledgerHeader}>
            <div>
              <h3 style={styles.ledgerTitle}>Transaction Audit Ledger</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Historical transaction logs showing running balance audit trail</p>
            </div>
            
            <div style={styles.filtersWrapper}>
              {/* Statement Trigger */}
              <button 
                onClick={() => {
                  setActiveModal('statement');
                  setSelectedAccountForStatement(accounts[0]?._id || '');
                  const months = getAvailableMonths();
                  setSelectedMonthForStatement(months[0]?.value || '');
                }} 
                className="btn-secondary" 
                style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}
              >
                <Printer size={14} /> Generate Statement
              </button>

              {/* Search */}
              <div style={styles.searchBox}>
                <Search size={16} color="var(--text-muted)" style={styles.searchIcon} />
                <input 
                  type="text" 
                  placeholder="Search ledger..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  style={styles.searchInput}
                />
              </div>

              {/* Type filter */}
              <select 
                value={typeFilter} 
                onChange={(e) => setTypeFilter(e.target.value)} 
                className="form-select" 
                style={styles.selectFilter}
              >
                <option value="all">All Types</option>
                <option value="credits">All Credits (+)</option>
                <option value="debits">All Debits (-)</option>
                <option value="deposit">Deposits</option>
                <option value="withdraw">Withdrawals</option>
                <option value="transfer_in">Transfers (In)</option>
                <option value="transfer_out">Transfers (Out)</option>
                <option value="sale">Client Sales</option>
                <option value="purchase">Product Purchases</option>
              </select>

              {/* Account filter */}
              <select 
                value={accountFilter} 
                onChange={(e) => setAccountFilter(e.target.value)} 
                className="form-select" 
                style={styles.selectFilter}
              >
                <option value="all">All Accounts</option>
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Ledger Table */}
          <div style={styles.tableWrapper}>
            {filteredTransactions.length > 0 ? (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Date & Time</th>
                    <th style={styles.th}>Reference Account</th>
                    <th style={styles.th}>Type</th>
                    <th style={styles.th}>Description</th>
                    <th style={styles.th}>Amount</th>
                    <th style={{ ...styles.th, textAlign: 'right' }}>Running Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map(tx => {
                    const isCredit = ['deposit', 'transfer_in', 'sale'].includes(tx.type);
                    
                    let badgeClass = 'badge-info';
                    if (tx.type === 'deposit' || tx.type === 'sale') badgeClass = 'badge-success';
                    if (tx.type === 'withdraw' || tx.type === 'purchase') badgeClass = 'badge-danger';

                    return (
                      <tr key={tx._id} style={styles.tr}>
                        <td style={styles.td}>
                          {new Date(tx.date || tx.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric', month: 'short', day: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                        <td style={styles.td}>
                          <div style={styles.accountCol}>
                            <Landmark size={14} color="var(--text-muted)" />
                            <span>{tx.accountName || 'Unknown'}</span>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <span className={`badge ${badgeClass}`}>{tx.type.replace('_', ' ')}</span>
                        </td>
                        <td style={styles.td}>{tx.description}</td>
                        <td style={{ 
                          ...styles.td, 
                          fontWeight: '700', 
                          color: isCredit ? 'var(--text-success)' : 'var(--text-danger)',
                        }}>
                          {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                        </td>
                        <td style={{ ...styles.td, textAlign: 'right', fontWeight: '500', color: 'var(--text-secondary)' }}>
                          {formatCurrency(tx.runningBalance)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div style={styles.noData}>
                <p>No transaction logs matched your filtering parameters.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SECURITY & KYC */}
      {activeTab === 'security' && (
        <div style={styles.securityGrid}>
          {/* KYC Status Directory */}
          <div className="premium-card">
            <div style={styles.secCardHeader}>
              <UserCheck size={20} color="var(--color-primary)" />
              <h3 style={styles.secTitle}>KYC Identity Audits</h3>
            </div>
            <p style={styles.secSubtitle}>Verify customer identities and compliance statuses</p>
            
            <div style={styles.kycList}>
              {accounts.map(acc => (
                <div key={acc._id} style={styles.kycItem}>
                  <div style={styles.kycInfo}>
                    <h4 style={styles.kycName}>{acc.ownerName || 'Company Owner'}</h4>
                    <span style={styles.kycMeta}>{acc.name} • {acc.ownerIdType || 'EIN'}: {acc.ownerIdNumber || 'Pending'}</span>
                  </div>
                  <div style={styles.kycActions}>
                    {acc.kycStatus === 'pending' ? (
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button 
                          onClick={() => updateKycStatus(acc._id, 'verified')} 
                          style={styles.kycActionBtnSuccess} 
                          title="Verify Document"
                        >
                          <UserCheck size={14} /> Verify
                        </button>
                        <button 
                          onClick={() => updateKycStatus(acc._id, 'rejected')} 
                          style={styles.kycActionBtnDanger} 
                          title="Reject Document"
                        >
                          <UserX size={14} /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className={`badge ${acc.kycStatus === 'verified' ? 'badge-success' : 'badge-danger'}`}>
                        {acc.kycStatus}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Account Locks & Risk Scores */}
          <div className="premium-card">
            <div style={styles.secCardHeader}>
              <Lock size={20} color="var(--color-warning)" />
              <h3 style={styles.secTitle}>Reserve Blocks & Risk Score</h3>
            </div>
            <p style={styles.secSubtitle}>Manage active system freezes and evaluate fraud risks</p>

            <div style={styles.kycList}>
              {accounts.map(acc => {
                const getRiskColor = (score) => {
                  if (score > 70) return 'var(--text-danger)';
                  if (score > 30) return '#fbbf24';
                  return 'var(--text-success)';
                };

                return (
                  <div key={acc._id} style={styles.kycItem}>
                    <div style={styles.kycInfo}>
                      <h4 style={styles.kycName}>{acc.name}</h4>
                      <span style={styles.kycMeta}>
                        Risk Score: <strong style={{ color: getRiskColor(acc.riskScore) }}>{acc.riskScore || 10}/100</strong>
                      </span>
                      {acc.isBlocked && <span style={styles.blockReasonTag}>Block: {acc.blockReason}</span>}
                    </div>
                    <div>
                      {acc.isBlocked ? (
                        <button 
                          onClick={() => toggleAccountBlock(acc._id, false)} 
                          style={styles.kycActionBtnSuccess}
                        >
                          <Unlock size={14} /> Unblock
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            const reason = window.prompt('Enter freeze reason for ' + acc.name);
                            if (reason) toggleAccountBlock(acc._id, true, reason);
                          }} 
                          style={styles.kycActionBtnDanger}
                        >
                          <Lock size={14} /> Freeze
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fraud Security Alerts */}
          <div className="premium-card" style={{ gridColumn: 'span 2' }}>
            <div style={styles.secCardHeader}>
              <AlertOctagon size={22} color="var(--color-danger)" />
              <h3 style={styles.secTitle}>Active Fraud Alerts Review</h3>
            </div>
            <p style={styles.secSubtitle}>Real-time triggers generated by the compliance fraud engine</p>

            <div style={styles.tableWrapper}>
              {fraudAlerts.length > 0 ? (
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th>Account</th>
                      <th>Severity</th>
                      <th>Alert Reason</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fraudAlerts.map(alert => (
                      <tr key={alert._id} style={styles.tr}>
                        <td style={styles.td}><strong>{alert.accountName}</strong></td>
                        <td style={styles.td}>
                          <span className={`badge ${alert.severity === 'high' ? 'badge-danger' : 'badge-warning'}`}>
                            {alert.severity}
                          </span>
                        </td>
                        <td style={styles.td}>{alert.reason}</td>
                        <td style={styles.td}>{formatCurrency(alert.amount)}</td>
                        <td style={styles.td}>
                          <span style={{ fontWeight: '600', color: alert.status === 'active' ? 'var(--text-danger)' : 'var(--text-success)' }}>
                            {alert.status.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ ...styles.td, textAlign: 'right' }}>
                          {alert.status === 'active' || alert.status === 'blocked' ? (
                            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                              <button 
                                onClick={() => resolveFraudAlert(alert._id, 'resolved')} 
                                className="btn-secondary" 
                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                              >
                                Resolve
                              </button>
                              <button 
                                onClick={() => resolveFraudAlert(alert._id, 'blocked')} 
                                className="btn-primary" 
                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', backgroundColor: 'var(--color-danger)' }}
                              >
                                Maintain Block
                              </button>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Audited & Clear</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={styles.noData}>
                  <p>No active fraud security alerts in history.</p>
                </div>
              )}
            </div>
          </div>

          {/* Compliance & Regulatory Reports */}
          <div className="premium-card" style={{ gridColumn: 'span 2' }}>
            <div style={styles.secCardHeader}>
              <ShieldCheck size={22} color="var(--color-success)" />
              <h3 style={styles.secTitle}>Regulatory Filings & Compliance Reports</h3>
            </div>
            <p style={styles.secSubtitle}>Currency Transaction Reports (CTR) and Suspicious Activity Reports (SAR) logged automatically</p>

            <div style={styles.tableWrapper}>
              {complianceReports.length > 0 ? (
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Reporting Type</th>
                      <th>Account Reference</th>
                      <th>Transaction Value</th>
                      <th>Filing Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complianceReports.map(report => (
                      <tr key={report._id} style={styles.tr}>
                        <td style={styles.td}>
                          {new Date(report.date || report.createdAt).toLocaleDateString(undefined, {
                            month: 'short', day: 'numeric', year: 'numeric'
                          })}
                        </td>
                        <td style={styles.td}>
                          <span className={`badge ${report.type === 'SAR' ? 'badge-danger' : 'badge-info'}`}>
                            {report.type}
                          </span>
                        </td>
                        <td style={styles.td}>{report.accountName}</td>
                        <td style={styles.td}><strong>{formatCurrency(report.amount)}</strong></td>
                        <td style={styles.td}>
                          <span style={{ color: 'var(--text-success)', fontWeight: '600' }}>FILED / COMPLETE</span>
                        </td>
                        <td style={styles.td}>{report.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={styles.noData}>
                  <p>No compliance regulatory CTR or SAR files logged.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {activeModal && (
        <div style={styles.modalOverlay} onClick={() => setActiveModal(null)}>
          <div 
            style={{ 
              ...styles.modalContent, 
              maxWidth: activeModal === 'statement' ? '700px' : '480px',
              // Use media style helper for printable layout
              display: 'flex', flexDirection: 'column' 
            }} 
            onClick={(e) => e.stopPropagation()} 
            className="premium-card animate-fade-in"
          >
            {/* Modal headers */}
            {activeModal !== 'statement' && (
              <h3 style={styles.modalTitle}>
                {activeModal === 'account' && 'Initialize New Bank Account'}
                {activeModal === 'loan' && 'Disburse Business Repayment Loan'}
                {activeModal === 'pay_loan' && 'Execute Loan Installment Pay'}
                {activeModal === 'deposit' && 'Record Cash Deposit'}
                {activeModal === 'withdraw' && 'Record Cash Withdrawal'}
                {activeModal === 'transfer' && 'Execute Fund Transfer'}
              </h3>
            )}

            {formError && (
              <div style={styles.formAlertError}>
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}
            {formSuccess && (
              <div style={styles.formAlertSuccess}>
                <span>{formSuccess}</span>
              </div>
            )}

            {/* 1. Account form */}
            {activeModal === 'account' && (
              <form onSubmit={handleCreateAccountSubmit}>
                <div className="form-group">
                  <label className="form-label">Account Profile Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Operating Savings" 
                    value={accountForm.name} 
                    onChange={e => setAccountForm(p => ({ ...p, name: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Account Classification</label>
                  <select 
                    value={accountForm.type} 
                    onChange={e => setAccountForm(p => ({ ...p, type: e.target.value }))}
                    className="form-select"
                  >
                    <option value="checking">Checking / Liquid Operating</option>
                    <option value="savings">Savings / Term Reserve</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Opening Balance ($)</label>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    value={accountForm.balance} 
                    onChange={e => setAccountForm(p => ({ ...p, balance: e.target.value }))}
                    className="form-input"
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <h4 style={{ fontSize: '0.85rem', fontWeight: '700', margin: '1rem 0 0.5rem 0', color: 'var(--text-secondary)' }}>KYC Owner Identity Registration</h4>
                
                <div className="form-group">
                  <label className="form-label">Owner Full Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Johnathan Doe" 
                    value={accountForm.ownerName} 
                    onChange={e => setAccountForm(p => ({ ...p, ownerName: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">ID Type</label>
                    <select 
                      value={accountForm.ownerIdType} 
                      onChange={e => setAccountForm(p => ({ ...p, ownerIdType: e.target.value }))}
                      className="form-select"
                    >
                      <option value="SSN">SSN</option>
                      <option value="EIN">EIN</option>
                      <option value="Passport">Passport</option>
                      <option value="DL">DL</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">ID Number</label>
                    <input 
                      type="text" 
                      placeholder="XX-XXX-XXXX" 
                      value={accountForm.ownerIdNumber} 
                      onChange={e => setAccountForm(p => ({ ...p, ownerIdNumber: e.target.value }))}
                      className="form-input"
                      required
                    />
                  </div>
                </div>

                <div style={styles.modalBtnRow}>
                  <button type="button" onClick={() => setActiveModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Initialize & File KYC</button>
                </div>
              </form>
            )}

            {/* 2. Loan Disbursement Form */}
            {activeModal === 'loan' && (
              <form onSubmit={handleCreateLoanSubmit}>
                <div className="form-group">
                  <label className="form-label">Loan Contract Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Q3 Equipment Expansion Loan" 
                    value={loanForm.name} 
                    onChange={e => setLoanForm(p => ({ ...p, name: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Loan Principal Amount ($)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 25000" 
                      value={loanForm.loanPrincipal} 
                      onChange={e => setLoanForm(p => ({ ...p, loanPrincipal: e.target.value }))}
                      className="form-input"
                      min="1000"
                      step="100"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Interest Rate (% APR)</label>
                    <input 
                      type="number" 
                      value={loanForm.interestRate} 
                      onChange={e => setLoanForm(p => ({ ...p, interestRate: e.target.value }))}
                      className="form-input"
                      min="1"
                      max="30"
                      step="0.1"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Term Length (Months)</label>
                    <select 
                      value={loanForm.termMonths} 
                      onChange={e => setLoanForm(p => ({ ...p, termMonths: e.target.value }))}
                      className="form-select"
                    >
                      <option value="12">12 Months (1 Year)</option>
                      <option value="24">24 Months (2 Years)</option>
                      <option value="36">36 Months (3 Years)</option>
                      <option value="48">48 Months (4 Years)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Credit Receipts Account</label>
                    <select 
                      value={loanForm.fundingAccountId} 
                      onChange={e => setLoanForm(p => ({ ...p, fundingAccountId: e.target.value }))}
                      className="form-select"
                      required
                    >
                      <option value="" disabled>Select receiving account...</option>
                      {accounts.filter(a => a.type !== 'loan').map(acc => (
                        <option key={acc._id} value={acc._id}>{acc.name} (${acc.balance?.toFixed(2)})</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Simulated payment info box */}
                {loanForm.loanPrincipal && (
                  <div style={styles.simulatedLoanBox}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Simulated Simple Repayment Schedule:
                    </p>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-success)', marginTop: '0.2rem' }}>
                      {formatCurrency((Number(loanForm.loanPrincipal) * (1 + (Number(loanForm.interestRate)/100) * (Number(loanForm.termMonths)/12))) / Number(loanForm.termMonths))} / Month
                    </h4>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      Includes Simple Interest over {loanForm.termMonths} months
                    </span>
                  </div>
                )}

                <div style={styles.modalBtnRow}>
                  <button type="button" onClick={() => setActiveModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Sign & Disburse</button>
                </div>
              </form>
            )}

            {/* 3. Pay Loan Form */}
            {activeModal === 'pay_loan' && (
              <form onSubmit={handlePayLoanSubmit}>
                <div className="form-group">
                  <label className="form-label">Paying Loan Account</label>
                  <select 
                    value={payLoanForm.loanAccountId} 
                    onChange={e => setPayLoanForm(p => ({ ...p, loanAccountId: e.target.value }))}
                    className="form-select"
                    required
                    disabled
                  >
                    {accounts.filter(a => a.type === 'loan').map(loan => (
                      <option key={loan._id} value={loan._id}>{loan.name} (Debt: {formatCurrency(Math.abs(loan.balance))})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Source Checking/Savings Account</label>
                  <select 
                    value={payLoanForm.fundingAccountId} 
                    onChange={e => setPayLoanForm(p => ({ ...p, fundingAccountId: e.target.value }))}
                    className="form-select"
                    required
                  >
                    <option value="" disabled>Select checking/savings source...</option>
                    {accounts.filter(a => a.type !== 'loan').map(acc => (
                      <option key={acc._id} value={acc._id}>{acc.name} (${acc.balance?.toFixed(2)})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Amount ($)</label>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    value={payLoanForm.paymentAmount} 
                    onChange={e => setPayLoanForm(p => ({ ...p, paymentAmount: e.target.value }))}
                    className="form-input"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>

                <div style={styles.modalBtnRow}>
                  <button type="button" onClick={() => setActiveModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Execute Payment</button>
                </div>
              </form>
            )}

            {/* 4. Deposit Form */}
            {activeModal === 'deposit' && (
              <form onSubmit={handleDepositSubmit}>
                <div className="form-group">
                  <label className="form-label">Target Account</label>
                  <select 
                    value={txForm.accountId} 
                    onChange={e => setTxForm(p => ({ ...p, accountId: e.target.value }))}
                    className="form-select"
                    required
                  >
                    <option value="" disabled>Select target account...</option>
                    {accounts.filter(a => a.type !== 'loan').map(acc => (
                      <option key={acc._id} value={acc._id}>{acc.name} (${acc.balance?.toFixed(2)})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Deposit Amount ($)</label>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    value={txForm.amount} 
                    onChange={e => setTxForm(p => ({ ...p, amount: e.target.value }))}
                    className="form-input"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Audit Description / Memo</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Capital injection from investors" 
                    value={txForm.description} 
                    onChange={e => setTxForm(p => ({ ...p, description: e.target.value }))}
                    className="form-input"
                  />
                </div>
                <div style={styles.modalBtnRow}>
                  <button type="button" onClick={() => setActiveModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Record Deposit</button>
                </div>
              </form>
            )}

            {/* 5. Withdraw Form */}
            {activeModal === 'withdraw' && (
              <form onSubmit={handleWithdrawSubmit}>
                <div className="form-group">
                  <label className="form-label">Source Account</label>
                  <select 
                    value={txForm.accountId} 
                    onChange={e => setTxForm(p => ({ ...p, accountId: e.target.value }))}
                    className="form-select"
                    required
                  >
                    <option value="" disabled>Select funding account...</option>
                    {accounts.filter(a => a.type !== 'loan').map(acc => (
                      <option key={acc._id} value={acc._id}>{acc.name} (${acc.balance?.toFixed(2)})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Withdrawal Amount ($)</label>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    value={txForm.amount} 
                    onChange={e => setTxForm(p => ({ ...p, amount: e.target.value }))}
                    className="form-input"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Audit Description / Memo</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Travel expenditure reimbursement" 
                    value={txForm.description} 
                    onChange={e => setTxForm(p => ({ ...p, description: e.target.value }))}
                    className="form-input"
                  />
                </div>
                <div style={styles.modalBtnRow}>
                  <button type="button" onClick={() => setActiveModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Record Withdrawal</button>
                </div>
              </form>
            )}

            {/* 6. Transfer Form */}
            {activeModal === 'transfer' && (
              <form onSubmit={handleTransferSubmit}>
                <div className="form-group">
                  <label className="form-label">Source Account (From)</label>
                  <select 
                    value={transferForm.sourceAccountId} 
                    onChange={e => setTransferForm(p => ({ ...p, sourceAccountId: e.target.value }))}
                    className="form-select"
                    required
                  >
                    <option value="" disabled>Select source account...</option>
                    {accounts.filter(a => a.type !== 'loan').map(acc => (
                      <option key={acc._id} value={acc._id}>{acc.name} (${acc.balance?.toFixed(2)})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Destination Account (To)</label>
                  <select 
                    value={transferForm.targetAccountId} 
                    onChange={e => setTransferForm(p => ({ ...p, targetAccountId: e.target.value }))}
                    className="form-select"
                    required
                  >
                    <option value="" disabled>Select destination account...</option>
                    {accounts.filter(a => a.type !== 'loan').map(acc => (
                      <option key={acc._id} value={acc._id}>{acc.name} (${acc.balance?.toFixed(2)})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Transfer Amount ($)</label>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    value={transferForm.amount} 
                    onChange={e => setTransferForm(p => ({ ...p, amount: e.target.value }))}
                    className="form-input"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Memo Description</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Savings sweep" 
                    value={transferForm.description} 
                    onChange={e => setTransferForm(p => ({ ...p, description: e.target.value }))}
                    className="form-input"
                  />
                </div>
                <div style={styles.modalBtnRow}>
                  <button type="button" onClick={() => setActiveModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Transfer Funds</button>
                </div>
              </form>
            )}

            {/* 7. Statement Generator Modal */}
            {activeModal === 'statement' && (
              <div id="print-area">
                <div style={styles.printHeaderClass}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>Monthly Statement Generator</h3>
                  <div style={styles.printActionRow}>
                    <button onClick={handlePrint} className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                      <Printer size={14} /> Print Statement
                    </button>
                    <button onClick={() => setActiveModal(null)} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                      Close
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }} className="no-print">
                  <div className="form-group">
                    <label className="form-label">Bank Account</label>
                    <select 
                      value={selectedAccountForStatement} 
                      onChange={e => setSelectedAccountForStatement(e.target.value)}
                      className="form-select"
                    >
                      {accounts.map(acc => (
                        <option key={acc._id} value={acc._id}>{acc.name} ({acc.accountNumber})</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Statement Month</label>
                    <select 
                      value={selectedMonthForStatement} 
                      onChange={e => setSelectedMonthForStatement(e.target.value)}
                      className="form-select"
                    >
                      {getAvailableMonths().map(m => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {activeStatement ? (
                  <div style={styles.statementSheet}>
                    <div style={styles.statementDocHeader}>
                      <div>
                        <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#fff' }}>VINARMA ENTERPRISE</h2>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Financial Ledger Statements</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: '700' }}>ACCOUNT STATEMENT</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Month: {activeStatement.monthLabel}</span>
                      </div>
                    </div>

                    <div style={styles.statementMetadataGrid}>
                      <div>
                        <span style={styles.stateMetaLabel}>Account Profile:</span>
                        <strong>{activeStatement.account.name}</strong>
                      </div>
                      <div>
                        <span style={styles.stateMetaLabel}>Account Number:</span>
                        <code>{activeStatement.account.accountNumber}</code>
                      </div>
                      <div>
                        <span style={styles.stateMetaLabel}>Owner Registered:</span>
                        <span>{activeStatement.account.ownerName || 'Vinarma Inc'}</span>
                      </div>
                      <div>
                        <span style={styles.stateMetaLabel}>KYC Standing:</span>
                        <span style={{ color: 'var(--text-success)', fontWeight: '600' }}>VERIFIED</span>
                      </div>
                    </div>

                    {/* Summary row */}
                    <div style={styles.statementSummaryRow}>
                      <div style={styles.stateSummaryBlock}>
                        <span>Starting Balance</span>
                        <h3>{formatCurrency(activeStatement.startingBalance)}</h3>
                      </div>
                      <div style={styles.stateSummaryBlock}>
                        <span>Total Inflows (+)</span>
                        <h3 style={{ color: 'var(--text-success)' }}>{formatCurrency(activeStatement.totalDeposited)}</h3>
                      </div>
                      <div style={styles.stateSummaryBlock}>
                        <span>Total Outflows (-)</span>
                        <h3 style={{ color: 'var(--text-danger)' }}>{formatCurrency(activeStatement.totalWithdrawn)}</h3>
                      </div>
                      <div style={styles.stateSummaryBlock}>
                        <span>Ending Balance</span>
                        <h3 style={{ borderRight: 'none' }}>{formatCurrency(activeStatement.endingBalance)}</h3>
                      </div>
                    </div>

                    {/* Statement transactions ledger */}
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Transaction Activity Audit Log</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8rem' }}>
                      <thead>
                        <tr>
                          <th style={{ borderBottom: '1px solid var(--border-color)', padding: '0.5rem' }}>Date & Time</th>
                          <th style={{ borderBottom: '1px solid var(--border-color)', padding: '0.5rem' }}>Type</th>
                          <th style={{ borderBottom: '1px solid var(--border-color)', padding: '0.5rem' }}>Audit Memo</th>
                          <th style={{ borderBottom: '1px solid var(--border-color)', padding: '0.5rem', textAlign: 'right' }}>Amount</th>
                          <th style={{ borderBottom: '1px solid var(--border-color)', padding: '0.5rem', textAlign: 'right' }}>Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeStatement.transactions.map(tx => {
                          const isCredit = ['deposit', 'transfer_in', 'sale'].includes(tx.type);
                          return (
                            <tr key={tx._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                              <td style={{ padding: '0.6rem 0.5rem' }}>{new Date(tx.date || tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                              <td style={{ padding: '0.6rem 0.5rem' }}><span className="badge badge-info" style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem' }}>{tx.type}</span></td>
                              <td style={{ padding: '0.6rem 0.5rem' }}>{tx.description}</td>
                              <td style={{ padding: '0.6rem 0.5rem', textAlign: 'right', fontWeight: '600', color: isCredit ? 'var(--text-success)' : 'var(--text-danger)' }}>
                                {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                              </td>
                              <td style={{ padding: '0.6rem 0.5rem', textAlign: 'right', color: 'var(--text-secondary)' }}>{formatCurrency(tx.runningBalance)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    <div style={styles.statementFooter}>
                      <p>This document constitutes an official transaction audit ledger statement. All data has been synchronized and signed using the compliance engine.</p>
                      <span>Issued: {new Date().toLocaleString()} • Vinarma banking core system</span>
                    </div>
                  </div>
                ) : (
                  <div style={styles.noData}>
                    <p>No transaction history found for selected filters.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '800',
    color: 'var(--text-primary)',
    letterSpacing: '-0.5px'
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)'
  },
  sectionTitle: {
    fontSize: '1.05rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '1rem',
    letterSpacing: '0.2px'
  },
  tabContainer: {
    display: 'flex',
    borderBottom: '1px solid var(--border-color)',
    gap: '1rem'
  },
  tabBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    color: 'var(--text-secondary)',
    padding: '0.75rem 1rem',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all var(--transition-fast)'
  },
  tabBtnActive: {
    color: 'var(--color-primary)',
    borderBottomColor: 'var(--color-primary)'
  },
  cardList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.25rem',
    marginBottom: '1.5rem'
  },
  creditCard: {
    height: '180px',
    borderRadius: 'var(--radius-lg)',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    position: 'relative',
    color: '#ffffff',
    boxShadow: 'var(--shadow-md)',
    overflow: 'hidden'
  },
  blockedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 7, 12, 0.9)',
    zIndex: 5,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardChip: {
    width: '38px',
    height: '28px',
    borderRadius: '4px',
    background: 'linear-gradient(135deg, #e2e8f0, #cbd5e1)',
    position: 'relative',
    boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)'
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    marginTop: '1rem'
  },
  cardName: {
    fontSize: '0.95rem',
    fontWeight: '600',
    letterSpacing: '0.5px',
    opacity: 0.95
  },
  cardNumber: {
    fontSize: '0.8rem',
    fontFamily: 'monospace',
    letterSpacing: '2px',
    opacity: 0.75
  },
  loanDetailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '0.5rem',
    marginTop: '0.25rem',
    backgroundColor: 'rgba(255,255,255,0.04)',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px'
  },
  loanDetailLabel: {
    fontSize: '0.6rem',
    color: 'var(--text-muted)',
    display: 'block'
  },
  loanDetailVal: {
    fontSize: '0.7rem',
    fontWeight: '600',
    color: '#fff'
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 'auto'
  },
  cardBalanceWrapper: {
    display: 'flex',
    flexDirection: 'column'
  },
  cardBalanceLabel: {
    fontSize: '0.65rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    opacity: 0.65
  },
  cardBalance: {
    fontSize: '1.25rem',
    fontWeight: '700',
    lineHeight: '1.2'
  },
  cardBadge: {
    fontSize: '0.65rem',
    fontWeight: '700',
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    border: '1px solid rgba(255,255,255,0.1)'
  },
  actionsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem'
  },
  actionBtn: {
    background: 'var(--glass-bg)',
    backdropFilter: 'var(--glass-backdrop)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-md)',
    padding: '1.1rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all var(--transition-normal)'
  },
  actionIcon: {
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  actionBtnTitle: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'var(--text-primary)'
  },
  actionBtnDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  ledgerCard: {
    width: '100%'
  },
  ledgerHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    marginBottom: '1.5rem'
  },
  ledgerTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'var(--text-primary)'
  },
  filtersWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap'
  },
  searchBox: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  searchIcon: {
    position: 'absolute',
    left: '0.75rem',
    pointerEvents: 'none'
  },
  searchInput: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    padding: '0.5rem 1rem 0.5rem 2.25rem',
    fontSize: '0.85rem',
    color: 'var(--text-primary)',
    outline: 'none',
    width: '180px',
    transition: 'all var(--transition-fast)'
  },
  selectFilter: {
    padding: '0.5rem 0.75rem',
    fontSize: '0.85rem',
    width: 'auto',
    borderRadius: 'var(--radius-md)',
    margin: 0
  },
  tableWrapper: {
    width: '100%',
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  th: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    padding: '0.75rem 1rem',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'rgba(255,255,255,0.01)'
  },
  tr: {
    borderBottom: '1px solid var(--border-color)',
    transition: 'background-color var(--transition-fast)'
  },
  td: {
    padding: '1rem',
    fontSize: '0.875rem',
    color: 'var(--text-primary)',
    verticalAlign: 'middle'
  },
  accountCol: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontWeight: '500'
  },
  noData: {
    textAlign: 'center',
    padding: '4rem 0',
    color: 'var(--text-muted)'
  },
  noDataBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2.5rem',
    border: '1px dashed var(--border-color)',
    borderRadius: 'var(--radius-lg)',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    textAlign: 'center',
    marginBottom: '1.5rem'
  },
  // Security styles
  securityGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem'
  },
  secCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '0.25rem'
  },
  secTitle: {
    fontSize: '1.05rem',
    fontWeight: '700',
    color: 'var(--text-primary)'
  },
  secSubtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginBottom: '1.25rem'
  },
  kycList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  },
  kycItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.85rem 1rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)'
  },
  kycInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem'
  },
  kycName: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#fff'
  },
  kycMeta: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  kycActions: {
    display: 'flex',
    alignItems: 'center'
  },
  kycActionBtnSuccess: {
    padding: '0.35rem 0.6rem',
    fontSize: '0.75rem',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    color: 'var(--text-success)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontWeight: '600'
  },
  kycActionBtnDanger: {
    padding: '0.35rem 0.6rem',
    fontSize: '0.75rem',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    color: 'var(--text-danger)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontWeight: '600'
  },
  blockReasonTag: {
    fontSize: '0.7rem',
    color: 'var(--text-danger)',
    backgroundColor: 'rgba(239,68,68,0.08)',
    padding: '0.1rem 0.35rem',
    borderRadius: '3px',
    marginTop: '0.2rem',
    width: 'fit-content'
  },
  // Modal styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 7, 12, 0.8)',
    backdropFilter: 'blur(5px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
    overflowY: 'auto'
  },
  modalContent: {
    width: '100%',
    maxWidth: '480px',
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border-color)',
    padding: '2rem',
    borderRadius: 'var(--radius-lg)'
  },
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '1.5rem'
  },
  modalBtnRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    marginTop: '2rem'
  },
  formAlertError: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-danger)',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.25rem'
  },
  formAlertSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-success)',
    fontSize: '0.85rem',
    textAlign: 'center',
    marginBottom: '1.25rem'
  },
  simulatedLoanBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    border: '1px dashed rgba(16, 185, 129, 0.2)',
    padding: '0.85rem',
    borderRadius: 'var(--radius-md)',
    marginTop: '1rem',
    textAlign: 'center'
  },
  // Statement Sheet Specifics
  printHeaderClass: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '1rem',
    marginBottom: '1rem'
  },
  printActionRow: {
    display: 'flex',
    gap: '0.5rem'
  },
  statementSheet: {
    backgroundColor: '#0a0f1d',
    border: '1px solid #1e293b',
    borderRadius: 'var(--radius-md)',
    padding: '1.5rem',
    color: '#cbd5e1'
  },
  statementDocHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '2px solid #334155',
    paddingBottom: '1rem',
    marginBottom: '1.25rem'
  },
  statementMetadataGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem 1.5rem',
    fontSize: '0.75rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: '0.85rem',
    borderRadius: '4px',
    marginBottom: '1.5rem'
  },
  stateMetaLabel: {
    color: 'var(--text-muted)',
    marginRight: '0.4rem'
  },
  statementSummaryRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    backgroundColor: 'rgba(255,255,255,0.01)',
    border: '1px solid var(--border-color)',
    borderRadius: '4px',
    padding: '1rem',
    marginBottom: '1.5rem'
  },
  stateSummaryBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
    borderRight: '1px solid var(--border-color)',
    padding: '0 0.5rem',
    textAlign: 'center',
    '& span': {
      fontSize: '0.65rem',
      color: 'var(--text-muted)',
      textTransform: 'uppercase'
    },
    '& h3': {
      fontSize: '1rem',
      fontWeight: '700',
      color: '#fff'
    }
  },
  statementFooter: {
    marginTop: '2rem',
    borderTop: '1px solid #334155',
    paddingTop: '1rem',
    textAlign: 'center',
    fontSize: '0.65rem',
    color: 'var(--text-muted)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  }
};
