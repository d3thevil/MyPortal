import { useRef, useState, type FormEvent } from "react";
import { Alert, Button, Switch } from "@mui/material";
import ScheduleRounded from "@mui/icons-material/ScheduleRounded";
import PlayCircleOutlineRounded from "@mui/icons-material/PlayCircleOutlineRounded";
import CheckCircleOutlineRounded from "@mui/icons-material/CheckCircleOutlineRounded";
import NotesRounded from "@mui/icons-material/NotesRounded";
import Add from "@mui/icons-material/Add";
import EditOutlined from "@mui/icons-material/EditOutlined";
import ChecklistRounded from "@mui/icons-material/ChecklistRounded";
import EventOutlined from "@mui/icons-material/EventOutlined";
import { authError } from "@/services/auth";
import {
  priorities,
  statuses,
  saveTask,
  type TaskInput,
  type Task,
} from "@/services/tasks";
import s from "./TaskComposer.module.css";

const statusIcons = {
  pending: <ScheduleRounded />,
  in_progress: <PlayCircleOutlineRounded />,
  completed: <CheckCircleOutlineRounded />,
};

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
  onSaved: () => void;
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
      onSaved();
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setPending(false);
      onSaving?.(false);
    }
  }
  return (
    <form
      aria-label={task ? "Edit task" : "New task"}
      aria-busy={pending}
      data-ready={Boolean(title.trim())}
      className={s.composer}
      onSubmit={submit}
    >
      <div className={s.heading}>
        <span className={s.badge} aria-hidden="true">
          {task ? <EditOutlined /> : <ChecklistRounded />}
        </span>
        <div>
          <h2 id={task ? "task-dialog-title" : undefined}>
            {task ? "Edit task" : "New task"}
          </h2>
          <p>
            {task
              ? "Update the details or reschedule."
              : "Only a title is required."}
          </p>
        </div>
        <Button type="button" disabled={pending} onClick={() => reset(false)}>
          {task ? "Revert" : "Reset"}
        </Button>
      </div>
      <div className={s.entry}>
        <input
          key={revision}
          autoFocus={revision === 0 ? initiallyOpen : again}
          required
          ref={input}
          name="title"
          aria-label="Task title"
          placeholder="What needs doing?"
          value={title}
          maxLength={150}
          disabled={pending}
          onChange={(e) => setTitle(e.target.value)}
        />
        <small>{title.length}/150</small>
      </div>
      <div key={revision} className={s.options}>
        <div className={s.plan}>
          <div>
            <div className={s.label}>
              <EventOutlined fontSize="small" />
              Due date
            </div>
            <div className={s.dates}>
              {["Today", "Tomorrow"].map((label, i) => (
                <button
                  type="button"
                  key={label}
                  disabled={pending}
                  aria-pressed={date === localDate(i)}
                  onClick={() => setDate(localDate(i))}
                >
                  {label}
                </button>
              ))}
              <input
                type="date"
                aria-label="Due date"
                min="0001-01-01"
                max="9999-12-31"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={pending}
              />
              <button
                type="button"
                disabled={!date || pending}
                onClick={() => setDate("")}
              >
                Clear
              </button>
            </div>
          </div>
          <div>
            <fieldset disabled={pending}>
              <legend>Priority</legend>
              <div className={s.choices}>
                {Object.entries(priorities).map(([key, label]) => (
                  <label key={key}>
                    <input
                      type="radio"
                      name="priority"
                      value={key}
                      defaultChecked={key === (task?.priority ?? "medium")}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
        <div className={s.more}>
          <label className={s.notes}>
            <span className={s.label}>
              <NotesRounded fontSize="small" /> Notes <small>Optional</small>
            </span>
            <textarea
              name="description"
              defaultValue={task?.description}
              aria-label="Notes"
              placeholder="Add a link, reminder, or next step…"
              maxLength={4000}
              disabled={pending}
              rows={2}
            />
          </label>
          <fieldset className={s.status} disabled={pending}>
            <legend>{task ? "Status" : "Starting status"}</legend>
            <div>
              {Object.entries(statuses).map(([key, label]) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="status"
                    value={key}
                    defaultChecked={key === (task?.status ?? "pending")}
                  />
                  <span>
                    {statusIcons[key as keyof typeof statusIcons]}
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        {error && <Alert severity="error">{error}</Alert>}
        <div className={s.footer}>
          {task ? (
            <Button
              type="button"
              variant="outlined"
              disabled={pending}
              onClick={onCancel}
            >
              Cancel
            </Button>
          ) : (
            <label>
              <Switch
                checked={again}
                disabled={pending}
                onChange={(e) => setAgain(e.target.checked)}
              />
              Keep adding tasks
            </label>
          )}
          <Button
            type="submit"
            variant="contained"
            loading={pending}
            startIcon={task ? <CheckCircleOutlineRounded /> : <Add />}
            disabled={!title.trim()}
          >
            {task ? "Save changes" : "Add task"}
          </Button>
        </div>
      </div>
    </form>
  );
}
