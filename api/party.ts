import type { IncomingMessage, ServerResponse } from 'node:http'
import { partyHandler, SupabaseRooms } from '../server/party-api.ts'

type VercelRequest = IncomingMessage & { body?: unknown }

export default async function party(req:VercelRequest,res:ServerResponse){
 const method=req.method??'GET'
 let response:Response
 if(method!=='POST'){
  response=Response.json({error:'Use POST.'},{status:405,headers:{Allow:'POST'}})
 }else{
  const url=process.env.SUPABASE_URL
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY
  if(!url||!key){
   response=Response.json({error:'Multiplayer hosting is not configured.'},{status:503})
  }else{
   // Vercel can provide a parsed JSON body. A plain Node request still has a stream.
   let body=typeof req.body==='string'||Buffer.isBuffer(req.body)?String(req.body):JSON.stringify(req.body)
   if(body===undefined){
    const chunks:Buffer[]=[]
    let size=0
    for await(const chunk of req){
     const bytes=Buffer.from(chunk)
     size+=bytes.length
     if(size>2048)break
     chunks.push(bytes)
    }
    body=size>2048?' '.repeat(2049):Buffer.concat(chunks).toString()
   }
   response=await partyHandler(new SupabaseRooms(url,key))(new Request('http://localhost/api/party',{method,body}))
  }
 }
 res.statusCode=response.status
 response.headers.forEach((value,name)=>res.setHeader(name,value))
 res.setHeader('Cache-Control','no-store')
 res.end(await response.text())
}
