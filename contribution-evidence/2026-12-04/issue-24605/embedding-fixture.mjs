// Optional three-dimensional control for Cherry Studio issue #24605.
import { createServer } from 'node:http'

const model = 'fixture-cjk-scale'
const distractors = new Set([7, 8, 9, 10, 11])

function vector(text) {
  const marker = /KBQA(\d{5})/.exec(text)
  return !marker || distractors.has(Number(marker[1])) ? [1, 0, 0] : [0, 1, 0]
}

const server = createServer(async (request, response) => {
  if (request.method !== 'POST' || request.url !== '/v1/embeddings') {
    response.writeHead(404).end()
    return
  }
  try {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    const inputs = Array.isArray(body.input) ? body.input : [body.input]
    if (body.model !== model || !inputs.length || inputs.some(s => typeof s !== 'string')) {
      response.writeHead(400).end('Expected fixture-cjk-scale and text input')
      return
    }
    const data = inputs.map((text, index) => {
      const values = vector(text)
      const embedding = body.encoding_format === 'base64'
        ? Buffer.from(new Float32Array(values).buffer).toString('base64')
        : values
      return { object: 'embedding', index, embedding }
    })
    response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({
      object: 'list', model, data, usage: { prompt_tokens: inputs.length, total_tokens: inputs.length }
    }))
  } catch {
    response.writeHead(400).end('Invalid fixture request')
  }
})

server.listen(0, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port + '/v1'))
