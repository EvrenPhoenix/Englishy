import { TASKS, type TaskName } from "../../../worker/tasks";

/**
 * The end of a chat that the Worker reads for this AI task (TASKS in worker/tasks.ts): it keeps only the latest
 * historyMessages anyway, and its schema refuses more than 40 messages, so a long chat sends just this part.
 */
export function recentMessages<T>(task: TaskName, messages: T[]): T[] {
  return messages.slice(-TASKS[task].historyMessages);
}
