import { statuses, type Task } from "@/services/tasks";
import s from "./Workspace.module.css";

export function TaskStatus({ status }: { status: Task["status"] }) {
  return (
    <span className={`${s.status} ${s[status]}`}>
      <i aria-hidden="true" />
      {statuses[status]}
    </span>
  );
}
