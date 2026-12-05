// Limited local heuristics, not fact verification, a security scanner or approval.
export function reviewWorkspaceRequest(title: string, detail: string, kind: string): string[] {
 const text=`${title}\n${detail}`;const out:string[]=[];
 if(detail.trim().length<35)out.push('The details are brief. Consider adding the exact change and where it belongs.');
 if(/\b(password|passcode|secret|api[ -]?key|token|bank account|card number|medical record)\b/i.test(text))out.push('Possible sensitive information mentioned. Do not store credentials, payment or medical details here; remove any sensitive data.');
 if(/\b(guarantee[ds]?|\d{1,3}\s*%\s*off|\d+\s*(?:days?|hours?)\b|only\s+\d+\s+(?:spots|slots))\b/i.test(text))out.push('Check any guarantee, deadline, discount or scarcity claim against approved facts.');
 if(kind==='visual')out.push('Confirm that any proposed images or assets have permission for their intended use.');
 if(kind==='contact')out.push('Verify contact information independently before applying a change.');
 return out;
}
