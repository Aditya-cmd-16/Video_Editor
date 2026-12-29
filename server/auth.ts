import {randomBytes,createHash,pbkdf2,timingSafeEqual} from "node:crypto";
import {promisify} from "node:util";
import {db} from "./db.js";
import {sampleProjects} from "../src/portfolio.js";
const derive=promisify(pbkdf2);
const hash = (value:string)=>createHash("sha256").update(value).digest("hex");
const token = ()=>randomBytes(32).toString("hex");
const salt = ()=>randomBytes(16).toString("hex");
const passhash=async(password:string,s:string)=>(await derive(password,Buffer.from(s,"hex"),600000,32,"sha256")).toString("hex");
const matches=(a:string,b:string)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)};
export function validEmail(s:string){return s.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)}
export function validPassword(s:string){return s.length>=12&&s.length<=128}
export function setupAvailable(){return /^[a-f0-9]{64}$/i.test(process.env.STUDIO_SETUP_TOKEN||"")}
export async function account(){const [row]=await db()`SELECT email,salt,password_hash FROM admin_account WHERE id=1`;return row||null}
const sessionName=(req:Request)=>["localhost","127.0.0.1"].includes(new URL(req.url).hostname)?"studio_local":"__Host-studio_session";
function cookie(req:Request,value:string,maxAge:number){return sessionName(req)+"="+value+"; Path=/; HttpOnly; SameSite=Strict; Max-Age="+maxAge+(sessionName(req)==="studio_local"?"":"; Secure")}
export async function currentSession(req:Request){const t=req.headers.get("cookie")?.split(";").map(s=>s.trim()).find(s=>s.startsWith(sessionName(req)+"="))?.split("=")[1];if(!t||!/^[a-f0-9]{64}$/.test(t))return null;const h=hash(t);const [row]=await db()`SELECT token_hash FROM admin_sessions WHERE token_hash=${h} AND expires>${Date.now()}`;return row?String(row.token_hash):null}
export async function issueSession(req:Request){const sql=db(),t=token(),now=Date.now();await sql.transaction([sql`DELETE FROM admin_sessions WHERE expires<=${now}`,sql`INSERT INTO admin_sessions (token_hash,expires) VALUES (${hash(t)},${now+604800000})`]);return cookie(req,t,604800)}
export async function clearSession(req:Request){const s=await currentSession(req);if(s)await db()`DELETE FROM admin_sessions WHERE token_hash=${s}`;return cookie(req,"",0)}
export async function attempt(id:number){const sql=db(),now=Date.now(),until=now+900000;const [row]=await sql`INSERT INTO admin_attempts(id,count,until_ms) VALUES(${id},1,${until}) ON CONFLICT (id) DO UPDATE SET count=CASE WHEN admin_attempts.until_ms<=${now} THEN 1 ELSE admin_attempts.count+1 END,until_ms=CASE WHEN admin_attempts.until_ms<=${now} THEN ${until} ELSE admin_attempts.until_ms END RETURNING count`;return Number(row.count)<=8}
export async function setup(req:Request,email:string,password:string,setupToken:string){
 if(await account())return {error:"An administrator already exists.",status:409};
 if(!setupAvailable())return {error:"Studio setup is disabled. Configure the setup token on the host.",status:403};
 if(!await attempt(2))return {error:"Too many attempts. Try again in 15 minutes.",status:429};
 if(!matches(setupToken,process.env.STUDIO_SETUP_TOKEN!))return {error:"Invalid studio setup code.",status:403};
 if(!validEmail(email)||!validPassword(password))return {error:"Use a valid email and a password of 12–128 characters.",status:400};
 const s=salt(),p=await passhash(password,s),sql=db();
 await sql.transaction([sql`INSERT INTO admin_account (id,email,salt,password_hash,created) VALUES(1,${email},${s},${p},${Date.now()})`,sql`INSERT INTO settings(id) VALUES(1) ON CONFLICT DO NOTHING`,...sampleProjects.map(p=>sql`INSERT INTO projects(id,title,category,description,video,thumbnail,duration,featured,sample,created) VALUES(${p.id},${p.title},${p.category},${p.description},${p.video},${p.thumbnail},${p.duration},${p.featured},${p.sample},${p.created}) ON CONFLICT DO NOTHING`),sql`DELETE FROM admin_attempts WHERE id=2`]);
 return {cookie:await issueSession(req)};
}
export async function login(req:Request,email:string,password:string){if(!await attempt(1))return {error:"Too many attempts. Try again in 15 minutes.",status:429};const a=await account();if(!a||!validEmail(email)||!validPassword(password))return {error:"Email or password is incorrect.",status:401};const digest=await passhash(password,String(a.salt));if(email!==a.email||!matches(digest,String(a.password_hash)))return {error:"Email or password is incorrect.",status:401};await db()`DELETE FROM admin_attempts WHERE id=1`;return {cookie:await issueSession(req)}}
export async function changePassword(req:Request,oldPassword:string,newPassword:string){if(!await attempt(3))return {error:"Too many attempts. Try again in 15 minutes.",status:429};const a=await account();if(!a||!validPassword(oldPassword)||!validPassword(newPassword))return {error:"Use passwords of 12–128 characters.",status:400};if(!matches(await passhash(oldPassword,String(a.salt)),String(a.password_hash)))return {error:"Current password is incorrect.",status:403};const sql=db(),s=salt(),p=await passhash(newPassword,s);await sql.transaction([sql`UPDATE admin_account SET salt=${s},password_hash=${p} WHERE id=1`,sql`DELETE FROM admin_sessions`,sql`DELETE FROM admin_attempts WHERE id=3`]);return {cookie:await issueSession(req)}}
