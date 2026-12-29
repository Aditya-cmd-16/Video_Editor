import {account,currentSession,setupAvailable,setup,login,clearSession,changePassword,validEmail} from "../server/auth.js";
import {db} from "../server/db.js";
import {categories,videoSource,thumbnailValid} from "../src/portfolio.js";
import {randomUUID} from "node:crypto";
const response=(d:object,status=200,extra:Record<string,string>={})=>Response.json(d,{status,headers:{"Cache-Control":"no-store",...extra}});
const error=(message:string,status=400)=>response({error:message},status);
export async function GET(req:Request){try{const a=await account();if(a&&await currentSession(req))return response({status:"ready",name:a.email});if(!a&&setupAvailable())return response({status:"setup"});return response({status:"signin"})}catch{return error("Studio database not configured.",503)}}
export async function POST(req:Request){try{
 if(req.headers.get("sec-fetch-site")==="cross-site"||!req.headers.get("content-type")?.startsWith("application/json"))return error("Invalid request.",403);
 const origin=req.headers.get("origin");if(origin&&new URL(origin).host!==new URL(req.url).host&&new URL(origin).host!==req.headers.get("host"))return error("Invalid origin.",403);
 const contentLength=Number(req.headers.get("content-length")||0);if(contentLength>24000)return error("Request too large.",413);
 const body=await req.json() as Record<string,unknown>;if(!body||typeof body!=="object")return error("Invalid request.");
 const action=String(body.action||""),email=String(body.email||"").trim().toLowerCase(),password=String(body.password||"");
 if(action==="setup"||action==="login"){const result=action==="setup"?await setup(req,email,password,String(body.setupToken||"")):await login(req,email,password);return result.error?error(result.error,result.status):response({ok:true},200,{"Set-Cookie":result.cookie!})}
 if(action==="logout")return response({ok:true},200,{"Set-Cookie":await clearSession(req)});
 if(!await currentSession(req)||!await account())return error("Please sign in to the studio.",401);
 const sql=db();
 if(action==="password"){const result=await changePassword(req,String(body.oldPassword||""),String(body.newPassword||""));return result.error?error(result.error,result.status):response({ok:true},200,{"Set-Cookie":result.cookie!})}
 if(action==="delete"){await sql`DELETE FROM projects WHERE id=${String(body.id||"")}`;return response({ok:true})}
 if(action==="profile"){const email=String(body.email||"").trim(),instagram=String(body.instagram||"").trim(),linkedin=String(body.linkedin||"").trim();if(email&&!validEmail(email))return error("Enter a valid email.");if([instagram,linkedin].some(s=>s&&(s.length>1000||!/^https:\/\//i.test(s))))return error("Social links must start with https://.");await sql`UPDATE settings SET email=${email},instagram=${instagram},linkedin=${linkedin} WHERE id=1`;return response({ok:true})}
 if(action!=="save")return error("Invalid action.");
 const p=body.project as Record<string,unknown>|undefined;if(!p)return error("Project data required.");
 const title=String(p.title||"").trim(),description=String(p.description||"").trim(),category=String(p.category||""),video=String(p.video||"").trim(),thumbnail=String(p.thumbnail||"").trim(),duration=String(p.duration||"").trim();
 if(!title||title.length>100||description.length>2000||!categories.includes(category)||video.length>2000||!videoSource(video)||thumbnail.length>2000||!thumbnailValid(thumbnail)||!duration||duration.length>20)return error("Provide a title, valid category, embeddable video, thumbnail and duration.");
 const featured=!!p.featured,sample=video==="/demo.mp4",id=String(p.id||"");
 if(id){const rows=await sql`UPDATE projects SET title=${title},category=${category},description=${description},video=${video},thumbnail=${thumbnail},duration=${duration},featured=${featured},sample=${sample} WHERE id=${id} RETURNING id`;if(!rows.length)return error("Project not found.",404)}
 else await sql`INSERT INTO projects (id,title,category,description,video,thumbnail,duration,featured,sample,created) VALUES (${randomUUID()},${title},${category},${description},${video},${thumbnail},${duration},${featured},${sample},${Date.now()})`;
 return response({ok:true});
 }catch{return error("Unable to save. Check database configuration or try again.",500)}}
