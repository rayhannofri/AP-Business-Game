import { partyHandler, SupabaseRooms } from '../server/party-api.ts'

export default {
 async fetch(request:Request){
  const url=process.env.SUPABASE_URL
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY
  if(!url||!key)return Response.json({error:'Multiplayer hosting is not configured.'},{status:503})
  return partyHandler(new SupabaseRooms(url,key))(request)
 },
}
