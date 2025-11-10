'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type PORStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Fulfilled';

type POR = {
  id: string;
  status: PORStatus;
  quantity: number;
  uom: string;
  createdAt: string;
  company: { name: string; code: string };
  client: { name: string; code: string };
  product: { name: string; sku: string };
  rawMaterial: { name: string; code: string };
};

export default function PendingApprovalsPage() {
  const [pors, setPors] = useState<POR[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchPORs();
  }, [page]);

  async function fetchPORs() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: 'Submitted',
        page: page.toString(),
        limit: '10',
      });

      const res = await fetch(`/api/por?${params}`);
      if (res.ok) {
        const data = await res.json();
        setPors(data.data);
        setTotalPages(data.pagination.totalPages);
      } else {
        setError('Failed to load PORs');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xl sm:text-2xl font-bold text-blue-600 hover:text-blue-700">
              POR System
            </Link>
            <span className="text-gray-300 hidden sm:inline">|</span>
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900">Pending Approvals</h1>
          </div>
          <Link href="/dashboard" className="text-sm sm:text-base text-gray-600 hover:text-gray-900">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-yellow-50">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-lg font-semibold text-gray-900">
                Purchase Order Requests Awaiting Your Approval
              </h2>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {pors.length === 0 ? 'No pending approvals' : `${pors.length} POR(s) waiting for review`}
            </p>
          </div>

          {pors.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No pending approvals</h3>
              <p className="mt-1 text-sm text-gray-500">All submitted PORs have been reviewed.</p>
            </div>
          ) : (
            <>
              {/* Mobile View */}
              <div className="block md:hidden">
                {pors.map((por) => (
                  <div key={por.id} className="border-b border-gray-200 p-4 hover:bg-yellow-50">
                    <div className="mb-3">
                      <div className="font-medium text-gray-900">{por.company.name}</div>
                      <div className="text-sm text-gray-500">{por.client.name}</div>
                    </div>
                    <div className="text-sm text-gray-700 mb-3">
                      <div className="font-medium">{por.product.name}</div>
                      <div className="text-gray-500">{por.rawMaterial.name}</div>
                    </div>
                    <div className="flex justify-between items-center text-sm mb-3">
                      <span className="text-gray-600">
                        {por.quantity} {por.uom}
                      </span>
                      <span className="text-gray-500">
                        {new Date(por.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <Link
                      href={`/por/${por.id}`}
                      className="block w-full text-center bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 font-semibold"
                    >
                      Review & Approve →
                    </Link>
                  </div>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Company / Client
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product / Raw Material
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Submitted Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pors.map((por) => (
                      <tr key={por.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{por.company.name}</div>
                          <div className="text-sm text-gray-500">{por.client.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{por.product.name}</div>
                          <div className="text-sm text-gray-500">{por.rawMaterial.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {por.quantity} {por.uom}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(por.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Link
                            href={`/por/${por.id}`}
                            className="text-blue-600 hover:text-blue-900 font-semibold"
                          >
                            Review & Approve →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-700">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
