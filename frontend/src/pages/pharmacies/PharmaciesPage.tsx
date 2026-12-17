import { useEffect, useState } from 'react';
import { pharmaciesApi } from '../../api/pharmacies';
import type { MedicationDispensation, Pharmacy, PharmacyInventory } from '../../types/hospital';
import { Badge } from '../../components/Badge';

export function PharmaciesPage() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [selectedPharmacy, setSelectedPharmacy] = useState<number | undefined>();
  const [tab, setTab] = useState<'inventory' | 'dispensations'>('inventory');
  const [inventory, setInventory] = useState<PharmacyInventory[]>([]);
  const [dispensations, setDispensations] = useState<MedicationDispensation[]>([]);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [error, setError] = useState('');

  const loadPharmacies = async () => {
    try {
      const res = await pharmaciesApi.list();
      setPharmacies(res.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pharmacies.');
    }
  };

  const loadTabData = async () => {
    try {
      if (tab === 'inventory') {
        const res = await pharmaciesApi.listInventory({
          pharmacy: selectedPharmacy,
          low_stock: lowStockOnly || undefined,
        });
        setInventory(res.results);
      } else {
        const res = await pharmaciesApi.listDispensations({ pharmacy: selectedPharmacy });
        setDispensations(res.results);
      }
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pharmacy data.');
    }
  };

  useEffect(() => {
    loadPharmacies();
  }, []);

  useEffect(() => {
    loadTabData();
  }, [tab, selectedPharmacy, lowStockOnly]);

  const handleDispense = async (id: number) => {
    try {
      await pharmaciesApi.dispense(id);
      loadTabData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to dispense medication.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Hospital Pharmacy & Dispensary</h2>
          <p className="page-subtitle">Batch drug inventory, low-stock alerts, and atomic medication dispensing</p>
        </div>
        <select
          value={selectedPharmacy ?? ''}
          onChange={(e) => setSelectedPharmacy(e.target.value ? Number(e.target.value) : undefined)}
        >
          <option value="">All Hospital Pharmacies</option>
          {pharmacies.map((p) => (
            <option key={p.id} value={p.id}>{p.pharmacy_name} ({p.unit_code})</option>
          ))}
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="tabs">
        <button className={`tab-btn${tab === 'inventory' ? ' active' : ''}`} onClick={() => setTab('inventory')}>
          Drug Inventory
        </button>
        <button className={`tab-btn${tab === 'dispensations' ? ' active' : ''}`} onClick={() => setTab('dispensations')}>
          Prescriptions & Dispensing
        </button>
      </div>

      {tab === 'inventory' ? (
        <div className="card">
          <div className="toolbar">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
              Low stock only
            </label>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Drug Code</th>
                  <th>Drug Name</th>
                  <th>Batch</th>
                  <th>Form</th>
                  <th>Qty On Hand</th>
                  <th>Expiry</th>
                  <th>Alerts</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.drug_code}</strong></td>
                    <td>{item.drug_name}</td>
                    <td>{item.batch_number}</td>
                    <td>{item.dosage_form}</td>
                    <td>{item.quantity_on_hand} (reorder {item.reorder_level})</td>
                    <td>{item.expiry_date}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      {item.is_low_stock && <Badge value="PENDING" />}
                      {item.is_expired ? <Badge value="EXPIRED" /> : <Badge value="OK" />}
                    </td>
                  </tr>
                ))}
                {inventory.length === 0 && <tr><td colSpan={7}>No inventory items found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Patient MRN</th>
                  <th>Prescriber</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {dispensations.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.dispensation_number}</strong></td>
                    <td>{d.patient_mrn}</td>
                    <td>{d.prescriber_name ?? 'N/A'}</td>
                    <td>{d.items.length} item(s)</td>
                    <td><Badge value={d.status} /></td>
                    <td>
                      {d.status === 'PRESCRIBED' && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleDispense(d.id)}>
                          Dispense
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {dispensations.length === 0 && <tr><td colSpan={6}>No dispensation orders found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

