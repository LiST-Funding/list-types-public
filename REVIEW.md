# REVIEW.md

Review guidance for list-types-public.

## Behavior changes need docs (blocking)

GatewAI's product behavior is documented in one shared reference:
[`WorkflowServer/docs/behavior/`](https://github.com/LiST-Funding/WorkflowServer/blob/development/docs/behavior/README.md).
Full rules: [`keeping-current.md`](https://github.com/LiST-Funding/WorkflowServer/blob/development/docs/behavior/keeping-current.md).

- **Judge the diff yourself.** Decide whether it changes behavior even if the author ticked "no
  behavior change". Behavior means: UI text, what is shown or hidden, form validation, route guards,
  request validation, permission and access checks, query filters that decide what a user sees,
  status values and transitions, user-visible errors, retries and duplicate handling, tenant
  settings and flag defaults, and payloads sent to integrations (PCC, eFax, source systems).
- **Blocking** when the diff changes behavior and the matching `docs/behavior/` page is not updated
  in this PR or in a linked WorkflowServer docs PR, when the docs update does not match the code, or
  when an intended product rule changed without a linked Product approval.
- **Cite three things:** the changed code (`path:line`), the documented rule (page + heading), and
  the regression test that covers it, or say that none does.
- **Non-blocking** when the docs are right but no test covers the rule.
- A fix that brings code in line with what the docs already say is not blocking; say which rule.
- Use synthetic values in findings. Never quote PHI.
