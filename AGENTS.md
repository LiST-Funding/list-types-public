# Agent instructions — list-types-public

## GatewAI behavior reference

This repo holds types shared by the server, the Angular client and the workers, so a change here can change behavior in all of them. How GatewAI behaves end to end is documented in one shared reference in WorkflowServer:
[`docs/behavior/README.md`](https://github.com/LiST-Funding/WorkflowServer/blob/development/docs/behavior/README.md).

Before changing behavior that users or other GatewAI components can notice, read the matching
feature page. If you change that behavior, open or update a docs PR in WorkflowServer and link the
two PRs both ways (rules: `docs/behavior/keeping-current.md` there). When the code and the page
disagree, report the discrepancy instead of picking one. Setup and maintenance of this repo stay
here.
