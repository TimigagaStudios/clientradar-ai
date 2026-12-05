// Deterministic draft prompts. Nothing is sent, stored or posted by this helper.
export function contentDrafts(topic: string, audience: string) {
  const subject=topic.trim().replace(/\s+/g,' ').slice(0,120);
  const readers=audience.trim().replace(/\s+/g,' ').slice(0,120);
  if(!subject) return [];
  const audienceLine=readers?`Audience: ${readers}\n`:'';
  return [
   {name:'Helpful tip',text:`${audienceLine}Topic: ${subject}\n\n[Add one accurate, useful tip in your own words.]\n\n[Add a suitable call to action, if appropriate.]`},
   {name:'Behind the scenes',text:`${audienceLine}Topic: ${subject}\n\n[Describe a real part of the process you have permission to share.]\n\n[Add a photo only if you have the rights to use it.]`},
   {name:'Conversation starter',text:`${audienceLine}Topic: ${subject}\n\n[Ask your audience one relevant question.]\n\n[Review the wording and any claims before posting.]`},
   {name:'Project story',text:`${audienceLine}Topic: ${subject}\n\n[Describe a real project only with the client's permission.]\n\n[Include an outcome only if it is accurate and approved.]`},
  ];
}
