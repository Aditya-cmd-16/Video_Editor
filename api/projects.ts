import {db} from "../server/db.js";
import {sampleProjects,emptyProfile} from "../src/portfolio.js";
export async function GET(){try{const sql=db();const [config]=await sql`SELECT email,instagram,linkedin FROM settings WHERE id=1`;const projects=config?await sql`SELECT * FROM projects ORDER BY created DESC`:sampleProjects;return Response.json({projects,profile:config||emptyProfile},{headers:{"Cache-Control":"no-store"}})}catch{ return Response.json({error:"Portfolio database is not configured."},{status:503,headers:{"Cache-Control":"no-store"}})}}
