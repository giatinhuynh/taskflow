# Comments on tasks

When someone picks up a task, the context lives in chat threads and people's
heads. Half our questions are "why is this blocked?" or "did anyone already try
X?", and the answer is usually buried somewhere we cannot find.

I would like people to leave short comments on a task, so the history of a
piece of work sits next to the work itself.

What I have in mind:

- Anyone can add a comment to a task: a short piece of text and who wrote it.
- Reading a task's comments shows them oldest first.
- A comment cannot be empty, and it should not be an essay either.
- Comments belong to their task. If the task id does not exist, say so.

Things I have not decided:

- Can people edit or delete their own comments?
- Do comments show up when you fetch the task itself, or only from their own
  endpoint?
- Should a done task still accept comments?

Please propose the smallest version we can ship and test end to end, and list
what you would leave for later.
