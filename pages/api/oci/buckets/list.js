const { createObjectStorageClient, getNamespaceName, getCommonConfig } = require('../../../../lib/oci/client')

function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' })
  }

  try {
    const { compartmentId } = getCommonConfig()
    const { client } = await createObjectStorageClient()
    const namespaceName = await getNamespaceName(client)

    const response = await client.listBuckets({ namespaceName, compartmentId, limit: 1000 })

    const items = (response.items || []).map((bucket) => ({
      name: bucket.name,
      createdBy: bucket.createdBy,
      timeCreated: bucket.timeCreated,
      etag: bucket.etag,
      freeformTags: bucket.freeformTags || {},
      definedTags: bucket.definedTags || {},
    }))

    return sendJson(res, 200, { ok: true, namespaceName, buckets: items })
  } catch (error) {
    return sendJson(res, 500, {
      ok: false,
      error: error.message || 'Unknown error',
      code: error.code || null,
    })
  }
}

