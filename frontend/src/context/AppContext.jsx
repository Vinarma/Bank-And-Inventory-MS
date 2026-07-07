import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const API_BASE = 'http://localhost:5000/api';

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('electrobank_token') || null);
  
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Toast trigger helper
  const showToast = (type, message) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Setup request headers helper
  const getHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // Handle errors
  const handleError = (err, defaultMsg) => {
    const msg = err.message || defaultMsg;
    setError(msg);
    showToast('error', msg);
  };

  // Fetch all core system data
  const refreshAllData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);

      const headers = getHeaders();

      const [
        statsRes,
        chartsRes,
        customersRes,
        productsRes,
        transactionsRes,
        logsRes
      ] = await Promise.all([
        fetch(`${API_BASE}/dashboard/stats`, { headers }).then(r => r.json()),
        fetch(`${API_BASE}/dashboard/charts`, { headers }).then(r => r.json()),
        fetch(`${API_BASE}/customers`, { headers }).then(r => r.json()),
        fetch(`${API_BASE}/inventory`, { headers }).then(r => r.json()),
        fetch(`${API_BASE}/transactions`, { headers }).then(r => r.json()),
        fetch(`${API_BASE}/inventory/logs`, { headers }).then(r => r.json())
      ]);

      if (statsRes.error) throw new Error(statsRes.error);
      if (chartsRes.error) throw new Error(chartsRes.error);
      if (customersRes.error) throw new Error(customersRes.error);
      if (productsRes.error) throw new Error(productsRes.error);
      if (transactionsRes.error) throw new Error(transactionsRes.error);
      if (logsRes.error) throw new Error(logsRes.error);

      setStats(statsRes);
      setCharts(chartsRes);
      setCustomers(customersRes);
      setProducts(productsRes);
      setTransactions(transactionsRes);
      setLogs(logsRes);
    } catch (err) {
      console.error('Error syncing system data:', err);
      setError('Connection refused. Make sure backend service is running.');
      showToast('error', 'Failed to synchronize workspace logs');
    } finally {
      setLoading(false);
    }
  };

  // Check login session on mount
  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: getHeaders()
        });
        const data = await res.json();
        if (res.ok) {
          setUser(data);
          await refreshAllData();
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error('Session verify error:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  // AUTH OPERATIONS
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      
      localStorage.setItem('electrobank_token', data.token);
      setToken(data.token);
      setUser({ _id: data._id, name: data.name, email: data.email, role: data.role });
      showToast('success', `Welcome back, ${data.name}!`);
      return { success: true };
    } catch (err) {
      handleError(err, 'Authentication error');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('electrobank_token');
    setToken(null);
    setUser(null);
    setCustomers([]);
    setProducts([]);
    setTransactions([]);
    setLogs([]);
    setStats(null);
    setCharts(null);
    showToast('info', 'Logged out successfully');
  };

  // CUSTOMER OPERATIONS
  const createCustomer = async (customerData) => {
    try {
      const response = await fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(customerData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add customer');
      showToast('success', `Customer ${data.name} created`);
      await refreshAllData();
      return { success: true, data };
    } catch (err) {
      handleError(err, 'Customer creation failed');
      return { success: false, error: err.message };
    }
  };

  const updateCustomer = async (id, customerData) => {
    try {
      const response = await fetch(`${API_BASE}/customers/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(customerData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update customer');
      showToast('success', `Customer profile updated`);
      await refreshAllData();
      return { success: true, data };
    } catch (err) {
      handleError(err, 'Customer update failed');
      return { success: false, error: err.message };
    }
  };

  const deleteCustomer = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/customers/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete customer');
      showToast('success', 'Customer deleted');
      await refreshAllData();
      return { success: true };
    } catch (err) {
      handleError(err, 'Customer deletion failed');
      return { success: false, error: err.message };
    }
  };

  const getCustomerHistory = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/customers/${id}/history`, {
        headers: getHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch customer history');
      return { success: true, data };
    } catch (err) {
      handleError(err, 'History retrieval failed');
      return { success: false, error: err.message };
    }
  };

  // PRODUCT / INVENTORY OPERATIONS
  const addProduct = async (productData) => {
    try {
      const response = await fetch(`${API_BASE}/inventory`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(productData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add product');
      showToast('success', `${data.name} added to inventory`);
      await refreshAllData();
      return { success: true, data };
    } catch (err) {
      handleError(err, 'Product addition failed');
      return { success: false, error: err.message };
    }
  };

  const updateProduct = async (id, productData) => {
    try {
      const response = await fetch(`${API_BASE}/inventory/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(productData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update product');
      showToast('success', 'Product updated successfully');
      await refreshAllData();
      return { success: true, data };
    } catch (err) {
      handleError(err, 'Product update failed');
      return { success: false, error: err.message };
    }
  };

  const deleteProduct = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/inventory/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete product');
      showToast('success', 'Product removed from database');
      await refreshAllData();
      return { success: true };
    } catch (err) {
      handleError(err, 'Product deletion failed');
      return { success: false, error: err.message };
    }
  };

  // TRANSACTION OPERATIONS
  const createTransaction = async (txData) => {
    try {
      const response = await fetch(`${API_BASE}/transactions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(txData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to record transaction');
      showToast('success', 'Purchase transaction recorded successfully');
      await refreshAllData();
      return { success: true, data };
    } catch (err) {
      handleError(err, 'Transaction failed');
      return { success: false, error: err.message };
    }
  };

  const updatePayment = async (id, amountPaid) => {
    try {
      const response = await fetch(`${API_BASE}/transactions/${id}/payment`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ amountPaid })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to process payment');
      showToast('success', `Payment installment processed successfully`);
      await refreshAllData();
      return { success: true, data };
    } catch (err) {
      handleError(err, 'Payment update failed');
      return { success: false, error: err.message };
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      token,
      customers,
      products,
      transactions,
      logs,
      stats,
      charts,
      loading,
      error,
      toasts,
      login,
      logout,
      refreshAllData,
      createCustomer,
      updateCustomer,
      deleteCustomer,
      getCustomerHistory,
      addProduct,
      updateProduct,
      deleteProduct,
      createTransaction,
      updatePayment,
      showToast,
      removeToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
