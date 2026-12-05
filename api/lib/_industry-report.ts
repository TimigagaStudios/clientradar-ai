// Local, deterministic, read-only reporting: neither AI nor proof of business facts.
import { isValidContactEmail, isValidContactPhone } from './_website.js';

type Row = Record<string, unknown>;
type Profile = { key:string; label:string; cues:RegExp; areas:string[] };
const profiles: Profile[] = [
 {key:'beauty',label:'Beauty & wellness',cues:/\b(salon|beauty|barber|spa|hair|nail|cosmetic|wellness)\b/i,areas:['Service details','Appointment journey','Brand imagery']},
 {key:'health',label:'Health & dental',cues:/\b(dentist|dental|clinic|doctor|medical|health|physio|therapy|hospital)\b/i,areas:['Services and credentials','Appointment journey','Privacy and safety']},
 {key:'dining',label:'Dining & hospitality',cues:/\b(restaurant|cafe|café|dining|bakery|food|catering|hotel|bar)\b/i,areas:['Menu and opening hours','Reservation journey','Location and contact']},
 {key:'property',label:'Property',cues:/\b(real estate|realty|realtor|property|properties|letting|estate agent)\b/i,areas:['Property listings','Viewing journey','Enquiry details']},
 {key:'retail',label:'Retail',cues:/\b(retail|store|shop|boutique|fashion|clothing|ecommerce|e-commerce)\b/i,areas:['Catalogue and images','Shopping journey','Order enquiries']},
 {key:'services',label:'Professional & home services',cues:/\b(lawyer|law firm|accountant|consultant|agency|professional services|plumber|electrician|cleaning|repair)\b/i,areas:['Service scope','Project enquiry','Trust and contact']},
];
const general:Profile={key:'general',label:'General / unclassified',cues:/$^/,areas:['Business identity','Service details','Contact journey']};
const text=(v:unknown,max=200)=>typeof v==='string'?v.trim().slice(0,max):'';
export function classifyIndustry(category:unknown):Profile {
 const value=text(category,200);return profiles.find(profile=>profile.cues.test(value)) || general;
}
export function industryReport(input:unknown[],limitReached:boolean,now=new Date()) {
 const buckets=[...profiles,general].map(profile=>({key:profile.key,label:profile.label,areas:profile.areas,total:0,new:0,warm:0,closed:0,readyDemos:0,missingEmail:0,missingPhone:0,noWebsiteListed:0,leadSamples:[] as {id:string;name:string;category:string;city:string;status:string;demoStatus:string}[]}));
 for(const value of input){if(!value || typeof value!=='object' || Array.isArray(value))continue;const lead=value as Row; const bucket=buckets.find(item=>item.key===classifyIndustry(lead.category).key)!;bucket.total++;
  const status=text(lead.status);if(status==='New')bucket.new++;if(['Interested','Negotiating'].includes(status))bucket.warm++;if(status==='Deal Closed')bucket.closed++;if(lead.demo_status==='Ready')bucket.readyDemos++;
  if(!isValidContactEmail(lead.email))bucket.missingEmail++;if(!isValidContactPhone(lead.phone))bucket.missingPhone++;if(!text(lead.website,500))bucket.noWebsiteListed++;
  if(bucket.leadSamples.length<20 && /^[0-9a-f-]{36}$/i.test(text(lead.id)))bucket.leadSamples.push({id:text(lead.id),name:text(lead.business_name,160)||'Unnamed lead',category:text(lead.category,160),city:text(lead.city,160),status,demoStatus:text(lead.demo_status)});
 }
 return {generatedAt:now.toISOString(),recordsRead:input.length,limitReached,industries:buckets};
}
export async function loadIndustryReport(db:any) {
 const pageSize=500,maxRows=5000,rows:unknown[]=[];
 for(let start=0;start<=maxRows;start+=pageSize){const end=Math.min(start+pageSize-1,maxRows);const {data,error}=await db.from('leads').select('id,business_name,category,city,status,demo_status,email,phone,website').order('created_at',{ascending:false}).order('id',{ascending:true}).range(start,end);if(error || !Array.isArray(data))throw new Error('Could not load saved leads for the report.');rows.push(...data);if(data.length<end-start+1)break;}
 const limitReached=rows.length>maxRows;return industryReport(rows.slice(0,maxRows),limitReached);
}
