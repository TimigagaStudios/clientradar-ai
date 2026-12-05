// A narrowly scoped, owner-only view of one existing demo and its linked lead.
// This is NOT a tenant workspace, client login, business dashboard integration
// or proof of authorization for any existing service-role API.
import { publicDemo } from './_public-demo.js';
import { evidenceDemoStatus } from './_qa-demo-agent.js';
import { manualReviewState } from './_manual-demo-review.js';

type Row = Record<string, unknown>;
const obj = (x: unknown): Row => x && typeof x === 'object' && !Array.isArray(x) ? x as Row : {};
const str = (x: unknown, length = 160) => typeof x === 'string' ? x.trim().slice(0,length) : '';
const profiles: Record<string, { name: string; areas: string[] }> = {
  'beauty-visit-v1': {name:'Beauty & wellness',areas:['Appointments','Services','Customer records']},
  'health-visit-v1': {name:'Health & dental',areas:['Appointments','Patient information','Service information']},
  'dining-plan-v1': {name:'Dining',areas:['Reservations','Menu','Orders']},
  'property-plan-v1': {name:'Property',areas:['Viewings','Listings','Enquiries']},
  'retail-plan-v1': {name:'Retail',areas:['Inventory','Product catalogue','Orders']},
  'service-plan-v1': {name:'Professional services',areas:['Projects','Services','Enquiries']},
};
export function ownerWorkspace(jobInput: unknown) {
  const job = obj(jobInput);
  const rawLead = Array.isArray(job.leads) ? job.leads[0] : job.leads;
  const lead = obj(rawLead);
  if (typeof job.id !== 'string' || typeof job.lead_id !== 'string' || typeof lead.id !== 'string' || lead.id !== job.lead_id || job.status !== 'ready') return null;
  const content = publicDemo(job.content);
  const experience = str(content.experience);
  const profile = Object.prototype.hasOwnProperty.call(profiles,experience) ? profiles[experience] : {name:'General business',areas:['Services','Enquiries','Customer records']};
  const show = obj(content.showcase);
  const examples = Array.isArray(show.items) ? show.items.filter(item => str(obj(item).title) && str(obj(item).detail)).length : 0;
  const qaStatus = evidenceDemoStatus(job.content, lead);
  const manual = manualReviewState(job.id,job.content,lead,new Date(),qaStatus);
  return {
    jobId: job.id,
    lead: { name:str(lead.business_name) || 'Unnamed lead', category:str(lead.category), city:str(lead.city) },
    industry: profile.name,
    areas: profile.areas.map(name => ({ name, status:'Not connected' })),
    showcaseItems: examples,
    showcaseIsSample: show.sample === true,
    quality: { status:qaStatus, ownerReview:manual.status, issueCount:qaStatus === 'checked' && Array.isArray(obj(obj(job.content).qa).issues) ? (obj(obj(job.content).qa).issues as unknown[]).length : null },
  };
}
