import { useState, useEffect } from 'react';

export const useGlobalCompanyContext = () => {
  const [globalCompany, setGlobalCompanyState] = useState<string>(localStorage.getItem('gioppo_global_company') || 'italia');

  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem('gioppo_global_company');
      if (stored && stored !== globalCompany) {
        setGlobalCompanyState(stored);
      }
    };
    
    window.addEventListener('company_change', handleStorageChange);
    return () => window.removeEventListener('company_change', handleStorageChange);
  }, [globalCompany]);

  const setGlobalCompany = (newCompany: string) => {
    localStorage.setItem('gioppo_global_company', newCompany);
    setGlobalCompanyState(newCompany);
    window.dispatchEvent(new Event('company_change'));
  };

  return { globalCompany, setGlobalCompany };
};
