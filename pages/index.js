import { useState, useEffect } from 'react';
import Head from 'next/head';
import Header from '@components/Header';
import Footer from '@components/Footer';

export default function Home() {
  const [buckets, setBuckets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [namespace, setNamespace] = useState('');
  
  // Form state
  const [bucketName, setBucketName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [publicAccess, setPublicAccess] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Load buckets on mount
  useEffect(() => {
    loadBuckets();
  }, []);

  // Auto-clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const loadBuckets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/buckets');
      const data = await response.json();
      
      if (data.success) {
        setBuckets(data.buckets);
        setNamespace(data.namespace);
      } else {
        setError(data.error || 'Failed to load buckets');
      }
    } catch (err) {
      setError('Error connecting to API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const createBucket = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/buckets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bucketName,
          subdomain,
          publicAccess
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(`Bucket "${data.bucket.name}" created successfully!`);
        setBucketName('');
        setSubdomain('');
        setPublicAccess(false);
        setShowCreateForm(false);
        loadBuckets();
      } else {
        setError(data.error || 'Failed to create bucket');
      }
    } catch (err) {
      setError('Error creating bucket: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteBucket = async (bucketName) => {
    if (!confirm(`Are you sure you want to delete bucket "${bucketName}"?`)) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/buckets', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bucketName }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(`Bucket "${bucketName}" deleted successfully!`);
        loadBuckets();
      } else {
        setError(data.error || 'Failed to delete bucket');
      }
    } catch (err) {
      setError('Error deleting bucket: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <Head>
        <title>Oracle Cloud Bucket Manager</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main>
        <Header title="Oracle Cloud Bucket Manager" />
        
        {/* Alert Messages */}
        {error && (
          <div className="alert alert-error">
            <strong>Error:</strong> {error}
          </div>
        )}
        
        {success && (
          <div className="alert alert-success">
            <strong>Success:</strong> {success}
          </div>
        )}

        {/* Namespace Info */}
        {namespace && (
          <div className="info-box">
            <strong>Namespace:</strong> {namespace}
          </div>
        )}

        {/* Action Buttons */}
        <div className="action-bar">
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateForm(!showCreateForm)}
            disabled={loading}
          >
            {showCreateForm ? '✕ Cancel' : '+ Create New Bucket'}
          </button>
          <button 
            className="btn btn-secondary"
            onClick={loadBuckets}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {/* Create Bucket Form */}
        {showCreateForm && (
          <div className="form-container">
            <h2>Create New Bucket</h2>
            <form onSubmit={createBucket}>
              <div className="form-group">
                <label htmlFor="subdomain">Subdomain (Optional)</label>
                <input
                  type="text"
                  id="subdomain"
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  placeholder="e.g., dev, staging, prod"
                  pattern="[a-z0-9-]*"
                  title="Only lowercase letters, numbers, and hyphens"
                />
                <small>Will be prefixed to bucket name (e.g., dev-mybucket)</small>
              </div>

              <div className="form-group">
                <label htmlFor="bucketName">Bucket Name *</label>
                <input
                  type="text"
                  id="bucketName"
                  value={bucketName}
                  onChange={(e) => setBucketName(e.target.value)}
                  placeholder="e.g., mybucket"
                  required
                  pattern="[a-zA-Z0-9-]*"
                  title="Only letters, numbers, and hyphens"
                />
                <small>Required. Only letters, numbers, and hyphens allowed.</small>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={publicAccess}
                    onChange={(e) => setPublicAccess(e.target.checked)}
                  />
                  <span>Enable Public Access (ObjectRead)</span>
                </label>
                <small>Allow public read access to objects in this bucket</small>
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading || !bucketName}
                >
                  {loading ? 'Creating...' : 'Create Bucket'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Buckets List */}
        <div className="buckets-container">
          <h2>Your Buckets ({buckets.length})</h2>
          
          {loading && <div className="loading">Loading...</div>}
          
          {!loading && buckets.length === 0 && (
            <div className="empty-state">
              <p>No buckets found. Create your first bucket to get started!</p>
            </div>
          )}

          {!loading && buckets.length > 0 && (
            <div className="buckets-grid">
              {buckets.map((bucket) => (
                <div key={bucket.name} className="bucket-card">
                  <div className="bucket-header">
                    <h3>{bucket.name}</h3>
                    <span className={`badge ${bucket.publicAccessType === 'ObjectRead' ? 'badge-public' : 'badge-private'}`}>
                      {bucket.publicAccessType === 'ObjectRead' ? 'Public' : 'Private'}
                    </span>
                  </div>
                  
                  <div className="bucket-info">
                    <div className="info-row">
                      <span className="label">Created:</span>
                      <span className="value">{new Date(bucket.timeCreated).toLocaleString()}</span>
                    </div>
                    <div className="info-row">
                      <span className="label">Namespace:</span>
                      <span className="value">{bucket.namespace}</span>
                    </div>
                  </div>

                  <div className="bucket-actions">
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteBucket(bucket.name)}
                      disabled={loading}
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
