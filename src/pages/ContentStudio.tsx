import {useState} from 'react';
import {contentDrafts} from '../lib/content-drafts';
type Draft={name:string;text:string};
export default function ContentStudio(){
 const [topic,setTopic]=useState(''),[audience,setAudience]=useState(''),[drafts,setDrafts]=useState<Draft[]>([]),[error,setError]=useState('');
 const generate=()=>{const next=contentDrafts(topic,audience);if(!next.length){setError('Enter a topic first.');return;}if(drafts.length&&!window.confirm('Replace the drafts currently on this page?'))return;setError('');setDrafts(next);};
 const clear=()=>{if(drafts.length&&!window.confirm('Discard these drafts?'))return;setDrafts([]);setTopic('');setAudience('');setError('');};
 return <main className="space-y-6 text-[var(--text-primary)]"><header><h1 className="text-3xl font-bold">Content studio</h1><p className="mt-2 text-[var(--text-secondary)]">Create and edit simple post starting points on this device.</p></header>
 <section className="neo-card p-5 space-y-4"><p className="text-sm text-[var(--text-secondary)]">This is a local, rule-based helper—not AI or automatic publishing. Drafts are not saved and disappear when you leave or reload. No account or social network is connected.</p>
 <label className="block font-semibold">Topic <input value={topic} maxLength={120} onChange={e=>setTopic(e.target.value)} className="neo-in mt-1 block w-full rounded-xl p-3" placeholder="e.g. Website planning" /></label>
 <label className="block font-semibold">Audience (optional) <input value={audience} maxLength={120} onChange={e=>setAudience(e.target.value)} className="neo-in mt-1 block w-full rounded-xl p-3" placeholder="e.g. Small business owners" /></label>
 {error&&<p role="alert" className="text-red-500">{error}</p>}<div className="flex flex-wrap gap-2"><button type="button" onClick={generate} className="btn-neumorph-primary px-4 py-2">Create starting points</button><button type="button" onClick={clear} className="btn-neumorph px-4 py-2">Clear</button></div></section>
 {drafts.length>0&&<section className="space-y-3"><h2 className="text-xl font-bold">Editable starting points</h2><p className="text-sm text-[var(--text-secondary)]">Replace every bracketed instruction, verify facts and image rights, and approve your final wording before copying it yourself. Nothing here posts or sends content.</p>{drafts.map((draft,index)=><label key={draft.name} className="neo-card p-4 block font-bold">{draft.name}<textarea value={draft.text} rows={7} onChange={e=>setDrafts(current=>current.map((item,i)=>i===index?{...item,text:e.target.value}:item))} className="neo-in mt-2 block w-full rounded-xl p-3 text-sm font-normal" /></label>)}</section>}
 </main>;
}
