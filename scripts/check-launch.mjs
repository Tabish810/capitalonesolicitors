import fs from 'node:fs';
const approval=JSON.parse(fs.readFileSync('audit/client-approval.json','utf8'));
const pending=approval.requiredApprovals.filter(a=>!a.approved);
if(pending.length){console.error('NOT LAUNCH-READY. Pending client approvals:\n'+pending.map(a=>'- '+a.id+': '+a.required).join('\n'));process.exitCode=1;}else console.log('Recorded client approvals complete. Re-run final host QA and register verification before publication.');
