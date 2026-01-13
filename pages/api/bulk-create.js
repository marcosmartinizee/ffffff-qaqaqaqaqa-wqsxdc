import common from 'oci-common';
import os from 'oci-objectstorage';
import fs from 'fs';
import path from 'path';

// Load OCI configuration from config file
function loadOCIConfig() {
  const configPath = path.join(process.cwd(), 'oci-config.json');

  if (!fs.existsSync(configPath)) {
    throw new Error('OCI configuration file not found. Please create oci-config.json');
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  return new common.SimpleAuthenticationDetailsProvider(
    config.tenancy,
    config.user,
    config.fingerprint,
    config.privateKey,
    null,
    config.region
  );
}

// Create Object Storage client
function createObjectStorageClient() {
  const provider = loadOCIConfig();
  return new os.ObjectStorageClient({
    authenticationDetailsProvider: provider
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  try {
    const client = createObjectStorageClient();
    const configPath = path.join(process.cwd(), 'oci-config.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const namespaceName = config.namespace;
    const compartmentId = config.compartmentId;

    const { buckets } = req.body;

    if (!buckets || !Array.isArray(buckets) || buckets.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Buckets array is required'
      });
    }

    const results = [];
    const errors = [];

    for (const bucket of buckets) {
      const { bucketName, subdomain } = bucket;

      if (!bucketName) {
        errors.push({
          bucket: bucket,
          error: 'Bucket name is required'
        });
        continue;
      }

      const finalBucketName = subdomain
        ? `${subdomain}-${bucketName}`
        : bucketName;

      try {
        const createBucketRequest = {
          namespaceName: namespaceName,
          createBucketDetails: {
            name: finalBucketName,
            compartmentId: compartmentId,
            publicAccessType: 'NoPublicAccess',
            storageTier: 'Standard',
            metadata: subdomain ? { subdomain: subdomain } : {}
          }
        };

        const createBucketResponse = await client.createBucket(createBucketRequest);

        results.push({
          bucketName: finalBucketName,
          success: true,
          bucket: createBucketResponse.bucket
        });
      } catch (error) {
        errors.push({
          bucketName: finalBucketName,
          error: error.message
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Created ${results.length} buckets successfully`,
      results: results,
      errors: errors
    });

  } catch (error) {
    console.error('Error in bulk-create API:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
}
