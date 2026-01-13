import { useState, useEffect } from 'react';
import Head from 'next/head';
import styles from '../styles/BucketManager.module.css';

export default function BucketManager() {
  const [buckets, setBuckets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Single bucket creation
  const [bucketName, setBucketName] = useState('');
  const [subdomain, setSubdomain] = useState('');

  // Bulk creation
  const [bulkBuckets, setBulkBuckets] = useState([{ bucketName: '', subdomain: '' }]);

  // Tab state
  const [activeTab, setActiveTab] = useState('single');

  // Load buckets on mount
  useEffect(() => {
    loadBuckets();
  }, []);

  const loadBuckets = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/buckets');
      const data = await response.json();

      if (data.success) {
        setBuckets(data.buckets);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to load buckets' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error loading buckets: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const createBucket = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/buckets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bucketName, subdomain })
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        setBucketName('');
        setSubdomain('');
        await loadBuckets();
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to create bucket' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error creating bucket: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const bulkCreateBuckets = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const validBuckets = bulkBuckets.filter(b => b.bucketName.trim() !== '');

    if (validBuckets.length === 0) {
      setMessage({ type: 'error', text: 'Please provide at least one bucket name' });
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/bulk-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buckets: validBuckets })
      });

      const data = await response.json();

      if (data.success) {
        let messageText = data.message;
        if (data.errors && data.errors.length > 0) {
          messageText += ` (${data.errors.length} errors)`;
        }
        setMessage({ type: 'success', text: messageText });
        setBulkBuckets([{ bucketName: '', subdomain: '' }]);
        await loadBuckets();
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to create buckets' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error creating buckets: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const deleteBucket = async (bucketName) => {
    if (!confirm(`Are you sure you want to delete bucket "${bucketName}"?`)) {
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/buckets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bucketName })
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        await loadBuckets();
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to delete bucket' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error deleting bucket: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const addBulkBucketRow = () => {
    setBulkBuckets([...bulkBuckets, { bucketName: '', subdomain: '' }]);
  };

  const removeBulkBucketRow = (index) => {
    const newBulkBuckets = bulkBuckets.filter((_, i) => i !== index);
    setBulkBuckets(newBulkBuckets.length > 0 ? newBulkBuckets : [{ bucketName: '', subdomain: '' }]);
  };

  const updateBulkBucket = (index, field, value) => {
    const newBulkBuckets = [...bulkBuckets];
    newBulkBuckets[index][field] = value;
    setBulkBuckets(newBulkBuckets);
  };

  return (
    <div className={styles.container}>
      <Head>
        <title>Oracle Cloud Bucket Manager</title>
        <meta name="description" content="Manage Oracle Cloud Storage Buckets" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>Oracle Cloud Bucket Manager</h1>

        {message && (
          <div className={`${styles.message} ${styles[message.type]}`}>
            {message.text}
          </div>
        )}

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'single' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('single')}
          >
            Single Bucket
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'bulk' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('bulk')}
          >
            Bulk Creation
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'list' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('list')}
          >
            Bucket List
          </button>
        </div>

        {activeTab === 'single' && (
          <div className={styles.section}>
            <h2>Create Single Bucket</h2>
            <form onSubmit={createBucket} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="bucketName">Bucket Name *</label>
                <input
                  id="bucketName"
                  type="text"
                  value={bucketName}
                  onChange={(e) => setBucketName(e.target.value)}
                  placeholder="my-bucket"
                  required
                  disabled={loading}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="subdomain">Subdomain (Optional)</label>
                <input
                  id="subdomain"
                  type="text"
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  placeholder="app1"
                  disabled={loading}
                  className={styles.input}
                />
                <small>Final name: {subdomain ? `${subdomain}-${bucketName || 'bucket'}` : bucketName || 'bucket'}</small>
              </div>

              <button type="submit" disabled={loading} className={styles.button}>
                {loading ? 'Creating...' : 'Create Bucket'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'bulk' && (
          <div className={styles.section}>
            <h2>Bulk Bucket Creation</h2>
            <form onSubmit={bulkCreateBuckets} className={styles.form}>
              {bulkBuckets.map((bucket, index) => (
                <div key={index} className={styles.bulkRow}>
                  <div className={styles.formGroup}>
                    <input
                      type="text"
                      value={bucket.bucketName}
                      onChange={(e) => updateBulkBucket(index, 'bucketName', e.target.value)}
                      placeholder="Bucket name"
                      disabled={loading}
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <input
                      type="text"
                      value={bucket.subdomain}
                      onChange={(e) => updateBulkBucket(index, 'subdomain', e.target.value)}
                      placeholder="Subdomain (optional)"
                      disabled={loading}
                      className={styles.input}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeBulkBucketRow(index)}
                    disabled={loading || bulkBuckets.length === 1}
                    className={styles.removeButton}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className={styles.bulkActions}>
                <button
                  type="button"
                  onClick={addBulkBucketRow}
                  disabled={loading}
                  className={styles.addButton}
                >
                  Add Another Bucket
                </button>

                <button type="submit" disabled={loading} className={styles.button}>
                  {loading ? 'Creating...' : `Create ${bulkBuckets.filter(b => b.bucketName.trim() !== '').length} Buckets`}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'list' && (
          <div className={styles.section}>
            <div className={styles.listHeader}>
              <h2>Your Buckets</h2>
              <button onClick={loadBuckets} disabled={loading} className={styles.refreshButton}>
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            </div>

            {loading ? (
              <p>Loading buckets...</p>
            ) : buckets.length === 0 ? (
              <p className={styles.emptyMessage}>No buckets found. Create one to get started!</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Bucket Name</th>
                    <th>Compartment ID</th>
                    <th>Time Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {buckets.map((bucket) => (
                    <tr key={bucket.name}>
                      <td>{bucket.name}</td>
                      <td className={styles.monospace}>{bucket.compartmentId?.substring(0, 20)}...</td>
                      <td>{bucket.timeCreated ? new Date(bucket.timeCreated).toLocaleString() : 'N/A'}</td>
                      <td>
                        <button
                          onClick={() => deleteBucket(bucket.name)}
                          disabled={loading}
                          className={styles.deleteButton}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
