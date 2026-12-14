// Worked examples, editorial only. The website never submits a prompt.
export const routes=[
 ['Supplier contract','A supplier has sent a revised IT agreement. Can the client still meet the new payment terms?',[
 ['compare','Match clause 3.4 across both drafts. The payment period falls from 90 days to 30.','Send the two versions and the changed clause to the risk review.'],
 ['risks','The client’s approval cycle takes 45 days in this example. That leaves a 15-day gap under the revised terms.','Decide whether to shorten approvals or request a longer window.'],
 ['negotiate','Ask for a 45-day window and propose a process for disputed invoices.','Pass the proposed wording to the commercial owner and solicitor.'],
 ['obligations','Record the deadline from the signed version and name the accounts team as owner.','Keep the signed clause alongside the reminder so the team can check the trigger.']]],
 ['New hire','The offer letter promises two days in the office, but the contract says five. What should the recruit ask?',[
 ['first-read','Gather the offer, draft agreement and referenced hybrid working policy. Flag the policy if it is missing.','List the versions and dates before comparing the commitments.'],
 ['employment','Ask the four roles to check the terms, rights, equality implications and operational duties together.','Separate what the offer says from what the draft requires.'],
 ['plain','Explain whether the two-day arrangement is promised, discretionary or unclear in the supplied text.','Highlight any wording that leaves the working pattern open.'],
 ['negotiate','Draft a request for the employer to confirm the agreed pattern in the contract.','Check the final written terms with a solicitor before signing.']]],
 ['Board decision','A board is preparing to approve a loan. Does the pack contain enough evidence to make the decision?',[
 ['due-diligence','Inventory the loan terms, articles, proposed security and meeting papers. A guarantee appears in the index only.','Ask for the missing instrument and identify who might give the guarantee.'],
 ['corporate','Check the proposed approval against the current articles and the record of directors’ interests.','List unresolved approvals and documents for the company secretary.'],
 ['board-pack','Separate the decision sought from the evidence still missing. Label draft minutes as drafts.','Give directors the open questions alongside the proposed resolution.'],
 ['matter-brief','Summarise the outcome from the signed minutes once available. Keep unresolved actions separate.','Hand over owners, open items and supporting records for the next meeting.']]]
]
export function walkthrough({icon,arrow,skills}){
 const names=new Map(skills.map(c=>[c.id.slice(6),c.name]))
 return `<section class="walk section" id="workflows" data-sc-act="flow"><div class="wrap" data-switch>
 <h2>From question <i>to action.</i></h2>
 <p class="lead">Follow a fictional matter through four skills. At each step, you choose which findings to pass to the next skill.</p>
 <div class="tabs routes" role="group" aria-label="Example matter">${routes.map(([title],i)=>`<button data-tab aria-pressed="${!i}">${title}</button>`).join('')}</div>
 ${routes.map(([title,question,steps],i)=>`<div data-panel ${i?'hidden':''}>
 <h3>${question}</h3><ol class="steps">${steps.map(([id,task,handoff],j)=>`<li style="--n:${j}"><span>${j+1}</span><a href="/skills/${id}/">${names.get(id)} ${arrow}</a><p>${task}</p><p>${icon(j===3?'CheckCheck':'ArrowRight')}${handoff}</p></li>`).join('')}</ol></div>`).join('')}</div></section>`
}
