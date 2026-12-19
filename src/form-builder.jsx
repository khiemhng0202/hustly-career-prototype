import React, { useState } from "react";
import {
  Plus,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  ArrowLeft,
  Check,
  ExternalLink,
} from "lucide-react";
import {
  useApp,
  Button,
  Field,
  Choices,
  ImageUpload,
  Pill,
  Avatar,
} from "./ui.jsx";
import { FileUpload } from "./portfolio.jsx";
export const questionTypes = [
  "Short answer",
  "Paragraph",
  "Multiple choice",
  "Checkboxes",
  "Dropdown",
  "File upload",
  "Date",
  "Linear scale",
];
export const competitionCategories = [
  "Technology & Engineering",
  "Business & Economics",
  "Science & Research",
  "Policy, Law & Society",
  "Healthcare & Biotech",
  "Creativity & Media",
  "Sustainability & Environment",
  "Entrepreneurship & Innovation",
  "Education & Leadership",
];
export const technologySubcategories = [
  "AI & Machine Learning",
  "Software Development",
  "Data Science",
  "Cybersecurity",
  "Robotics & Hardware",
  "Blockchain & Web3",
  "Cloud & DevOps",
  "IoT & Embedded Systems",
];
export function persistDraft(form) {
  const current = {
    ...form,
    localDraftId: form.localDraftId || "current",
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem("hustly-draft", JSON.stringify(current));
    let entries = [];
    try {
      entries = JSON.parse(localStorage.getItem("hustly-drafts") || "[]");
    } catch {}
    entries = [
      current,
      ...entries.filter((d) => d.localDraftId !== current.localDraftId),
    ].slice(0, 20);
    localStorage.setItem("hustly-drafts", JSON.stringify(entries));
    return current;
  } catch {
    return null;
  }
}
export function DraftLibrary({ onSelect, close }) {
  const [entries, setEntries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hustly-drafts") || "[]");
    } catch {
      return [];
    }
  });
  return (
    <>
      <p>Drafts are saved on this device.</p>
      {entries.length ? (
        entries.map((d) => (
          <div className="draft-entry" key={d.localDraftId}>
            <div>
              <strong>{d.title || "Untitled competition"}</strong>
              <small>
                {d.updatedAt ? new Date(d.updatedAt).toLocaleString() : ""}
              </small>
            </div>
            <Button
              onClick={() => {
                onSelect(d);
                close();
              }}
            >
              Resume
            </Button>
            <button
              aria-label="Remove draft"
              onClick={() => {
                const remaining = entries.filter(
                  (e) => e.localDraftId !== d.localDraftId,
                );
                localStorage.setItem("hustly-drafts-trash", JSON.stringify(d));
                localStorage.setItem(
                  "hustly-drafts",
                  JSON.stringify(remaining),
                );
                setEntries(remaining);
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))
      ) : (
        <p>No saved drafts yet.</p>
      )}
      <Button
        onClick={() => {
          const item = JSON.parse(
            localStorage.getItem("hustly-drafts-trash") || "null",
          );
          if (item) {
            const next = [
              item,
              ...entries.filter((d) => d.localDraftId !== item.localDraftId),
            ];
            setEntries(next);
            localStorage.setItem("hustly-drafts", JSON.stringify(next));
          }
        }}
      >
        Restore last removed draft
      </Button>
    </>
  );
}
const descriptions = [
  "One line of text",
  "A longer written answer",
  "Pick one option",
  "Pick several options",
  "Pick one from a list",
  "CV, portfolio, slides",
  "A day on the calendar",
  "Rate from 1 to 5",
];
const groups = [
  [
    "team",
    "Your Team",
    "Team-level details, asked once alongside the team name.",
  ],
  [
    "member",
    "Team Members",
    "Asked of every member — only ask what their hustly profile doesn't already cover.",
  ],
  [
    "additional",
    "Additional Questions",
    "The competition questions, answered once for the team as a whole.",
  ],
];
export function validateRegistration(form) {
  if (form.registrationMode === "external") {
    try {
      return /^https?:$/.test(new URL(form.registrationUrl).protocol)
        ? ""
        : "Enter a valid registration URL";
    } catch {
      return "Enter a valid registration URL";
    }
  }
  const questions = form.registration || [];
  if (!questions.length)
    return "Add at least one question, or switch to an external link.";
  if (questions.some((q) => !q.label?.trim()))
    return "Every question needs a title.";
  if (
    questions.some(
      (q) =>
        ["Multiple choice", "Checkboxes", "Dropdown"].includes(q.type) &&
        !q.options?.some((o) => o.trim()),
    )
  )
    return "Add at least one option to each choice question.";
  return "";
}
export function ApplicationFormBuilder({ form, onChange, onReview, onBack }) {
  const { setModal } = useApp();
  const [adding, setAdding] = useState(null),
    [collapsed, setCollapsed] = useState([]);
  const questions = form.registration || [];
  const set = (key, value) => onChange({ ...form, [key]: value });
  const update = (id, values) =>
    set(
      "registration",
      questions.map((q) => (q.id === id ? { ...q, ...values } : q)),
    );
  const add = (step, type) => {
    set("registration", [
      ...questions,
      {
        id: crypto.randomUUID(),
        label: "",
        type,
        step,
        required: false,
        helper: "",
        options: ["", ""],
        scaleMin: 1,
        scaleMax: 5,
      },
    ]);
    setAdding(null);
  };
  const reorder = (id, direction) => {
    const next = [...questions],
      index = next.findIndex((q) => q.id === id),
      target = index + direction;
    if (
      target < 0 ||
      target >= next.length ||
      next[target].step !== next[index].step
    )
      return;
    [next[index], next[target]] = [next[target], next[index]];
    set("registration", next);
  };
  return (
    <div className="application-builder">
      <section className="builder-main">
        <h2>Application Form</h2>
        <p>
          {form.registrationMode === "external"
            ? "External link — applicants tap “Register” and go to your own form (Google Forms, Typeform…) in a new tab. Answers stay there — hustly won’t collect or track them."
            : "hustly form — applicants register right on hustly. Answers, team members and invites are collected here, in one place. Pick a template on the right or add questions below."}
        </p>
        {form.registrationMode === "external" ? (
          <>
            <Field label="Registration link">
              <input
                type="url"
                aria-label="Registration URL"
                placeholder="https://forms..."
                value={form.registrationUrl || ""}
                onChange={(e) => set("registrationUrl", e.target.value)}
              />
            </Field>
            <div className="panel external-features">
              <h3>You lose 12 features with an external link</h3>
              <p>Switch to the hustly form any time to get them all back.</p>
              <Button
                type="button"
                onClick={() => set("registrationMode", "hustly")}
              >
                Use hustly form
              </Button>
              {[
                "Overview",
                "Applicants & teams",
                "Team matching",
                "Submissions",
                "Advancing teams",
                "Announcements",
                "Team panorama",
                "Feedback",
                "Prizes & certificates",
                "Public event page",
                "Shared access",
                "More visibility",
              ].map((s) => (
                <div key={s}>
                  <Check size={15} />
                  {s}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {groups.map(([key, title, description], i) => (
              <div className="builder-group" key={key}>
                <div className="row-between">
                  <small>
                    STEP {i + 1} {i === 2 ? "· Optional" : ""}
                  </small>
                  <small>
                    {questions.filter((q) => (q.step || "team") === key).length}{" "}
                    questions
                  </small>
                </div>
                <h3>
                  {form.formTemplate === "Individual competition" &&
                  key === "team"
                    ? "About you"
                    : title}
                </h3>
                <p>
                  {description}{" "}
                  {key === "member" && (
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() =>
                        setModal({
                          type: "info",
                          title: "What hustly already collects",
                          body: "Profiles already contain name, university, location, domain and skills. The local demo uses the profile you can edit from Account.",
                        })
                      }
                    >
                      See what hustly already collects
                    </button>
                  )}
                </p>
                {key === "team" && (
                  <div className="default-team-card">
                    <strong>Team card</strong>
                    <span> · cover, team name, slogan</span>
                    <Pill>Default</Pill>
                    <small>Shown in the team pool</small>
                  </div>
                )}
                {questions
                  .filter((q) => (q.step || "team") === key)
                  .map((q) => (
                    <div className="question-editor" key={q.id}>
                      <div className="question-editor-top">
                        <span>⠿</span>
                        <div>
                          <button
                            type="button"
                            aria-label="Move question up"
                            onClick={() => reorder(q.id, -1)}
                          >
                            <ChevronUp size={16} />
                          </button>
                          <button
                            type="button"
                            aria-label="Move question down"
                            onClick={() => reorder(q.id, 1)}
                          >
                            <ChevronDown size={16} />
                          </button>
                          <Button
                            type="button"
                            onClick={() =>
                              setCollapsed(
                                collapsed.includes(q.id)
                                  ? collapsed.filter((id) => id !== q.id)
                                  : [...collapsed, q.id],
                              )
                            }
                          >
                            {collapsed.includes(q.id) ? "Expand" : "Collapse"}
                          </Button>
                        </div>
                      </div>
                      <div className="question-title-row">
                        <input
                          aria-label="Edit question"
                          placeholder="Question"
                          maxLength={255}
                          value={q.label}
                          onChange={(e) =>
                            update(q.id, { label: e.target.value })
                          }
                        />
                        <select
                          aria-label="Answer type"
                          value={q.type}
                          onChange={(e) =>
                            update(q.id, { type: e.target.value })
                          }
                        >
                          {questionTypes.map((type) => (
                            <option key={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      {!collapsed.includes(q.id) && (
                        <>
                          <input
                            className="helper-text"
                            aria-label="Helper text"
                            placeholder="Helper text (optional)"
                            value={q.helper || ""}
                            onChange={(e) =>
                              update(q.id, { helper: e.target.value })
                            }
                          />
                          {[
                            "Multiple choice",
                            "Checkboxes",
                            "Dropdown",
                          ].includes(q.type) ? (
                            <>
                              <div className="question-options">
                                {(q.options || []).map((option, j) => (
                                  <div key={j}>
                                    <span>
                                      {q.type === "Checkboxes"
                                        ? "□"
                                        : q.type === "Dropdown"
                                          ? j + 1 + "."
                                          : "○"}
                                    </span>
                                    <input
                                      aria-label={"Option " + (j + 1)}
                                      placeholder={"Option " + (j + 1)}
                                      value={option}
                                      onChange={(e) =>
                                        update(q.id, {
                                          options: q.options.map((v, k) =>
                                            k === j ? e.target.value : v,
                                          ),
                                        })
                                      }
                                    />
                                    <button
                                      type="button"
                                      aria-label="Remove option"
                                      onClick={() =>
                                        update(q.id, {
                                          options: q.options.filter(
                                            (_, k) => k !== j,
                                          ),
                                        })
                                      }
                                    >
                                      <XIcon />
                                    </button>
                                  </div>
                                ))}
                              </div>
                              <div className="row">
                                <button
                                  type="button"
                                  className="text-btn"
                                  onClick={() =>
                                    update(q.id, {
                                      options: [...(q.options || []), ""],
                                    })
                                  }
                                >
                                  Add option
                                </button>
                                <small>or</small>
                                <button
                                  type="button"
                                  className="text-btn"
                                  onClick={() =>
                                    update(q.id, {
                                      options: [...(q.options || []), "Other"],
                                    })
                                  }
                                >
                                  add “Other”
                                </button>
                              </div>
                            </>
                          ) : q.type === "File upload" ? (
                            <div className="file-question-settings">
                              <Field label="Allowed file types">
                                <select
                                  value={q.accept || ".pdf,.doc,.docx,.pptx"}
                                  onChange={(e) =>
                                    update(q.id, { accept: e.target.value })
                                  }
                                >
                                  <option value=".pdf,.doc,.docx,.pptx">
                                    Documents
                                  </option>
                                  <option value="image/*">Images</option>
                                  <option value=".pdf">PDF only</option>
                                </select>
                              </Field>
                              <small>
                                Maximum file size: 5 MB in this local
                                environment.
                              </small>
                            </div>
                          ) : q.type === "Linear scale" ? (
                            <div className="form-grid">
                              <Field
                                label="Scale from"
                                type="number"
                                min={0}
                                max={9}
                                value={q.scaleMin ?? 1}
                                onChange={(e) =>
                                  update(q.id, {
                                    scaleMin: Number(e.target.value),
                                  })
                                }
                              />
                              <Field
                                label="Scale to"
                                type="number"
                                min={2}
                                max={10}
                                value={q.scaleMax || 5}
                                onChange={(e) =>
                                  update(q.id, {
                                    scaleMax: Number(e.target.value),
                                  })
                                }
                              />
                            </div>
                          ) : (
                            <div className="question-answer-placeholder">
                              {q.type === "Paragraph"
                                ? "Long answer text"
                                : q.type === "Date"
                                  ? "dd/mm/yyyy"
                                  : "Short answer text"}
                            </div>
                          )}
                          <div className="question-image-control">
                            {q.image ? (
                              <div className="gallery-editor">
                                <div>
                                  <img src={q.image} alt="Question" />
                                  <button
                                    type="button"
                                    aria-label="Remove question image"
                                    onClick={() => update(q.id, { image: "" })}
                                  >
                                    <XIcon />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <ImageUpload
                                label="Question image"
                                onChange={(v) => update(q.id, { image: v })}
                              />
                            )}
                          </div>
                          <div className="question-editor-footer">
                            <button
                              type="button"
                              aria-label="Duplicate question"
                              onClick={() =>
                                set("registration", [
                                  ...questions,
                                  {
                                    ...structuredClone(q),
                                    id: crypto.randomUUID(),
                                  },
                                ])
                              }
                            >
                              <Copy size={17} />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete question"
                              onClick={() =>
                                set(
                                  "registration",
                                  questions.filter((v) => v.id !== q.id),
                                )
                              }
                            >
                              <Trash2 size={17} />
                            </button>
                            <label className="switch-label">
                              Required
                              <input
                                type="checkbox"
                                role="switch"
                                checked={!!q.required}
                                onChange={(e) =>
                                  update(q.id, { required: e.target.checked })
                                }
                              />
                            </label>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                <div className="question-type-picker">
                  <Button
                    type="button"
                    className="add-question"
                    onClick={() => setAdding(adding === key ? null : key)}
                  >
                    + Add question
                  </Button>
                  {adding === key && (
                    <div className="question-type-menu">
                      <h5>CHOOSE A TYPE</h5>
                      {questionTypes.map((type, j) => (
                        <button
                          type="button"
                          key={type}
                          onClick={() => add(key, type)}
                        >
                          <strong>{type}</strong>
                          <small>{descriptions[j]}</small>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
        <div className="form-footer">
          <Button type="button" onClick={onBack}>
            Back
          </Button>
          <small>Check how applicants will see it first</small>
          <Button type="button" kind="white" onClick={onReview}>
            {form.registrationMode === "external"
              ? "Review competition"
              : "Review & create →"}
          </Button>
        </div>
      </section>
      <aside className="builder-sidebar">
        <div className="panel">
          <h5>APPLICANTS REGISTER VIA</h5>
          <Choices
            options={["hustly form", "External link"]}
            value={
              form.registrationMode === "external"
                ? "External link"
                : "hustly form"
            }
            onChange={(v) =>
              set(
                "registrationMode",
                v === "External link" ? "external" : "hustly",
              )
            }
          />
          <p>
            {form.registrationMode === "external"
              ? "Sends applicants to your own form. Answers aren’t collected on hustly."
              : "Applicants register on hustly. You manage every answer and team here."}
          </p>
        </div>
        {form.registrationMode !== "external" && (
          <>
            <div className="panel">
              <h5>START FROM A TEMPLATE</h5>
              <p>Fills every step — edit anything after.</p>
              {[
                [
                  "Team competition",
                  "Personal details per member, team info, and team questions.",
                ],
                [
                  "Individual competition",
                  "About you, then the competition questions.",
                ],
                [
                  "Freestyle",
                  "Blank form — add only the questions you want, in any order.",
                ],
              ].map(([name, desc]) => (
                <button
                  type="button"
                  className={
                    "template-choice " +
                    ((form.formTemplate || "Team competition") === name
                      ? "selected"
                      : "")
                  }
                  key={name}
                  onClick={() =>
                    onChange({
                      ...form,
                      formTemplate: name,
                      ...(name === "Individual competition"
                        ? { teamMin: 1, teamMax: 1 }
                        : {}),
                    })
                  }
                >
                  <strong>{name}</strong>
                  <small>{desc}</small>
                </button>
              ))}
            </div>
            <div className="panel">
              <h5>FORM SETTINGS</h5>
              <strong className="green-text">One application per team</strong>
              <p>Always on — duplicate team submissions are blocked.</p>
              <label className="switch-label">
                Email me each submission
                <input
                  type="checkbox"
                  role="switch"
                  checked={!!form.emailSubmissions}
                  onChange={(e) => set("emailSubmissions", e.target.checked)}
                />
              </label>
              <small>
                Local preference only. No email service is connected.
              </small>
            </div>
            <div className="panel builder-summary">
              {questions.filter((q) => q.step === "member").length} per-person ·{" "}
              {questions.filter((q) => q.step !== "member").length} team
              questions
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
function XIcon() {
  return <span aria-hidden="true">×</span>;
}
export function RegistrationFields({ questions, answers, onChange }) {
  return (
    <>
      {questions.map((q, i) => {
        const key = q.id || String(i),
          value = answers[key],
          set = (v) => onChange({ ...answers, [key]: v });
        return (
          <div className="registration-question" key={key}>
            <label>
              {q.label}
              {q.required && <b> *</b>}
            </label>
            {q.helper && <p>{q.helper}</p>}
            {q.image && <img src={q.image} alt={q.label} />}
            <div>
              {q.type === "Paragraph" || q.type === "Long answer" ? (
                <textarea
                  aria-label={q.label}
                  required={q.required}
                  maxLength={5000}
                  value={value || ""}
                  onChange={(e) => set(e.target.value)}
                />
              ) : q.type === "Multiple choice" ? (
                <div>
                  {q.options?.filter(Boolean).map((option) => (
                    <label className="report-radio" key={option}>
                      <input
                        type="radio"
                        name={"question-" + key}
                        required={q.required}
                        checked={value === option}
                        onChange={() => set(option)}
                      />
                      {option}
                    </label>
                  ))}
                </div>
              ) : q.type === "Checkboxes" ? (
                <div>
                  {q.options?.filter(Boolean).map((option) => (
                    <label className="check-row" key={option}>
                      <input
                        type="checkbox"
                        checked={(value || []).includes(option)}
                        onChange={() =>
                          set(
                            (value || []).includes(option)
                              ? value.filter((v) => v !== option)
                              : [...(value || []), option],
                          )
                        }
                      />
                      {option}
                    </label>
                  ))}
                </div>
              ) : q.type === "Dropdown" ? (
                <select
                  aria-label={q.label}
                  required={q.required}
                  value={value || ""}
                  onChange={(e) => set(e.target.value)}
                >
                  <option value="">Choose an option</option>
                  {q.options?.filter(Boolean).map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              ) : q.type === "File upload" ? (
                <>
                  <FileUpload
                    label={q.label}
                    accept={q.accept}
                    value={value}
                    onChange={set}
                  />
                  {q.required && !value && <small>File required</small>}
                </>
              ) : q.type === "Linear scale" ? (
                <div className="scale-options">
                  {Array.from(
                    {
                      length: Math.max(
                        1,
                        Math.min(11, (q.scaleMax || 5) - (q.scaleMin ?? 1) + 1),
                      ),
                    },
                    (_, j) => (q.scaleMin ?? 1) + j,
                  ).map((n) => (
                    <label key={n}>
                      <span>{n}</span>
                      <input
                        type="radio"
                        name={"scale-" + key}
                        required={q.required}
                        checked={value === n}
                        onChange={() => set(n)}
                      />
                    </label>
                  ))}
                </div>
              ) : (
                <input
                  aria-label={q.label}
                  required={q.required}
                  type={
                    q.type === "Date"
                      ? "date"
                      : q.type === "Email"
                        ? "email"
                        : q.type === "URL"
                          ? "url"
                          : "text"
                  }
                  maxLength={2000}
                  value={value || ""}
                  onChange={(e) => set(e.target.value)}
                />
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
export function ApplicationPreview({ form, onCreate, onBack, busy }) {
  const [tab, setTab] = useState("form"),
    [step, setStep] = useState(0),
    [answers, setAnswers] = useState({});
  const steps = groups.filter(
    ([key], i) =>
      i < 2 || (form.registration || []).some((q) => q.step === key),
  );
  return (
    <div className="application-preview">
      <div className="preview-toolbar">
        <Button onClick={onBack}>← Back to editing</Button>
        <Choices
          options={["Submission form", "Event page"]}
          value={tab === "form" ? "Submission form" : "Event page"}
          onChange={(v) => setTab(v === "Submission form" ? "form" : "event")}
        />
        <Button kind="white" disabled={busy} onClick={onCreate}>
          Good to go ✓ · Create locally
        </Button>
      </div>
      <div className="preview-paper">
        <h1>{form.title}</h1>
        <p>{form.host}</p>
        {tab === "event" ? (
          <>
            <p className="prose">{form.description}</p>
            <div className="tags">
              <Pill>{form.type}</Pill>
              <Pill>{form.city}</Pill>
            </div>
            {form.image && (
              <img
                className="preview-event-image"
                src={form.image}
                alt={form.title}
              />
            )}
            <p>
              Start: {form.start}　End: {form.end}
            </p>
            {form.rounds?.map((r, i) => (
              <div className="panel" key={i}>
                <h3>{r.name}</h3>
                <p>{r.description}</p>
              </div>
            ))}
          </>
        ) : form.registrationMode === "external" ? (
          <>
            <h2>External registration</h2>
            <p>{form.registrationUrl}</p>
          </>
        ) : (
          <>
            <div className="tabs">
              {steps.map(([, title], i) => (
                <button
                  key={title}
                  className={step === i ? "active" : ""}
                  onClick={() => setStep(i)}
                >
                  {title}
                </button>
              ))}
            </div>
            <h2>{steps[step]?.[1]}</h2>
            {step === 0 && (
              <>
                <Field label="Team name">
                  <input placeholder="Your team name" />
                </Field>
                <Field label="Team slogan">
                  <input placeholder="Your slogan" />
                </Field>
                <ImageUpload label="Team cover picture" onChange={() => {}} />
              </>
            )}
            {step === 1 && (
              <p>Members join with their hustly profile. This is a preview.</p>
            )}
            <RegistrationFields
              questions={(form.registration || []).filter(
                (q) => (q.step || "team") === steps[step]?.[0],
              )}
              answers={answers}
              onChange={setAnswers}
            />
            <div className="form-footer">
              <Button onClick={() => (step ? setStep(step - 1) : onBack())}>
                Back
              </Button>
              <Button
                kind="white"
                onClick={() => setStep(Math.min(steps.length - 1, step + 1))}
              >
                Continue
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
