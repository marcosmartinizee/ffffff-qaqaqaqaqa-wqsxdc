const oci = require('oci-sdk');

/**
 * Initialize OCI configuration from environment variables
 */
function getOCIProvider() {
  try {
    // Check if all required environment variables are present
    const requiredVars = [
      'OCI_TENANCY_ID',
      'OCI_USER_ID',
      'OCI_FINGERPRINT',
      'OCI_PRIVATE_KEY',
      'OCI_REGION'
    ];

    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }

    // Format the private key (handle both base64 and direct key formats)
    let privateKey = process.env.OCI_PRIVATE_KEY;
    
    // If the key is base64 encoded, decode it
    if (!privateKey.includes('BEGIN')) {
      privateKey = Buffer.from(privateKey, 'base64').toString('utf-8');
    }

    // Ensure proper formatting with newlines
    if (!privateKey.includes('\n')) {
      privateKey = privateKey
        .replace('-----BEGIN RSA PRIVATE KEY-----', '-----BEGIN RSA PRIVATE KEY-----\n')
        .replace('-----END RSA PRIVATE KEY-----', '\n-----END RSA PRIVATE KEY-----')
        .replace(/(.{64})/g, '$1\n');
    }

    const provider = new oci.common.SimpleAuthenticationDetailsProvider(
      process.env.OCI_TENANCY_ID,
      process.env.OCI_USER_ID,
      process.env.OCI_FINGERPRINT,
      privateKey,
      null, // passphrase (null if no passphrase)
      oci.common.Region.fromRegionId(process.env.OCI_REGION)
    );

    return provider;
  } catch (error) {
    console.error('Error initializing OCI provider:', error.message);
    throw error;
  }
}

/**
 * Get Object Storage client
 */
function getObjectStorageClient() {
  const provider = getOCIProvider();
  return new oci.objectstorage.ObjectStorageClient({
    authenticationDetailsProvider: provider
  });
}

/**
 * Get namespace (required for bucket operations)
 */
async function getNamespace() {
  const client = getObjectStorageClient();
  const request = {};
  const response = await client.getNamespace(request);
  return response.value;
}

module.exports = {
  getOCIProvider,
  getObjectStorageClient,
  getNamespace
};
