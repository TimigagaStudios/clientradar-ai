import { createClient } from '@supabase/supabase-js';

// The AI team register and the shared task / activity records.
// The file name starts with an underscore on purpose: Vercel does not count
// underscore files under api/ as server functions.
//
// Rules of this module:
// - Each agent has its own short list of tools and data. Nothing here grants access; it documents
//   and records. Tools are wired agent by agent in later phases.
// - Recording must never break the real work: every write is best-effort and silent.

export type AgentStage = 'active' | 'planned';

export interface AgentProfile {
  key: string;
  name: string;
  role: string;
  job: string;
  tools: string[];
  dataAccess: string[];
  needsApproval: string[];
  reportsTo: string | null;
  stage: AgentStage;
  stageNote: string;
}

export const AGENTS: AgentProfile[] = [
  {
    key: 'master',
    name: 'Master Agent',
    role: 'Chief of staff',
    job: 'Your single point of contact. Takes your instructions, splits them into tasks, hands them to the right specialist, checks the results and reports back.',
    tools: ['Assign a task to a specialist', 'Read task results', 'Ask you for approval'],
    dataAccess: ['Task records', 'Activity log', 'Lead names and pipeline totals'],
    needsApproval: ['Anything a specialist needs approval for'],
    reportsTo: null,
    stage: 'active',
    stageNote: 'Chat, planning and hand-offs to Lead Research and Demo Creation are live. Background runs and notifications come next.',
  },
  {
    key: 'lead-research',
    name: 'Lead Research Agent',
    role: 'Finds businesses worth contacting',
    job: 'Searches public business listings for a category and city and returns candidates with rating, reviews, phone and website status.',
    tools: ['Business search', 'Website scan (emails, brand colours, style)'],
    dataAccess: ['Public business listings'],
    needsApproval: ['Saving leads without you choosing them'],
    reportsTo: 'master',
    stage: 'active',
    stageNote: 'Runs searches the Master Agent hands over; Lead Finder searches are recorded too.',
  },
  {
    key: 'screenshot-intelligence',
    name: 'Screenshot Intelligence Agent',
    role: 'Turns screenshots into leads',
    job: 'Reads screenshots of business listings, pulls out every business as its own record with a confidence mark, and keeps them for your review. Nothing becomes a lead until you import it.',
    tools: ['Read one screenshot with the AI', 'Keep records for review', 'Save reviewed records as leads'],
    dataAccess: ['Screenshots you upload', 'Records waiting for review', 'Leads (add only, after your review)'],
    needsApproval: ['Importing any record as a lead'],
    reportsTo: 'master',
    stage: 'active',
    stageNote: 'Bulk screenshot import with review, duplicate marks and source tracking is live from the Import button.',
  },
  {
    key: 'records-upkeep',
    name: 'Records Upkeep Agent',
    role: 'Keeps older records up to date',
    job: 'Goes through your saved leads after you sign in and fills what newer ClientRadar features need, so nothing has to be imported again: map positions for the globe, and a first read of lead websites for a missing email. It only fills empty fields and never changes what you typed.',
    tools: ['Look up a map position from an address or city', 'Website scan (emails, brand colours, style)'],
    dataAccess: ['Leads (fills empty map position, email, phone, Instagram; adds a note line)'],
    needsApproval: ['Changing or deleting anything you entered'],
    reportsTo: 'master',
    stage: 'active',
    stageNote: 'Runs quietly after sign-in (at most every 6 hours) and after a screenshot import, in small batches, then gives the Master Agent one summary.',
  },
  {
    key: 'demo-creation',
    name: 'Demo Creation Agent',
    role: 'Builds the demo website for a lead',
    job: 'Reads the lead and its public website, asks the writing model for structured content and produces the demo preview in the chosen quality tier.',
    tools: ['Public website reader', 'Demo content writer (AI model)', 'Demo renderer'],
    dataAccess: ['The one lead it is building for', 'Demo jobs'],
    needsApproval: ['Building a demo when the Master Agent asks for it', 'Sending a demo to a client (it never sends)'],
    reportsTo: 'master',
    stage: 'active',
    stageNote: 'Builds demos the Master Agent hands over (after your approval) and from the Demos page. Internal specialist workers arrive in Phase 4.',
  },
  {
    key: 'quality-assurance',
    name: 'Quality Assurance Agent',
    role: 'Screens demos and message drafts',
    job: 'Checks demo sections and compares names and contacts with the saved lead and, when reachable, the website home page. Screens message wording and compares recipients and possible message contacts with saved lead and available website contacts before sends.',
    tools: ['Demo and contact checker', 'Limited website contact check', 'Message wording checker'],
    dataAccess: ['Demo content', 'Saved lead details', 'Business website home page', 'Message drafts'],
    needsApproval: ['Significant demo corrections', 'Every customer message send'],
    reportsTo: 'master',
    stage: 'active',
    stageNote: 'Demo checks run on build and recheck; message checks appear in draft views and before sending. Checks are limited, not a factual, visual, legal or security audit. You must review facts and approve every send.',
  },
  {
    key: 'outreach',
    name: 'Outreach Agent',
    role: 'Prepares first contact',
    job: 'Writes the first email for every lead with a ready demo and waits for one approval. Nothing is sent without you.',
    tools: ['Message drafter', 'Email sender (Brevo)'],
    dataAccess: ['Lead contact details', 'Demo links', 'Outreach log'],
    needsApproval: ['Sending any message'],
    reportsTo: 'master',
    stage: 'active',
    stageNote: 'First emails in batches',
  },
  {
    key: 'reporting',
    name: 'Business Intelligence Agent',
    role: 'Owner-requested industry reports',
    job: 'Groups saved lead categories and counts pipeline and contact-format gaps when you run an industry report. The grouping is approximate; it does not analyze actual client operations or verify facts.',
    tools: ['Read saved lead fields', 'Generate a deterministic industry summary'],
    dataAccess: ['Saved lead categories, pipeline statuses and contact-format indicators'],
    needsApproval: ['Running the owner report requires a verified owner session'],
    reportsTo: null,
    stage: 'active',
    stageNote: 'On-demand owner report only. No AI, Master hand-off, autonomous schedule or recorded task history; it does not send or change records.',
  },
  {
    key: 'scheduling',
    name: 'Appointment Agent',
    role: 'Calls and meetings',
    job: 'Proposes times, tracks confirmations and reminds you before a call.',
    tools: ['Calendar reader', 'Reminder sender'],
    dataAccess: ['Lead contact details', 'Your availability'],
    needsApproval: ['Confirming a meeting on your behalf'],
    reportsTo: 'master',
    stage: 'planned',
    stageNote: 'Phase 5',
  },
  {
    key: 'customer-communication',
    name: 'Customer Communication Agent',
    role: 'Replies and follow-ups',
    job: 'Takes in client replies to outreach emails, sorts them and flags the promising ones. It does not answer clients.',
    tools: ['Reply reader', 'Reply sorter'],
    dataAccess: ['Replies from businesses that were written to', 'Lead stage'],
    needsApproval: ['Sending any reply', 'Any price or commitment'],
    reportsTo: 'master',
    stage: 'active',
    stageNote: 'Reply inbox; answers not yet',
  },
  {
    key: 'social-content',
    name: 'Social Media and Content Agent',
    role: 'Owner-edited content starting points',
    job: 'Creates simple editable starting points from the topic and audience you enter. You add and verify the details, and nothing is published or saved by the helper.',
    tools: ['Rule-based local content starting points'],
    dataAccess: ['Only topic and audience typed into the Content Studio on this device'],
    needsApproval: ['Every final post, claim, image and publication'],
    reportsTo: null,
    stage: 'active',
    stageNote: 'Manual local drafts only: no AI, Master hand-off, saved history, social account connection or publishing. Drafts disappear on reload.',
  },
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export function teamClient() {
  if (!supabaseUrl || !serviceRoleKey) return null;
  return createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
}

export interface TaskRecord {
  agentKey: string;
  title: string;
  status: 'done' | 'failed';
  summary: string;
  leadId?: string | null;
  input?: unknown;
  output?: unknown;
  error?: string | null;
  startedAt?: Date;
  requestedBy?: 'owner' | 'master' | 'system';
}

// Writes one finished task and one activity line. Never throws and never waits longer than 4 seconds.
export async function recordTask(record: TaskRecord): Promise<void> {
  const write = async () => {
    const supabase = teamClient();
    if (!supabase) return;
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('agent_tasks')
      .insert({
        agent_key: record.agentKey,
        title: record.title.slice(0, 200),
        status: record.status,
        requested_by: record.requestedBy || 'owner',
        lead_id: record.leadId || null,
        input: record.input ?? null,
        output: record.output ?? null,
        error: record.error ? String(record.error).slice(0, 300) : null,
        attempts: 1,
        started_at: (record.startedAt || new Date()).toISOString(),
        completed_at: now,
      })
      .select('id')
      .single();
    if (error || !data) return;
    await supabase.from('agent_activity').insert({
      agent_key: record.agentKey,
      task_id: data.id,
      lead_id: record.leadId || null,
      kind: record.status === 'done' ? 'task_done' : 'task_failed',
      summary: record.summary.slice(0, 300),
    });
  };
  try {
    await Promise.race([write(), new Promise((resolve) => setTimeout(resolve, 4000))]);
  } catch {
    /* recording is best-effort */
  }
}
