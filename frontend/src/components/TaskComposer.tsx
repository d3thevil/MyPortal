import { useRef, useState, type FormEvent } from "react";
import { Alert, Button, Switch } from "@mui/material";
import Check from "@mui/icons-material/CheckRounded";
import { authError } from "@/services/auth";
import {
  priorities,
  statuses,
  saveTask,
  type TaskInput,
  type Task,
} from "@/services/tasks";
import s from "./TaskComposer.module.css";

function localDate(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function TaskComposer({
  onSaved,
  initiallyOpen = false,
  task,
  onCancel,
  onSaving,
}: {
  task?: Task;
  onCancel?: () => void;
  onSaving?: (saving: boolean) => void;
  onSaved: (keepAdding: boolean) => void;
  initiallyOpen?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [again, setAgain] = useState(false);
  const [title, setTitle] = useState(task?.title ?? "");
  const [date, setDate] = useState(task?.dueDate?.slice(0, 10) ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  function reset(keepAdding: boolean) {
    setTitle(task?.title ?? "");
    setDate(task?.dueDate?.slice(0, 10) ?? "");
    setError("");
    setAgain(keepAdding);

    setRevision((n) => n + 1);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!title.trim()) {
      input.current?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    setPending(true);
    onSaving?.(true);
    setError("");
    try {
      await saveTask(
        {
          title: title.trim(),
          description: String(data.get("description") ?? ""),
          priority: (data.get("priority") ?? "medium") as TaskInput["priority"],
          status: (data.get("status") ?? "pending") as TaskInput["status"],
          dueDate: date || null,
        },
        task?._id,
      );
      if (!task) reset(again);
      onSaved(again);
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setPending(false);
      onSaving?.(false);
    }
  }
  return (
    <form
      className={s.form}
      aria-label={task ? "Edit task" : "New task"}
      onSubmit={submit}
      aria-busy={pending}
    >
      {!task && (
        <div className={s.art} aria-hidden="true">
          <b>+</b>
        </div>
      )}
      <fieldset
        key={revision}
        disabled={pending}
        className={revision > 0 ? s.refreshed : undefined}
      >
        <div className={s.head}>
          <h2 id={task ? "task-dialog-title" : undefined}>
            {task ? "Edit task" : "Add a New Task"}
          </h2>
          <button type="button" onClick={() => reset(false)}>
            {task ? "Revert" : "Reset"}
          </button>
        </div>
        <label>
          Title *
          <input
            required
            ref={input}
            name="title"
            aria-label="Task title"
            placeholder="Enter task title…"
            autoFocus={revision === 0 ? initiallyOpen : again}
            value={title}
            maxLength={150}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          Priority
          <select name="priority" defaultValue={task?.priority ?? "medium"}>
            {Object.entries(priorities).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <div>
          <label>
            Due date
            <input
              type="date"
              min="0001-01-01"
              max="9999-12-31"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <div className={s.shortcuts}>
            {["Today", "Tomorrow", "Clear"].map((v, i) => (
              <button
                key={v}
                type="button"
                onClick={() => setDate(i === 2 ? "" : localDate(i))}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <label>
          Status
          <select name="status" defaultValue={task?.status ?? "pending"}>
            {Object.entries(statuses).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className={s.notes}>
          Notes (Optional)
          <textarea
            rows={task ? 3 : 1}
            name="description"
            aria-label="Notes"
            maxLength={4000}
            defaultValue={task?.description}
            placeholder="Add any notes…"
          />
        </label>
        {error && (
          <Alert className={s.notes} severity="error">
            {error}
          </Alert>
        )}
        <div className={s.footer}>
          {!task && (
            <label>
              <Switch
                checked={again}
                onChange={(e) => setAgain(e.target.checked)}
              />
              Keep adding tasks
            </label>
          )}
          <Button type="button" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!title.trim()}
            loading={pending}
            startIcon={<Check />}
          >
            {task ? "Save changes" : "Add Task"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
