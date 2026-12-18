# Programme agent configuration register

Verified on 12 December 2026 for WP00-T01. Four programme agents report to the Engineering Lead (Programme), who reports to the human Product Owner. QA has an independent escalation path to the Product Owner. Qualified VCE teachers independently review educational evidence.

| Programme role | Standing remit | WP00 responsibility | Verification evidence |
| --- | --- | --- | --- |
| Engineering Lead (Programme) | LEAD owns architecture, requirements, risk and delivery governance. | Own T01 and T02, coordinate the shared review PR and assemble the G0 decision pack in T04. | PASS for the assigned workspace smoke test and the T01 assignment. |
| VCE Assessment & Mathematics Engineer | ASSESS defines criterion evidence, mark dependencies, valid alternatives and source provenance. | Provide assessment evidence and scope input through the existing WP00 tasks. | PASS for configured role, reporting line and shared instructions. NOT RUN for live execution. |
| UI/UX Design Engineer | DESIGN owns student workflow evidence, mathematical input, accessible interaction and review-state design. | Provide design evidence and scope input through the existing WP00 tasks. | PASS for configured role, reporting line and shared instructions. NOT RUN for live execution. |
| Developer | DEV extends the existing architecture within approved requirements and owns implementation evidence. | Support repository inventory when assigned and available. | PASS for configured role, reporting line and shared instructions. A previous CLI run succeeded after earlier failures. NOT RUN for a project-scoped WP00 task. |
| QA Engineer | QA owns independent verification, benchmark evidence and the release recommendation. | Own T03 and report the evidence and open defects independently. | PASS for configured role, reporting line and shared instructions. Historical execution records exist. NOT RUN for a project-scoped WP00 task. |

The programme agents use managed `AGENTS.md` instructions with the same product objective, gate sequence, working agreement and permanent controls. Each file defines the role-specific remit, outputs, authority and limits. The CLI adapter is configured for all five roles, with approval and sandbox bypass disabled and scheduled heartbeats off. Only the Programme Lead has demonstrated the assigned project workspace in this verification. The legacy Engineering Lead is a paused historical entry excluded from the five programme roles.

Paperclip holds the exact instruction fingerprints, diagnostic run references, current availability, usage snapshot and publication access evidence. See the [WP00 operating policy](programme-operating-policy.md) for assignment, approval and publication controls.
