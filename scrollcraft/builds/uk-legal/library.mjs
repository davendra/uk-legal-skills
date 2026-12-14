// Each row names the skill, the material to supply and the result to inspect.
export const areas=[
['Contracts','Files','#295990','From the first draft to the next renewal',[
['first-read','A draft, your role and the decision you face','A short list of urgent issues, missing schedules and questions for the other side.'],
['review','The agreement, schedules and your priorities','A clause map, risk findings and proposed changes from five specialist roles.'],
['compare','The earlier and later drafts, clearly labelled','A list of additions, deletions and altered terms, with their effect on each party.'],
['risks','The agreement and the losses you are worried about','A ranked list of exposures with clause references and assumptions behind any figures.'],
['missing','The draft and a list of protections you expect','A gap list with suggested clauses for a solicitor to check.'],
['plain','A difficult passage and the intended reader','A plain English explanation of who must do what and what triggers each duty.'],
['negotiate','The disputed wording, your preferred outcome and fallback','Replacement wording, negotiating points and an email draft.'],
['benchmark','A contract and any credible comparison data','A comparison with your reference terms, flagging gaps in the evidence.'],
['obligations','The signed agreement, amendments and relevant dates','A tracker of duties, owners, notice windows and evidence of performance.']]],
['Drafting','PenTool','#a36827','Turn an instruction into a first draft',[
['nda','Who is sharing information, for what purpose and for how long','A draft confidentiality agreement with the choices that need agreement highlighted.'],
['terms','How the service works, who buys it and how payments work','Draft terms covering the customer journey, cancellation and responsibility.'],
['privacy','A list of data collected, recipients, purposes and retention periods','A draft privacy notice with unanswered questions about the data flows.'],
['agreement','Parties, deliverables, fees and exit arrangements','A first draft with unresolved terms marked for discussion.'],
['report-pdf','A finished review and the intended audience','A formatted report where the host supports export. Check the saved file and page breaks.']]],
['Work & hiring','BriefcaseBusiness','#16756f','Check the working relationship',[
['employment','Contract, handbook, work location and start date','A four-part review of terms, rights, equality and obligations.'],
['freelancer','The proposed engagement and details of the actual work','A review of scope, payment, ownership and the practical working arrangements.'],
['ir35','The engagement terms, supply chain and actual working practices','A comparison of the written terms and day-to-day practice, with open status questions.'],
['immigration','An anonymised timeline, route and relevant employer records','A dated evidence checklist with urgent questions for a qualified adviser.']]],
['Companies','Landmark','#685199','Organise a board meeting or transaction',[
['corporate','Articles, resolutions, registers and the proposed decision','A combined governance review, document findings and liability register.'],
['due-diligence','A document index and the proposed deal structure','An organised list of material risks, missing records and follow-up requests.'],
['board-pack','Meeting agenda, papers and decisions sought','A board pack separating background, decisions and proposed actions.'],
['shareholder-dispute','Articles, shareholder agreement, ownership and voting records','A comparison of decision rights and evidence of deadlock or exclusion.'],
['insolvency','Recent demands, cash position and key dates','A chronology of creditor pressure and urgent issues for a restructuring specialist.'],
['regulatory-calendar','Company profile, reporting dates and known regulators','A calendar of tasks, owners and dates that need confirmation.']]],
['Compliance','ShieldCheck','#ae5343','Find the evidence behind a policy',[
['compliance','The policy, process records and requirements being checked','An audit of documented controls, evidence gaps and corrective actions.'],
['ai-compliance','What the system decides, who is affected and review records','An assessment of oversight, data handling and evidence of human checks.'],
['aml','A redacted customer file and risk assessment','A gap review of due diligence, ownership information and escalation points.'],
['gdpr','Processing records, contracts and the path personal data takes','A map of responsibilities, data flows and gaps in the recorded safeguards.'],
['consumer','The offer, checkout wording, refund policy and actual process','A review of what customers are told at each stage and where evidence is missing.'],
['esg','Public claims, supplier policies and supporting records','A comparison of claims with evidence and outstanding supplier questions.'],
['pre-launch','Feature brief, audiences, launch date and screenshots','A checklist of launch decisions, unresolved risks and points needing specialist input.'],
['ip','Creation history, assignments, licences and proposed use','A map of ownership, permitted uses and gaps in the chain of title.']]],
['Disputes','Scale','#3d6c9f','Prepare the file and check urgent dates',[
['dispute','The correspondence, dates, parties and preferred outcome','A chronology, competing accounts and options for resolving the dispute.'],
['debt','Invoices, payment terms, reminders and objections','A reconciliation of what is claimed, paid or disputed and the missing proof.'],
['commercial-litigation','Pleadings, notices and a timeline of service','A claim or defence outline, evidence gaps and urgent procedural questions.'],
['judicial-review','The public decision, date received, reasons and correspondence','An urgent screening of timing, alternative routes and points for specialist advice.'],
['court-bundle','The court directions, available documents and hearing details','A draft index, pagination plan and checks for missing or duplicate exhibits.'],
['costs','Retainers, funding proposals, budgets and insurance details','A comparison of fee assumptions and potential exposure under each option.'],
['matter-brief','The latest file, open actions and prior reviews','A handover note separating agreed facts, disputed points and deadlines.']]],
['Property & family','House','#527240','Make sense of personal and property records',[
['property','The property location, transaction type and relevant deeds or lease','A summary of restrictions, repair responsibilities and missing documents.'],
['tenancy','The address jurisdiction, agreement, notices and occupation date','A review of dates, terms, deposits and questions about the applicable regime.'],
['construction','Contract, programme, payment applications and notices','A project timeline highlighting payment, delay and defect issues.'],
['family','A safe, redacted timeline of relationships, arrangements and concerns','A triage of urgent concerns and questions about children, property or finances.'],
['wills','A draft will, broad asset list and family circumstances','A checklist of unclear instructions and issues for the drafting solicitor.'],
['probate','Estate inventory, available will and administration records','An administration plan with missing records and responsibilities identified.']]],
['Research','BookOpen','#825070','Follow a claim back to its source',[
['caselaw','An issue, citation, parties or statutory provision','Candidate judgments and citation details to check against the primary text.'],
['legislation-tracker','A statutory reference, territory and relevant date','A dated check of amendments, commencement and unresolved currency questions.'],
['fetch-samples','A document type and preferred public source','A catalogue of examples with provenance and reuse details where available.']]]
]
export const teams=[
 ['review','Contract','IT services agreement','Contract Safety Score',[
 ['clauses','Clause analysis','ListTree',20,'Identifies the purpose of each clause and follows cross-references.','Clause 3.4 sets payment timing. Clause 3.6 deals with suspension, so the two provisions need reading together.'],
 ['risks','Risk assessment','ShieldAlert',25,'Ranks potential harm and explains who carries it.','If invoice approval still takes 60 days, the new 30-day window leaves a potential 30-day delay.'],
 ['compliance','Compliance','Landmark',20,'Checks which rules may apply and what needs verification.','Confirm the parties’ status and the relevant date before drawing conclusions about late-payment interest.'],
 ['terms','Terms & obligations','CalendarClock',15,'Extracts responsibilities, trigger events and time limits.','The revised deadline runs from the invoice date. The accounts team needs that date in its tracker.'],
 ['recommendations','Recommendations','PenLine',20,'Turns findings into proposed wording and priorities.','Consider asking for the clock to start on receipt of a valid invoice and define the process for disputed amounts.']]],
 ['employment','Employment','Employment agreement','Employment Review Score',[
 ['employment-contract','Contract terms','FileText',25,'Compares the contract with the offer and supporting policies.','The offer says two office days. The draft contract says five. Ask which commitment is intended.'],
 ['employment-rights','Statutory rights','Scale',25,'Tests stated rights against the relevant dates and working arrangements.','A reference to holiday in the handbook is incomplete without the version applying on the start date.'],
 ['employment-discrimination','Equality review','Users',25,'Looks for unequal effects and evidence behind workplace policies.','Check how the attendance policy handles adjustment requests and who considers exceptions.'],
 ['employment-obligations','Obligations & dates','CalendarDays',25,'Maps responsibilities and key events for both sides.','The probation review is due after three months. Identify who must arrange it and what happens if it is delayed.']]],
 ['corporate','Corporate','Board papers','Corporate Compliance Score',[
 ['corporate-compliance','Governance checks','Landmark',35,'Checks the record of decisions, approvals and filings.','The minutes mention a director’s interest. Ask for the record of how the board handled it.'],
 ['corporate-documents','Document analysis','Files',35,'Reads the governing documents together and identifies omissions.','The resolution cites amended articles, but the pack only contains the earlier version.'],
 ['corporate-risk','Risk & liability','ShieldAlert',30,'Separates company exposure from issues affecting individuals.','The loan papers refer to a personal guarantee. Identify the proposed guarantor and obtain the separate instrument.']]]
]
