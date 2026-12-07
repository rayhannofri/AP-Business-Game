import { defineConfig } from 'vite'
import { MemoryRooms, partyHandler } from './server/party-api.ts'

const handler=partyHandler(new MemoryRooms())
export default defineConfig({
 plugins:[{
  name:'puffer-local-server',
  configureServer(server){
   server.middlewares.use('/api/party',async(req,res)=>{
    const chunks:Uint8Array[]=[]
    let size=0
    for await(const chunk of req){
     size+=chunk.length
     if(size<=2048)chunks.push(chunk)
    }
    const isPost=req.method==='POST'
    const response=await handler(new Request('http://localhost/api/party',{
     method:req.method,body:isPost?(size>2048?' '.repeat(2049):Buffer.concat(chunks).toString()):undefined,
    }))
    res.statusCode=response.status
    response.headers.forEach((value,key)=>res.setHeader(key,value))
    res.end(await response.text())
   })
  },
 }],
})
