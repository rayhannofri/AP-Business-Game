import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import party from '../api/party.ts'

test('Vercel handler accepts a parsed body or a raw request and returns JSON', async t => {
 t.mock.method(globalThis,'fetch',async (input: string) => {
  assert.match(input,/^https:\/\/party\.test\/rest\/v1\/puffer_rooms\?/)
  return Response.json([])
 })
 const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY
 t.after(()=>{
  if(url===undefined)delete process.env.SUPABASE_URL
  else process.env.SUPABASE_URL=url
  if(key===undefined)delete process.env.SUPABASE_SERVICE_ROLE_KEY
  else process.env.SUPABASE_SERVICE_ROLE_KEY=key
 })
 const send=async(method:string,body?:unknown,chunks:string[]=[])=>{
  const req=Object.assign(Readable.from(chunks),{method,body})
  const headers=new Map<string,string>()
  let payload=''
  const res={statusCode:200,setHeader:(name:string,value:string)=>headers.set(name,value),end:(value:string)=>{payload=value}}
  await party(req as Parameters<typeof party>[0],res as unknown as Parameters<typeof party>[1])
  assert.equal(headers.get('Cache-Control'),'no-store')
  assert.match(headers.get('content-type')??'',/application\/json/)
  return {status:res.statusCode,body:JSON.parse(payload)}
 }
 delete process.env.SUPABASE_URL
 delete process.env.SUPABASE_SERVICE_ROLE_KEY
 assert.equal((await send('POST',{action:'list'})).status,503)
 assert.equal((await send('GET')).status,405)
 process.env.SUPABASE_URL='https://party.test'
 process.env.SUPABASE_SERVICE_ROLE_KEY='test-key'
 assert.deepEqual(await send('POST',{action:'list'}),{status:200,body:{rooms:[]}})
 assert.deepEqual(await send('POST',undefined,['{"action":','"list"}']),{status:200,body:{rooms:[]}})
 assert.equal((await send('POST',undefined,['x'.repeat(2049)])).status,413)
})
