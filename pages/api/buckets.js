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
  try {
    const client = createObjectStorageClient();
    const configPath = path.join(process.cwd(), 'oci-config.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const namespaceName = config.namespace;
    const compartmentId = config.compartmentId;

    if (req.method === 'GET') {
      // List all buckets
      const listBucketsRequest = {
        namespaceName: namespaceName,
        compartmentId: compartmentId
      };

      const listBucketsResponse = await client.listBuckets(listBucketsRequest);

      return res.status(200).json({
        success: true,
        buckets: listBucketsResponse.items || []
      });

    } else if (req.method === 'POST') {
      // Create a new bucket
      const { bucketName, subdomain } = req.body;

      if (!bucketName) {
        return res.status(400).json({
          success: false,
          error: 'Bucket name is required'
        });
      }

      const finalBucketName = subdomain
        ? `${subdomain}-${bucketName}`
        : bucketName;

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

      return res.status(201).json({
        success: true,
        message: `Bucket "${finalBucketName}" created successfully`,
        bucket: createBucketResponse.bucket
      });

    } else if (req.method === 'DELETE') {
      // Delete a bucket
      const { bucketName } = req.body;

      if (!bucketName) {
        return res.status(400).json({
          success: false,
          error: 'Bucket name is required'
        });
      }

      const deleteBucketRequest = {
        namespaceName: namespaceName,
        bucketName: bucketName
      };

      await client.deleteBucket(deleteBucketRequest);

      return res.status(200).json({
        success: true,
        message: `Bucket "${bucketName}" deleted successfully`
      });

    } else {
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
    }

  } catch (error) {
    console.error('Error in buckets API:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
}
