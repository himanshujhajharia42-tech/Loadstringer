import {createHash,randomBytes} from "node:crypto";
import {auth} from "@/lib/auth";
import {pool} from "@/lib/db";
import {toNextJsHandler} from "better-auth/next-js";
export const runtime="nodejs";
const authHandlers=toNextJsHandler(auth);
function parts(request:Request){return new URL(request.url).pathname.split("/").filter(Boolean).slice(1).map(decodeURIComponent)}
async function signedIn(request:Request){return auth.api.getSession({headers:request.headers})}
async function handler(request:Request,method:"GET"|"POST"|"PATCH"|"DELETE"){
 const p=parts(request);
 if(p[0]==="auth"){
  if(method==="GET") return authHandlers.GET(request);
  if(method==="POST") return authHandlers.POST(request);
  return Response.json({error:"Method not allowed"},{status:405});
 }
 const user=await signedIn(request);if(!user)return Response.json({error:"Unauthorized"},{status:401});
 if(method==="GET"&&p[0]==="scripts"&&!p[1]){
  const {rows}=await pool.query("SELECT id,title,description,language,visibility,updated_at,char_length(source) AS source_length FROM scripts WHERE user_id=$1 ORDER BY updated_at DESC",[user.user.id]);
  return Response.json({scripts:rows});
 }
 if(method==="GET"&&p[0]==="scripts"&&p[1]){
  const {rows}=await pool.query("SELECT id,title,description,source,language,visibility FROM scripts WHERE id=$1 AND user_id=$2",[p[1],user.user.id]);
  return rows[0]?Response.json({script:rows[0]}):Response.json({error:"File not found."},{status:404});
 }
 if(method==="POST"&&p[0]==="scripts"){
  let b:any;try{b=await request.json()}catch{return Response.json({error:"Invalid JSON."},{status:400})}
  const title=typeof b.title==="string"?b.title.trim().slice(0,100):"",description=typeof b.description==="string"?b.description.trim().slice(0,280):"",source=typeof b.source==="string"?b.source:"",language=b.language==="lua"||b.language==="text"?b.language:"luau",visibility=b.visibility==="public"||b.visibility==="unlisted"?b.visibility:"private";
  if(!title)return Response.json({error:"A file name is required."},{status:400});if(Buffer.byteLength(source,"utf8")>1_000_000)return Response.json({error:"Source limit is 1 MB."},{status:413});
  const {rows}=await pool.query("INSERT INTO scripts(user_id,title,description,source,language,visibility) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,title,description,source,language,visibility",[user.user.id,title,description,source,language,visibility]);
  return Response.json({script:rows[0]},{status:201});
 }
 if(method==="PATCH"&&p[0]==="scripts"&&p[1]){
  let b:any;try{b=await request.json()}catch{return Response.json({error:"Invalid JSON."},{status:400})}
  const title=typeof b.title==="string"?b.title.trim().slice(0,100):"",description=typeof b.description==="string"?b.description.trim().slice(0,280):"",source=typeof b.source==="string"?b.source:"",language=b.language==="lua"||b.language==="text"?b.language:"luau",visibility=b.visibility==="public"||b.visibility==="unlisted"?b.visibility:"private";
  if(!title)return Response.json({error:"A file name is required."},{status:400});if(Buffer.byteLength(source,"utf8")>1_000_000)return Response.json({error:"Source limit is 1 MB."},{status:413});
  const {rows}=await pool.query("UPDATE scripts SET title=$1,description=$2,source=$3,language=$4,visibility=$5,updated_at=now() WHERE id=$6 AND user_id=$7 RETURNING id,title,description,source,language,visibility",[title,description,source,language,visibility,p[1],user.user.id]);
  return rows[0]?Response.json({script:rows[0]}):Response.json({error:"File not found."},{status:404});
 }
 if(method==="DELETE"&&p[0]==="scripts"&&p[1]){
  const r=await pool.query("DELETE FROM scripts WHERE id=$1 AND user_id=$2",[p[1],user.user.id]);return r.rowCount?Response.json({success:true}):Response.json({error:"File not found."},{status:404});
 }
 if(method==="POST"&&p[0]==="shares"){
  let b:any;try{b=await request.json()}catch{return Response.json({error:"Invalid JSON."},{status:400})}
  const {rows}=await pool.query("SELECT id,visibility FROM scripts WHERE id=$1 AND user_id=$2",[String(b.scriptId||""),user.user.id]);
  if(!rows[0])return Response.json({error:"File not found."},{status:404});if(rows[0].visibility==="private")return Response.json({error:"Switch visibility to Unlisted or Public before sharing."},{status:400});
  const token=randomBytes(32).toString("base64url"),hash=createHash("sha256").update(token).digest("hex");
  const inserted=await pool.query("INSERT INTO script_shares(script_id,token_hash) VALUES($1,$2) RETURNING id",[rows[0].id,hash]);
  return Response.json({shareId:inserted.rows[0].id,url:new URL("/s/"+token,request.url).toString()},{status:201});
 }
 if(method==="DELETE"&&p[0]==="shares"&&p[1]){
  const r=await pool.query("UPDATE script_shares sh SET revoked_at=now() FROM scripts s WHERE sh.id=$1 AND sh.script_id=s.id AND s.user_id=$2 AND sh.revoked_at IS NULL RETURNING sh.id",[p[1],user.user.id]);
  return r.rowCount?Response.json({success:true}):Response.json({error:"Share not found or already revoked."},{status:404});
 }
 return Response.json({error:"Not found."},{status:404});
}
export async function GET(r:Request){return handler(r,"GET")}
export async function POST(r:Request){return handler(r,"POST")}
export async function PATCH(r:Request){return handler(r,"PATCH")}
export async function DELETE(r:Request){return handler(r,"DELETE")}