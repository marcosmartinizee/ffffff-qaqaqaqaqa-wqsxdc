const {
  createObjectStorageClient,
  getNamespaceName,
  getCommonConfig,
  validateBucketName,
} = require('../../../../lib/oci/client')

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
    })
    req.on('end', () => {
      if (!data) return resolve({})
      try {
        resolve(JSON.parse(data))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' })
  }

  try {
    const body = await readJson(req)
    const validation = validateBucketName(body.name)
    if (!validation.ok) {
      return sendJson(res, 400, { ok: false, error: validation.error })
    }

    const { compartmentId } = getCommonConfig()
    const { client } = await createObjectStorageClient()
    const namespaceName = await getNamespaceName(client)

    await client.createBucket({
      namespaceName,
      createBucketDetails: {
        name: validation.value,
        compartmentId,
      },
    })

    return sendJson(res, 200, { ok: true, name: validation.value })
  } catch (error) {
    return sendJson(res, 500, {
      ok: false,
      error: error.message || 'Unknown error',
      code: error.code || null,
    })
  }
}

