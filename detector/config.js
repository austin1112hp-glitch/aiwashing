/* Decision vocabulary. No research examples, company registry or external lookups. */
(function (root) {
'use strict';
const config = {
  version:'scope-rules-2.0.0', framework:'mechanisms-1.0', confidence:'evidence-1.0',
  rubric:'directory-2', limits:{characters:4000, sources:20, units:40, passages:60},
  factors:['Gap','Stakes','Reach','Omission'], caps:[50,20,15,15],
  sourceTypes:['official','test','customer','report','issuer'],
  labels:{supported:'Supported within scope',contradicted:'Contradicted within scope',
    mixed:'Mixed evidence',insufficient:'Insufficient evidence',none:'No testable AI claim'}
};
// code -> existing policy family, name, evidence request, intervention, cost or trade-off
const table = {
 absent:['use','Absent AI function','A deployment record linking model inputs to this task.',
   'The operator could retain a sample of model calls tied to completed tasks. An auditor could reconcile outputs with logs.',
   'Logs cost storage and can expose customer data.'],
 rules:['use','Rules described as learning','A workflow trace distinguishing learned predictions from fixed rules.',
   'The vendor could identify each rules-only step. Reviewers could replay a sample and check which component ran.',
   'Detailed rules can be commercially sensitive.'],
 integration:['use','Overstated integration','Usage logs by feature, customer group and version.',
   'Product teams could identify which workflows actually call a model. A buyer could test those paths on the sold tier.',
   'Checking each version takes time and can delay releases.'],
 autonomy:['automation','Overstated autonomy','A complete workflow including approvals, interventions and exceptions.',
   'The supplier could state which decisions still need approval. A reviewer could sample final sign-offs.',
   'Audits can add delays to genuine exceptions.'],
 hidden:['human','Undisclosed manual delivery','Task logs counting remote operators as well as onsite staff.',
   'The operator could count staff touches per completed job. An auditor could reconcile redacted logs with staffing records.',
   'Excessive logging can create worker surveillance.'],
 rate:['performance','Overstated performance','Like-for-like results with the metric, denominator, population, uncertainty and test conditions.',
   'Advertisers could publish a test sheet by version and population. A reviewer could repeat the advertised task.',
   'Repeated representative testing is expensive and sample data may be sensitive.'],
 selection:['validation','Selective testing','The full prespecified test set and all runs, including failures.',
   'Test owners could register inclusion rules and report excluded runs. An independent reviewer could compare the ledger with the public result.',
   'Record retention adds cost and may reveal test items.'],
 ownership:['provenance','Misattributed technology','Component ownership, licences and development records for the same layer.',
   'Vendors could separate licensed models from their own application code. A confidential reviewer could inspect contracts.',
   'Supplier agreements may limit public disclosure.'],
 rollout:['availability','Overstated availability','Dated release notes and access on the advertised tier, device and market.',
   'Sellers could label release state at checkout. A buyer could test a dated production account against the offer.',
   'Frequent rollouts make lists expensive to maintain.'],
 benefit:['returns','Overstated benefit','A comparable baseline, absolute and net outcomes, time horizon and representative users.',
   'Promoters could distinguish forecasts from realized outcomes. A reviewer could reconcile a sample against invoices, hours or net transactions.',
   'Reconciliation can expose commercially sensitive information.'],
 professional:['expertise','Misrepresented professional capability','The actual professional task, required credentials and a matched specialist evaluation.',
   'The service owner could disclose who makes the final determination. A qualified reviewer could trace decisions and credentials.',
   'Expert review can be scarce and costly.'],
 omission:['disclosure','Missing operational condition','The original offer and a required condition demonstrably absent from that offer.',
   'The seller could show essential conditions next to the promise. Reviewers could check archived offers on the purchase device.',
   'Excess notices can obscure important limitations.'],
 demo:['validation','Demonstration presented as deployment','Production access records and the unedited demonstration workflow.',
   'Presenters could label simulated, sped-up or staged steps. Reviewers could repeat the demonstration on the shipping build.',
   'Capturing demonstrations can expose test data.'],
 comparison:['validation','Misleading comparison','Matched tasks, controls, evaluator and the full comparison group.',
   'Benchmark owners could name the comparator, settings and endpoint. A reviewer could replicate the paired runs.',
   'Maintaining comparable versions increases testing cost.'],
 safety:['safety','Overstated protection','Failure cases, hazard definitions and independent safety tests in the intended setting.',
   'Providers could disclose residual failure modes. Qualified reviewers could replay representative exceptions under controlled conditions.',
   'Safety testing requires expertise and safeguards against harm.']
};
const policies=Object.fromEntries(Object.entries(table).map(([id,[family,title,request,proposal,cost]])=>
  [id,Object.freeze({id,family,title,request,proposal,cost})]));
for (const value of Object.values(config)) if(typeof value==='object') Object.freeze(value);
root.DetectorRules={config:Object.freeze(config),policies:Object.freeze(policies)};
})(globalThis);
