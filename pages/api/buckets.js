const { getObjectStorageClient, getNamespace } = require('../../lib/ociConfig');

/**
 * API Route for managing OCI buckets
 * GET - List all buckets
 * POST - Create a new bucket
 * DELETE - Delete a bucket
 */
export default async function handler(req, res) {
  try {
    const client = getObjectStorageClient();
    const namespace = await getNamespace();
    const compartmentId = process.env.OCI_COMPARTMENT_ID || process.env.OCI_TENANCY_ID;

    if (req.method === 'GET') {
      // List all buckets
      try {
        const listBucketsRequest = {
          namespaceName: namespace,
          compartmentId: compartmentId
        };

        const response = await client.listBuckets(listBucketsRequest);
        
        const buckets = response.items.map(bucket => ({
          name: bucket.name,
          compartmentId: bucket.compartmentId,
          namespace: bucket.namespace,
          timeCreated: bucket.timeCreated,
          etag: bucket.etag,
          publicAccessType: bucket.publicAccessType || 'NoPublicAccess'
        }));

        return res.status(200).json({
          success: true,
          buckets: buckets,
          namespace: namespace
        });
      } catch (error) {
        console.error('Error listing buckets:', error);
        return res.status(500).json({
          success: false,
          error: 'Failed to list buckets',
          message: error.message
        });
      }
    }

    if (req.method === 'POST') {
      // Create a new bucket
      const { bucketName, subdomain, publicAccess } = req.body;

      if (!bucketName) {
        return res.status(400).json({
          success: false,
          error: 'Bucket name is required'
        });
      }

      try {
        // Construct the full bucket name with subdomain if provided
        const fullBucketName = subdomain 
          ? `${subdomain}-${bucketName}`.toLowerCase().replace(/[^a-z0-9-]/g, '-')
          : bucketName.toLowerCase().replace(/[^a-z0-9-]/g, '-');

        const createBucketDetails = {
          name: fullBucketName,
          compartmentId: compartmentId,
          publicAccessType: publicAccess === true ? 'ObjectRead' : 'NoPublicAccess',
          storageTier: 'Standard',
          versioning: 'Disabled',
          autoTiering: 'Disabled'
        };

        const createBucketRequest = {
          namespaceName: namespace,
          createBucketDetails: createBucketDetails
        };

        const response = await client.createBucket(createBucketRequest);

        return res.status(201).json({
          success: true,
          message: 'Bucket created successfully',
          bucket: {
            name: response.bucket.name,
            namespace: response.bucket.namespace,
            compartmentId: response.bucket.compartmentId,
            timeCreated: response.bucket.timeCreated,
            publicAccessType: response.bucket.publicAccessType,
            url: `https://objectstorage.${process.env.OCI_REGION}.oraclecloud.com/n/${namespace}/b/${response.bucket.name}/o/`
          }
        });
      } catch (error) {
        console.error('Error creating bucket:', error);
        
        if (error.statusCode === 409) {
          return res.status(409).json({
            success: false,
            error: 'Bucket already exists',
            message: 'A bucket with this name already exists'
          });
        }

        return res.status(500).json({
          success: false,
          error: 'Failed to create bucket',
          message: error.message
        });
      }
    }

    if (req.method === 'DELETE') {
      // Delete a bucket
      const { bucketName } = req.body;

      if (!bucketName) {
        return res.status(400).json({
          success: false,
          error: 'Bucket name is required'
        });
      }

      try {
        const deleteBucketRequest = {
          namespaceName: namespace,
          bucketName: bucketName
        };

        await client.deleteBucket(deleteBucketRequest);

        return res.status(200).json({
          success: true,
          message: 'Bucket deleted successfully',
          bucketName: bucketName
        });
      } catch (error) {
        console.error('Error deleting bucket:', error);

        if (error.statusCode === 404) {
          return res.status(404).json({
            success: false,
            error: 'Bucket not found',
            message: 'The specified bucket does not exist'
          });
        }

        if (error.statusCode === 409) {
          return res.status(409).json({
            success: false,
            error: 'Bucket not empty',
            message: 'Cannot delete bucket. Please delete all objects first.'
          });
        }

        return res.status(500).json({
          success: false,
          error: 'Failed to delete bucket',
          message: error.message
        });
      }
    }

    // Method not allowed
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
}
