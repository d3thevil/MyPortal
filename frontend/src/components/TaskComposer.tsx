import { useRef, useState, type FormEvent } from "react";
import { Alert, Button, MenuItem, TextField } from "@mui/material";
import Add from "@mui/icons-material/Add";
import EventOutlined from "@mui/icons-material/EventOutlined";
import { authError } from "@/services/auth";
import {
  priorities,
  statuses,
  saveTask,
  type TaskInput,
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
}: {
  onSaved: () => void;
  initiallyOpen?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(initiallyOpen);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  function reset(again: boolean) {
    setTitle("");
    setDate("");
    setError("");
    setExpanded(again);
    setRevision((n) => n + 1);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!title.trim()) {
      input.current?.focus();
      setExpanded(true);
      return;
    }
    const data = new FormData(event.currentTarget);
    const again =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
      "again";
    setPending(true);
    setError("");
    try {
      await saveTask({
        title: title.trim(),
        description: String(data.get("description") ?? ""),
        priority: (data.get("priority") ?? "medium") as TaskInput["priority"],
        status: (data.get("status") ?? "pending") as TaskInput["status"],
        dueDate: date || null,
      });
      reset(again);
      onSaved();
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setPending(false);
    }
  }
  return (
    <form aria-label="New task" className={s.composer} onSubmit={submit}>
      <div className={s.entry}>
        <input
          key={revision}
          autoFocus={expanded}
          ref={input}
          name="title"
          aria-label="Task title"
          placeholder="What needs doing?"
          value={title}
          maxLength={150}
          disabled={pending}
          onFocus={() => setExpanded(true)}
          onChange={(e) => {
            setTitle(e.target.value);
            setExpanded(true);
          }}
        />
        <Button
          type="submit"
          variant="contained"
          loading={pending}
          startIcon={<Add />}
          disabled={expanded && !title.trim()}
        >
          Add task
        </Button>
      </div>
      {expanded && (
        <div key={revision} className={s.options}>
          {error && <Alert severity="error">{error}</Alert>}
          <textarea
            name="description"
            aria-label="Description"
            placeholder="Add notes or details (optional)"
            maxLength={4000}
            disabled={pending}
            rows={2}
          />
          <div className={s.plan}>
            <div>
              <div className={s.label}>
                <EventOutlined fontSize="small" />
                Due date
              </div>
              <div className={s.choices}>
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
                {date && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setDate("")}
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                type="date"
                aria-label="Due date"
                min="0001-01-01"
                max="9999-12-31"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={pending}
              />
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
                        defaultChecked={key === "medium"}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <TextField
                fullWidth
                select
                name="status"
                size="small"
                label="Status"
                defaultValue="pending"
                disabled={pending}
              >
                {Object.entries(statuses).map(([key, label]) => (
                  <MenuItem key={key} value={key}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            </div>
          </div>
          <div className={s.footer}>
            <Button
              type="button"
              disabled={pending}
              onClick={() => reset(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="outlined"
              value="again"
              disabled={pending || !title.trim()}
            >
              Add &amp; create another
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
