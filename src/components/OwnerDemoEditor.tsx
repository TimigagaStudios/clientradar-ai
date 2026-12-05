import { useMemo, useState } from 'react';

type Field = { path: string; label: string; value: string };
const object = (value: unknown): Record<string,unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string,unknown> : {};

// Only existing array items and explicitly supported text fields are offered.
export function editableDemoFields(input: unknown): Field[] {
  const content=object(input), fields:Field[]=[];
  const add=(path:string,label:string,value:unknown) => { if(value == null || typeof value === 'string') fields.push({path,label,value:typeof value==='string'?value:''}); };
  add('businessName','Business name',content.businessName); add('disclaimer','Demo disclaimer',content.disclaimer);
  const sections:Record<string,string[]>={contact:['email','phone','instagram'],hero:['eyebrow','title','description','cta'],about:['title','body'],closing:['title','body','cta']};
  for(const [section,keys] of Object.entries(sections)) {
    const raw=content[section]; if(raw != null && (typeof raw !== 'object' || Array.isArray(raw))) continue;
    const data=object(raw); for(const key of keys) add(`${section}.${key}`,`${section} · ${key}`,data[key]);
  }
  for(const section of ['services','highlights','process','faq','sections']) {
    const data=content[section]; if(!Array.isArray(data)) continue;
    data.slice(0,30).forEach((entry,index)=>{if(!entry || typeof entry!=='object' || Array.isArray(entry))return;const item=object(entry);const keys=section==='faq'?['question','answer']:['title','body'];for(const key of keys)add(`${section}.${index}.${key}`,`${section} ${index+1} · ${key}`,item[key]);});
  }
  const showcase=object(content.showcase); if(content.showcase && typeof content.showcase==='object' && !Array.isArray(content.showcase)) add('showcase.title','showcase · title',showcase.title);
  if(Array.isArray(showcase.items)) showcase.items.slice(0,30).forEach((entry,index)=>{if(!entry || typeof entry!=='object' || Array.isArray(entry))return;const item=object(entry);for(const key of ['title','subtitle','detail']) add(`showcase.items.${index}.${key}`,`showcase ${index+1} · ${key}`,item[key]);});
  return fields;
}

export default function OwnerDemoEditor({jobId,fingerprint,content,onSaved}:{jobId:string;fingerprint:string;content:unknown;onSaved:()=>Promise<void>}) {
  const fields=useMemo(()=>editableDemoFields(content),[content]);
  const [path,setPath]=useState(''),[value,setValue]=useState(''),[openedFingerprint,setOpenedFingerprint]=useState(''),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const choose=(next:string)=>{if(path && value !== (fields.find(f=>f.path===path)?.value || '') && !window.confirm('Discard your unsaved text?'))return;setPath(next);setValue(fields.find(f=>f.path===next)?.value || '');};
  const start=()=>{const first=fields[0];if(!first)return;setPath(first.path);setValue(first.value);setOpenedFingerprint(fingerprint);setError('');setOpen(true);};
  const save=async()=>{if(!window.confirm('Save this exact text? The demo changes and anyone with its existing public link may see the change immediately. Quality will be rechecked and the owner checklist cleared. This does not send a message or approve sharing.'))return;setBusy(true);setError('');let saved=false;try{const response=await fetch('/api/demo-jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'qa-edit',jobId,fingerprint:openedFingerprint,path,value,confirm:true})});const result=await response.json();if(!response.ok || !result?.success)throw new Error(result?.error||'Could not save the text.');saved=true;await onSaved();setOpen(false);}catch(e){setError(saved?'Text saved but refresh failed. Reload before editing again.':e instanceof Error?e.message:'Could not save the text.');if(saved)setOpen(false);}finally{setBusy(false);}};
  return <section className="mt-3 border-t border-[var(--border)] pt-3" aria-label="Edit demo text">
    <h4 className="font-bold">Owner text editor</h4><p className="mt-1 text-[var(--text-secondary)]">Change supported demo text even when no issue was flagged. Existing public preview links may show saved changes immediately. Enter confirmed wording; sample labels remain and checks do not verify facts.</p>
    {error && <p role="alert" className="mt-2 text-red-500">{error}</p>}
    {!open ? <button type="button" disabled={!fields.length || !fingerprint} onClick={start} className="mt-2 font-bold text-[var(--accent)] disabled:opacity-50">Choose a field to edit</button> : <div className="mt-2 space-y-2">
      <label className="block">Field <select value={path} onChange={e=>choose(e.target.value)} disabled={busy} className="neo-in max-w-full rounded-lg p-2">{fields.map(field=><option key={field.path} value={field.path}>{field.label}</option>)}</select></label>
      <label className="block">Exact replacement text<textarea value={value} onChange={e=>setValue(e.target.value)} maxLength={4000} rows={4} disabled={busy} className="mt-1 w-full neo-in rounded-xl p-2 text-[var(--text-primary)]" /></label>
      <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={()=>void save()} className="btn-neumorph px-3 py-2 disabled:opacity-50">{busy?'Saving...':'Save owner text'}</button><button type="button" disabled={busy} onClick={()=>{if(value !== (fields.find(f=>f.path===path)?.value || '') && !window.confirm('Discard your unsaved text?'))return;setOpen(false);}} className="btn-neumorph px-3 py-2">Cancel</button></div>
    </div>}
  </section>;
}
