const common = require('oci-common')
const objectstorage = require('oci-objectstorage')

function getRequiredEnv(name) {
  const value = process.env[name]
  if (!value) {
    const error = new Error(`Missing required env var: ${name}`)
    error.code = 'MISSING_ENV'
    throw error
  }
  return value
}

function getAuthProvider() {
  const configPath = process.env.OCI_CONFIG_PATH
  const profile = process.env.OCI_CONFIG_PROFILE || 'DEFAULT'

  if (configPath) {
    return new common.ConfigFileAuthenticationDetailsProvider(configPath, profile)
  }

  // Uses SDK default config path resolution (typically ~/.oci/config).
  return new common.ConfigFileAuthenticationDetailsProvider(undefined, profile)
}

async function createObjectStorageClient() {
  const provider = getAuthProvider()
  const client = new objectstorage.ObjectStorageClient({ authenticationDetailsProvider: provider })

  const { region } = getCommonConfig()
  if (region) {
    client.regionId = region
  }

  return { client, provider }
}

async function getNamespaceName(client) {
  const response = await client.getNamespace({})
  return response.value
}

function validateBucketName(name) {
  const trimmed = String(name || '').trim()
  if (!trimmed) return { ok: false, error: 'Bucket name is empty' }
  if (trimmed.length > 256) return { ok: false, error: 'Bucket name too long (max 256)' }

  // OCI bucket naming is fairly flexible, but avoid obvious bad inputs.
  if (/\s/.test(trimmed)) return { ok: false, error: 'Bucket name cannot contain spaces' }
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return { ok: false, error: 'Bucket name contains invalid characters' }
  }
  return { ok: true, value: trimmed }
}

function normalizeSubdomainToBucket(subdomain) {
  const raw = String(subdomain || '').trim().toLowerCase()
  if (!raw) return ''
  const cleaned = raw
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')
    .split(/[/?#]/)[0]
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/\.+/g, '.')
    .replace(/-+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')

  return cleaned
}

function getCommonConfig() {
  const compartmentId = getRequiredEnv('OCI_COMPARTMENT_ID')
  const region = process.env.OCI_REGION || null
  return { compartmentId, region }
}

module.exports = {
  createObjectStorageClient,
  getNamespaceName,
  getCommonConfig,
  validateBucketName,
  normalizeSubdomainToBucket,
}
