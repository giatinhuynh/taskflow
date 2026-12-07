# Saved filters

Our team keeps typing the same filters into `GET /tasks`: "everything in
Support", "high priority work that is not done", "the tasks I meant to finish
last week". We would like to save a filter once and reuse it with a name.

I have not thought this through yet, so please help me pin it down. Here are
the questions I keep going back and forth on:

- Are saved filters personal to the person who created them, or shared with the
  whole team? I lean towards shared, but I can see arguments both ways.
- Where do they live? Do they need their own storage, or can they be derived
  from the task list?
- Do filters get names, ids, or both? What do we do with two filters that have
  the same name?
- Can I share a filter with a teammate, or send them a link to it?
- How does a client apply a saved filter — a new query parameter on
  `GET /tasks`, or a separate endpoint?
- What happens when a saved filter points at a project that has been deleted?

I do not need everything at once. Please propose a design first, call out the
trade-offs and the questions you cannot answer from this brief, and then pick
one slice we can build and test end to end.
