export type Project = {id:string;title:string;category:string;description:string;video:string;thumbnail:string;duration:string;featured:boolean;sample:boolean;created:number};
export type Profile = {email:string;instagram:string;linkedin:string};
export const categories = ["Cinematic","Commercial","Reels","Travel","Motion Graphics","Events"];
export const sampleProjects:Project[] = [
 {id:"demo1",title:"Beyond the Frame",category:"Cinematic",description:"A cinematic concept exploring scale, atmosphere and the art of visual storytelling.",video:"/demo.mp4",thumbnail:"still-0",duration:"00:08",featured:true,sample:true,created:6},
 {id:"demo2",title:"After Hours",category:"Commercial",description:"A high-contrast automotive concept built around movement, light and rhythm.",video:"/demo.mp4",thumbnail:"still-1",duration:"00:08",featured:false,sample:true,created:5},
 {id:"demo3",title:"City in Motion",category:"Reels",description:"A short-form concept with punchy pacing and urban visual energy.",video:"/demo.mp4",thumbnail:"still-2",duration:"00:08",featured:false,sample:true,created:4},
 {id:"demo4",title:"The Craft",category:"Commercial",description:"An editorial product story focusing on texture, detail and deliberate cuts.",video:"/demo.mp4",thumbnail:"still-3",duration:"00:08",featured:false,sample:true,created:3},
 {id:"demo5",title:"Somewhere Else",category:"Travel",description:"A travel film concept with sweeping landscapes and immersive colour.",video:"/demo.mp4",thumbnail:"still-4",duration:"00:08",featured:false,sample:true,created:2},
 {id:"demo6",title:"Pulse",category:"Motion Graphics",description:"A dynamic visual concept inspired by movement, light and rhythm.",video:"/demo.mp4",thumbnail:"still-5",duration:"00:08",featured:false,sample:true,created:1},
];
export const emptyProfile:Profile={email:"",instagram:"",linkedin:""};
export function videoSource(s:string):{kind:"iframe"|"video";url:string}|null {
 if(s==="/demo.mp4")return {kind:"video",url:s};
 try{let u=new URL(s);if(u.protocol!=="https:")return null;const h=u.hostname.replace(/^www\./,"");
 let id="";
 if(h==="youtu.be")id=u.pathname.slice(1).split("/")[0];
 if(h==="youtube.com"||h==="m.youtube.com"||h==="youtube-nocookie.com")id=u.searchParams.get("v")||u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]||"";
 if(/^[\w-]{11}$/.test(id))return {kind:"iframe",url:"https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&rel=0"};
 if(h==="vimeo.com"||h==="player.vimeo.com"){const v=u.pathname.match(/(?:^|\/)(\d+)(?:\/|$)/)?.[1];if(v){const hash=u.searchParams.get("h")||u.pathname.match(/\/\d+\/([a-zA-Z0-9]+)/)?.[1];return {kind:"iframe",url:"https://player.vimeo.com/video/"+v+"?autoplay=1"+(hash?"&h="+encodeURIComponent(hash):"")}}}
 if(/\.(mp4|webm|ogg)$/i.test(u.pathname))return {kind:"video",url:s};
 }catch{}return null;
}
export function thumbnailValid(s:string){return /^still-[0-5]$/.test(s)|| /^https:\/\//i.test(s)}
