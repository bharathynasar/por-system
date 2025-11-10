'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type PORStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Fulfilled';

type POR = {
  id: string;
  status: PORStatus;
  quantity: number;
  uom: string;
  notes?: string;
  createdAt: string;
  createdBy: string;
  company: { id: string; name: string; code: string };
  client: { id: string; name: string; code: string };
  product: { id: string; name: string; sku: string };
  rawMaterial: { id: string; name: string; code: string };
  comments: Array<{
    id: string;
    text: string;
    createdAt: string;
    user: { name: string; role: string };
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    timestamp: string;
    actor: { name: string; role: string };
  }>;
};

type User = {
  username: string;
  name: string;
  role: 'Admin' | 'Approver' | 'Employee';
  userId: string;
};

const statusColors: Record<PORStatus, string> = {
  Draft: 'bg-gray-100 text-gray-800',
  Submitted: 'bg-yellow-100 text-yellow-800',
  Approved: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
  Fulfilled: 'bg-blue-100 text-blue-800',
};

export default function PORDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [por, setPor] = useState<POR | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchPOR();
  }, [params.id]);

  async function fetchUser() {
    const res = await fetch('/api/me');
    if (res.ok) {
      const data = await res.json();
      setUser(data);
    }
  }

  async function fetchPOR() {
    setLoading(true);
    try {
      const res = await fetch(`/api/por/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setPor(data.data);
      } else {
        setError('Failed to load POR');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(action: string, body?: any) {
    setActionLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/por/${params.id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (res.ok) {
        await fetchPOR();
        setShowRejectModal(false);
        setRejectReason('');
      } else {
        const data = await res.json();
        setError(data.error || `Failed to ${action}`);
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await fetch(`/api/por/${params.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commentText }),
      });

      if (res.ok) {
        setCommentText('');
        await fetchPOR();
      }
    } catch (err) {
      setError('Failed to add comment');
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

  if (!por) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'POR not found'}</p>
          <Link href="/por" className="text-blue-600 hover:underline">
            Back to List
          </Link>
        </div>
      </div>
    );
  }

  const canSubmit = por.status === 'Draft' && (user?.userId === por.createdBy || user?.role === 'Admin');
  const canApprove = por.status === 'Submitted' && (user?.role === 'Admin' || user?.role === 'Approver');
  const canFulfill = por.status === 'Approved' && user?.role === 'Admin';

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
            <h1 className="text-xl font-semibold text-gray-900">POR Details</h1>
          </div>
          <Link href="/por" className="text-gray-600 hover:text-gray-900">
            ← Back to List
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* POR Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Purchase Order Request</h2>
                  <p className="text-sm text-gray-500 mt-1">ID: {por.id.slice(0, 8)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[por.status]}`}>
                  {por.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Company</h3>
                  <p className="text-lg font-semibold text-gray-900">{por.company.name}</p>
                  <p className="text-sm text-gray-500">{por.company.code}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Client</h3>
                  <p className="text-lg font-semibold text-gray-900">{por.client.name}</p>
                  <p className="text-sm text-gray-500">{por.client.code}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Product</h3>
                  <p className="text-lg font-semibold text-gray-900">{por.product.name}</p>
                  <p className="text-sm text-gray-500">SKU: {por.product.sku}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Raw Material</h3>
                  <p className="text-lg font-semibold text-gray-900">{por.rawMaterial.name}</p>
                  <p className="text-sm text-gray-500">{por.rawMaterial.code}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Quantity</h3>
                  <p className="text-lg font-semibold text-gray-900">
                    {por.quantity} {por.uom}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Created</h3>
                  <p className="text-lg font-semibold text-gray-900">
                    {new Date(por.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {por.notes && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Notes</h3>
                  <p className="text-gray-900">{por.notes}</p>
                </div>
              )}
            </div>

            {/* Workflow Actions */}
            {(canSubmit || canApprove || canFulfill) && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                <div className="flex flex-wrap gap-3">
                  {canSubmit && (
                    <button
                      onClick={() => handleAction('submit')}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      Submit for Approval
                    </button>
                  )}

                  {canApprove && (
                    <>
                      <button
                        onClick={() => handleAction('approve')}
                        disabled={actionLoading}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setShowRejectModal(true)}
                        disabled={actionLoading}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {canFulfill && (
                    <button
                      onClick={() => handleAction('fulfill')}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
                    >
                      Mark as Fulfilled
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Comments */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments</h3>

              <form onSubmit={handleAddComment} className="mb-6">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  Add Comment
                </button>
              </form>

              <div className="space-y-4">
                {por.comments.map((comment) => (
                  <div key={comment.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-gray-900">{comment.user.name}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{comment.text}</p>
                  </div>
                ))}
                {por.comments.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No comments yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Audit Trail */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Audit Trail</h3>
              <div className="space-y-4">
                {por.auditLogs.map((log, index) => (
                  <div key={log.id} className="relative">
                    {index !== por.auditLogs.length - 1 && (
                      <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-gray-200" />
                    )}
                    <div className="flex gap-3">
                      <div className="relative z-10 flex-shrink-0 w-4 h-4 mt-1 bg-blue-600 rounded-full" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900">{log.action}</p>
                        <p className="text-xs text-gray-500">{log.actor.name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject POR</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Please provide a reason for rejection..."
              rows={4}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction('reject', { reason: rejectReason })}
                disabled={actionLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                Reject POR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
