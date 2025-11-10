'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Company = { id: string; name: string };
type Client = { id: string; name: string };
type Product = { id: string; name: string };
type RawMaterial = { id: string; name: string };

export default function CreatePORPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Data
  const [companies, setCompanies] = useState<Company[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);

  // Form state
  const [companyId, setCompanyId] = useState('');
  const [clientId, setClientId] = useState('');
  const [productId, setProductId] = useState('');
  const [rawMaterialId, setRawMaterialId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [uom, setUom] = useState('kg');
  const [notes, setNotes] = useState('');

  // Load companies on mount
  useEffect(() => {
    fetchCompanies();
  }, []);

  // Load clients when company changes
  useEffect(() => {
    if (companyId) {
      fetchClients(companyId);
      fetchProducts(companyId);
    } else {
      setClients([]);
      setProducts([]);
      setRawMaterials([]);
    }
    setClientId('');
    setProductId('');
    setRawMaterialId('');
  }, [companyId]);

  // Load raw materials when product changes
  useEffect(() => {
    if (productId) {
      fetchRawMaterials(productId);
    } else {
      setRawMaterials([]);
    }
    setRawMaterialId('');
  }, [productId]);

  async function fetchCompanies() {
    const res = await fetch('/api/companies');
    if (res.ok) {
      const data = await res.json();
      setCompanies(data.data);
    }
  }

  async function fetchClients(compId: string) {
    const res = await fetch(`/api/companies/${compId}/clients`);
    if (res.ok) {
      const data = await res.json();
      setClients(data.data);
    }
  }

  async function fetchProducts(compId: string) {
    const res = await fetch(`/api/companies/${compId}/products`);
    if (res.ok) {
      const data = await res.json();
      setProducts(data.data);
    }
  }

  async function fetchRawMaterials(prodId: string) {
    const res = await fetch(`/api/products/${prodId}/raw-materials`);
    if (res.ok) {
      const data = await res.json();
      setRawMaterials(data.data);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const res = await fetch('/api/por', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId,
          clientId,
          productId,
          rawMaterialId,
          quantity: parseFloat(quantity),
          uom,
          notes: notes || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSuccess(true);
        setTimeout(() => {
          router.push(`/por/${data.data.id}`);
        }, 1500);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to create POR');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-2xl font-bold text-blue-600 hover:text-blue-700">
              POR System
            </Link>
            <span className="text-gray-300">|</span>
            <h1 className="text-xl font-semibold text-gray-900">Create Purchase Order</h1>
          </div>
          <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
              POR created successfully! Redirecting...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Company Selection */}
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                Company *
              </label>
              <select
                id="company"
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Client Selection */}
            <div>
              <label htmlFor="client" className="block text-sm font-medium text-gray-700 mb-1">
                Client *
              </label>
              <select
                id="client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                required
                disabled={!companyId || clients.length === 0}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">
                  {!companyId ? 'Select company first' : clients.length === 0 ? 'Loading...' : 'Select a client'}
                </option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Product Selection */}
            <div>
              <label htmlFor="product" className="block text-sm font-medium text-gray-700 mb-1">
                Product *
              </label>
              <select
                id="product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                required
                disabled={!companyId || products.length === 0}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">
                  {!companyId ? 'Select company first' : products.length === 0 ? 'Loading...' : 'Select a product'}
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Raw Material Selection */}
            <div>
              <label htmlFor="rawMaterial" className="block text-sm font-medium text-gray-700 mb-1">
                Raw Material *
              </label>
              <select
                id="rawMaterial"
                value={rawMaterialId}
                onChange={(e) => setRawMaterialId(e.target.value)}
                required
                disabled={!productId || rawMaterials.length === 0}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">
                  {!productId ? 'Select product first' : rawMaterials.length === 0 ? 'Loading...' : 'Select raw material'}
                </option>
                {rawMaterials.map((rm) => (
                  <option key={rm.id} value={rm.id}>
                    {rm.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Quantity */}
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity *
                </label>
                <input
                  id="quantity"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="100"
                />
              </div>

              {/* UOM */}
              <div>
                <label htmlFor="uom" className="block text-sm font-medium text-gray-700 mb-1">
                  Unit of Measure *
                </label>
                <select
                  id="uom"
                  value={uom}
                  onChange={(e) => setUom(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="kg">kg</option>
                  <option value="lbs">lbs</option>
                  <option value="tons">tons</option>
                  <option value="mt">mt</option>
                  <option value="pieces">pieces</option>
                  <option value="units">units</option>
                  <option value="boxes">boxes</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                id="notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Additional notes or requirements..."
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-4 border-t">
              <Link
                href="/por"
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading || success}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : success ? 'Created!' : 'Create POR'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
