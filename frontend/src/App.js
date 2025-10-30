import React, { useEffect, useState } from 'react';
import AdminView from './views/AdminView';
import OperatorView from './views/OperatorView';

/**
 * Main App Component
 * Routes between Admin and Operator views based on URL params
 */
function App() {
  const [view, setView] = useState('admin');
  const [machineId, setMachineId] = useState(null);

  useEffect(() => {
    // Parse URL parameters
    const params = new URLSearchParams(window.location.search);
    const machine = params.get('machine');

    if (machine) {
      setView('operator');
      setMachineId(machine.toUpperCase());
    } else {
      setView('admin');
    }
  }, []);

  // Render appropriate view
  if (view === 'operator' && machineId) {
    return <OperatorView machineId={machineId} />;
  }

  return <AdminView />;
}

export default App;
