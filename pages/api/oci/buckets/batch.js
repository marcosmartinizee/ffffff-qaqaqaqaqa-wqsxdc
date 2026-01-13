const {
  createObjectStorageClient,
  getNamespaceName,
  getCommonConfig,
  validateBucketName,
  normalizeSubdomainToBucket,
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

function uniqPreserveOrder(items) {
  const seen = new Set()
  const result = []
  for (const item of items) {
    if (seen.has(item)) continue
    seen.add(item)
    result.push(item)
  }
  return result
}

async function withConcurrency(items, concurrency, fn) {
  const results = new Array(items.length)
  let index = 0

  const workers = new Array(Math.min(concurrency, items.length)).fill(null).map(async () => {
    while (true) {
      const current = index
      index += 1
      if (current >= items.length) return
      results[current] = await fn(items[current], current)
    }
  })

  await Promise.all(workers)
  return results
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method Not Allowed' })
  }

  try {
    const body = await readJson(req)
    const action = body.action
    const maxConcurrency = Math.max(1, Math.min(10, Number(body.concurrency || 3)))

    if (action !== 'create' && action !== 'delete') {
      return sendJson(res, 400, { ok: false, error: "action must be 'create' or 'delete'" })
    }

    let names = Array.isArray(body.names) ? body.names : []
    let subdomains = Array.isArray(body.subdomains) ? body.subdomains : []
    const prefix = String(body.prefix || '').trim()

    const fromNames = names.map((n) => String(n || '').trim()).filter(Boolean)
    const fromSubdomains = subdomains
      .map((s) => normalizeSubdomainToBucket(s))
      .filter(Boolean)
      .map((n) => (prefix ? `${prefix}${n}` : n))

    const merged = uniqPreserveOrder([...fromNames, ...fromSubdomains])
    if (!merged.length) {
      return sendJson(res, 400, { ok: false, error: 'Provide names[] or subdomains[]' })
    }

    const validations = merged.map((name) => ({ input: name, validation: validateBucketName(name) }))
    const invalid = validations.filter((v) => !v.validation.ok)
    if (invalid.length) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Some bucket names are invalid',
        invalid: invalid.map((v) => ({ name: v.input, error: v.validation.error })),
      })
    }

    const bucketNames = validations.map((v) => v.validation.value)

    const { client } = await createObjectStorageClient()
    const namespaceName = await getNamespaceName(client)

    const compartmentId = action === 'create' ? getCommonConfig().compartmentId : null

    const results = await withConcurrency(bucketNames, maxConcurrency, async (bucketName) => {
      try {
        if (action === 'create') {
          await client.createBucket({
            namespaceName,
            createBucketDetails: { name: bucketName, compartmentId },
          })
        } else {
          await client.deleteBucket({ namespaceName, bucketName })
        }

        return { name: bucketName, ok: true }
      } catch (error) {
        return {
          name: bucketName,
          ok: false,
          error: error.message || 'Unknown error',
          code: error.code || null,
        }
      }
    })

    const summary = results.reduce(
      (acc, r) => {
        if (r.ok) acc.ok += 1
        else acc.failed += 1
        return acc
      },
      { ok: 0, failed: 0 }
    )

    return sendJson(res, 200, { ok: true, action, namespaceName, summary, results })
  } catch (error) {
    return sendJson(res, 500, {
      ok: false,
      error: error.message || 'Unknown error',
      code: error.code || null,
    })
  }
}
