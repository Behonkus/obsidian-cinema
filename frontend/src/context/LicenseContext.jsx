import { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const LicenseContext = createContext(null);

// Check if running in Electron
const isElectron = () => {
  return typeof window !== 'undefined' && window.electronAPI?.isElectron?.();
};

export function LicenseProvider({ children }) {
  const [license, setLicense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDesktopApp, setIsDesktopApp] = useState(false);
  const [machineId, setMachineId] = useState(null);
  const [licenseStatus, setLicenseStatus] = useState('checking'); // checking, valid, free, invalid, not_activated
  const [isFreeTier, setIsFreeTier] = useState(false);
  const [mismatch, setMismatch] = useState(null);

  useEffect(() => {
    const init = async () => {
      const electron = isElectron();
      setIsDesktopApp(electron);
      
      if (electron) {
        // Get machine ID for this device
        const id = await window.electronAPI.getMachineId();
        setMachineId(id);
        
        // Check locally stored license
        const storedLicense = await window.electronAPI.getLicense();
        if (storedLicense) {
          // If it has a license_key, it's a Pro license — regardless of subscription_tier field
          if (storedLicense.license_key) {
            const { verified, ...fileData } = storedLicense;
            setLicense(fileData);
            const setPro = (isPro, status) => {
              setLicenseStatus(status);
              localStorage.setItem('obsidian_cinema_is_pro', isPro ? 'true' : 'false');
              window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro, status } }));
            };
            // Offline Pro only with the server-signed proof for this computer
            if (verified) setPro(true, 'valid');
            else setPro(false, 'unverified');
            setLoading(false);

            const check = () => axios.post(`${API}/license/validate`, {
              license_key: fileData.license_key,
              machine_id: id
            }, { timeout: 15000 }).then(async (resp) => {
              if (resp.data.valid) {
                localStorage.setItem('obsidian_cinema_last_validation', Date.now().toString());
                if (resp.data.token && resp.data.sig) {
                  await window.electronAPI.setLicense({ ...fileData, token: resp.data.token, sig: resp.data.sig });
                }
                setPro(true, 'valid');
              } else {
                const error = resp.data.error;
                if (error === 'deactivated' || error === 'invalid_key') {
                  setPro(false, 'invalid');
                  localStorage.removeItem('obsidian_cinema_last_validation');
                  if (isElectron()) await window.electronAPI.clearLicense();
                  setLicense(null);
                } else if (error === 'machine_mismatch') {
                  applyMismatch(resp.data);
                } else {
                  localStorage.setItem('obsidian_cinema_last_validation', Date.now().toString());
                  setPro(true, 'valid');
                }
              }
            }).catch((err) => {
              console.error('License background validation error:', err);
              // Signed licences stay Pro offline; unsigned ones retry once back online
              if (!verified) window.addEventListener('online', check, { once: true });
            });
            check();
            
            // Usage ping (fire-and-forget)
            try {
              var movieCount = 0;
              try {
                var raw = localStorage.getItem('obsidian_cinema_local_movies');
                if (raw) movieCount = JSON.parse(raw).length;
              } catch (e2) {}
              var appVersion = 'unknown';
              if (window.electronAPI?.getAppVersion) {
                try { appVersion = await window.electronAPI.getAppVersion(); } catch (e4) {}
              }
              axios.post(`${API}/usage/ping`, {
                machine_id: id,
                version: appVersion,
                movie_count: movieCount,
                license_key: storedLicense.license_key,
                is_pro: true,
              }, { timeout: 5000 }).catch(function() {});
            } catch (e5) {}
            
            return; // Already set loading to false above
          } else if (storedLicense.subscription_tier === 'free') {
            setIsFreeTier(true);
            setLicenseStatus('free');
            localStorage.setItem('obsidian_cinema_is_pro', 'false');
            window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: false, status: 'free' } }));
          } else {
            setLicenseStatus('not_activated');
            localStorage.setItem('obsidian_cinema_is_pro', 'false');
            window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: false, status: 'not_activated' } }));
          }
        } else {
          setLicenseStatus('not_activated');
          localStorage.setItem('obsidian_cinema_is_pro', 'false');
          window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: false, status: 'not_activated' } }));
        }
        
        // Free tier usage ping (fire-and-forget)
        try {
          var freeMovieCount = 0;
          try {
            var freeRaw = localStorage.getItem('obsidian_cinema_local_movies');
            if (freeRaw) freeMovieCount = JSON.parse(freeRaw).length;
          } catch (ef) {}
          var freeVersion = 'unknown';
          if (window.electronAPI?.getAppVersion) {
            try { freeVersion = await window.electronAPI.getAppVersion(); } catch (ef2) {}
          }
          axios.post(`${API}/usage/ping`, {
            machine_id: id,
            version: freeVersion,
            movie_count: freeMovieCount,
            is_pro: false,
          }, { timeout: 5000 }).catch(function() {});
        } catch (ef3) {}
      }
      setLoading(false);
    };
    
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const LAST_VALIDATION_KEY = 'obsidian_cinema_last_validation';

  const validateLicenseWithServer = useCallback(async (licenseKey, deviceId) => {
    try {
      const response = await axios.post(`${API}/license/validate`, {
        license_key: licenseKey,
        machine_id: deviceId
      });
      
      if (response.data.valid) {
        if (isElectron() && response.data.token && response.data.sig) {
          const cur = await window.electronAPI.getLicense();
          if (cur) await window.electronAPI.setLicense({ ...cur, token: response.data.token, sig: response.data.sig });
        }
        setLicenseStatus('valid');
        localStorage.setItem('obsidian_cinema_is_pro', 'true');
        // Record successful validation timestamp
        localStorage.setItem(LAST_VALIDATION_KEY, Date.now().toString());
        window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: true, status: 'valid' } }));
        return true;
      } else {
        // Server explicitly rejected this key
        const error = response.data.error;
        if (error === 'deactivated' || error === 'invalid_key') {
          // Key was revoked or doesn't exist — clear local Pro status
          console.warn('License rejected by server:', error, response.data.message);
          setLicenseStatus('invalid');
          localStorage.setItem('obsidian_cinema_is_pro', 'false');
          localStorage.removeItem(LAST_VALIDATION_KEY);
          window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: false, status: 'invalid' } }));
          // Clear the stored license since key is genuinely invalid
          if (isElectron()) {
            await window.electronAPI.clearLicense();
          }
          setLicense(null);
          return false;
        } else if (error === 'machine_mismatch') {
          return applyMismatch(response.data);
        } else {
          // other non-critical issue — trust local key, user paid
          console.warn('License validation issue (non-critical):', error, response.data.message);
          setLicenseStatus('valid');
          localStorage.setItem('obsidian_cinema_is_pro', 'true');
          localStorage.setItem(LAST_VALIDATION_KEY, Date.now().toString());
          window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: true, status: 'valid' } }));
          return true;
        }
      }
    } catch (err) {
      console.error('License validation error:', err);
      // Server unreachable: keep whatever status the signed local licence already gave
      return false;
    }
  }, []);

  const activateLicense = useCallback(async (licenseKey) => {
    if (!isElectron()) {
      return { success: false, message: 'License activation is only available in the desktop app.' };
    }
    
    try {
      const response = await axios.post(`${API}/license/activate`, {
        license_key: licenseKey.trim().toUpperCase(),
        machine_id: machineId
      });
      
      if (response.data.success) {
        const licenseData = {
          license_key: licenseKey.trim().toUpperCase(),
          email: response.data.email,
          user_name: response.data.user_name,
          subscription_tier: 'pro',
          activated_at: new Date().toISOString(),
          token: response.data.token,
          sig: response.data.sig,
        };
        
        // Store locally
        await window.electronAPI.setLicense(licenseData);
        setLicense(licenseData);
        setLicenseStatus('valid');
        setIsFreeTier(false);
        localStorage.setItem('obsidian_cinema_is_pro', 'true');
        window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: true, status: 'valid' } }));
        
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message, error: response.data.error };
      }
    } catch (err) {
      console.error('License activation error:', err);
      return { 
        success: false, 
        message: err.response?.data?.detail || 'Failed to activate license. Please try again.' 
      };
    }
  }, [machineId]);

  const deactivateLicense = useCallback(async () => {
    if (!isElectron()) {
      return { success: false, message: 'License management is only available in the desktop app.' };
    }
    
    try {
      // Clear local license
      await window.electronAPI.clearLicense();
      setLicense(null);
      setLicenseStatus('not_activated');
      setIsFreeTier(false);
      localStorage.setItem('obsidian_cinema_is_pro', 'false');
      window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: false, status: 'not_activated' } }));
      
      return { success: true, message: 'License deactivated from this device.' };
    } catch (err) {
      console.error('License deactivation error:', err);
      return { success: false, message: 'Failed to deactivate license.' };
    }
  }, []);

  // Set free tier mode (no license needed, limited features)
  const setFreeTier = useCallback(async () => {
    if (!isElectron()) return;
    
    // Store free tier marker locally
    const freeTierData = {
      subscription_tier: 'free',
      activated_at: new Date().toISOString()
    };
    
    await window.electronAPI.setLicense(freeTierData);
    setIsFreeTier(true);
    setLicenseStatus('free');
    localStorage.setItem('obsidian_cinema_is_pro', 'false');
    window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: false, status: 'free' } }));
  }, []);

  // Licence bound to another computer: 7 days of Pro here (server-counted), then Free until moved
  function applyMismatch(data) {
    const inGrace = !!data.in_grace;
    setMismatch({ graceUntil: data.grace_until, nextMove: data.next_move, inGrace });
    setLicenseStatus(inGrace ? 'grace' : 'moved');
    localStorage.setItem('obsidian_cinema_is_pro', inGrace ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', { detail: { isPro: inGrace, status: inGrace ? 'grace' : 'moved' } }));
    return inGrace;
  }

  const moveLicenseHere = useCallback(async () => {
    try {
      const res = await axios.post(`${API}/license/move-here`, { license_key: license?.license_key, machine_id: machineId });
      const cur = await window.electronAPI.getLicense();
      await window.electronAPI.setLicense({ ...(cur || license), token: res.data.token, sig: res.data.sig });
      setMismatch(null);
      setLicenseStatus('valid');
      localStorage.setItem('obsidian_cinema_is_pro', 'true');
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.detail || 'Could not reach the server. Check your internet connection.' };
    }
  }, [license, machineId]);

  // Sync license status to localStorage so StatusBar can read it directly
  useEffect(() => {
    if (licenseStatus && licenseStatus !== 'checking') {
      localStorage.setItem('obsidian_cinema_license_status', licenseStatus);
      // Dispatch custom event for immediate cross-component notification
      window.dispatchEvent(new CustomEvent('obsidian-pro-status-change', {
        detail: { isPro: licenseStatus === 'valid' || licenseStatus === 'grace', status: licenseStatus }
      }));
      window.dispatchEvent(new Event('storage'));
    }
  }, [licenseStatus]);

  const value = {
    license,
    loading,
    isDesktopApp,
    machineId,
    licenseStatus,
    isFreeTier,
    isPro: licenseStatus === 'valid' || licenseStatus === 'grace',
    mismatch,
    moveLicenseHere,
    activateLicense,
    deactivateLicense,
    validateLicenseWithServer,
    setFreeTier
  };

  return (
    <LicenseContext.Provider value={value}>
      {children}
    </LicenseContext.Provider>
  );
}

export function useLicense() {
  const context = useContext(LicenseContext);
  if (!context) {
    throw new Error("useLicense must be used within a LicenseProvider");
  }
  return context;
}
