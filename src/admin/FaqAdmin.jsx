import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  MessageCircleQuestion,
} from "lucide-react";
import { addFaq, deleteFaq, moveFaq, updateFaq } from "../lib/db";
import {
  Confirm,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  useToast,
} from "./ui";

const blank = {
  question: "",
  questionKh: "",
  answer: "",
  answerKh: "",
  active: true,
};

export default function FaqAdmin({ db }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [errors, setErrors] = useState({});

  const list = db.faqs;

  const openCreate = () => {
    setErrors({});
    setEditing({ ...blank });
  };

  const openEdit = (item) => {
    setErrors({});
    setEditing({ ...item });
  };

  const set = (key) => (e) =>
    setEditing((prev) => ({
      ...prev,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  const save = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!editing.question.trim()) nextErrors.question = "Question is required.";
    if (!editing.answer.trim()) nextErrors.answer = "Answer is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      question: editing.question.trim(),
      questionKh: editing.questionKh.trim(),
      answer: editing.answer.trim(),
      answerKh: editing.answerKh.trim(),
      active: editing.active,
    };

    if (editing.id) {
      updateFaq(editing.id, payload);
      toast("FAQ updated");
    } else {
      addFaq(payload);
      toast("FAQ added");
    }
    setEditing(null);
  };

  const remove = () => {
    const target = confirming;
    deleteFaq(target.id);
    setConfirming(null);
    toast("FAQ deleted");
  };

  return (
    <>
      <PageHeader
        eyebrow="SITE CONTENT"
        title="FAQ"
        text="Answer common visitor questions in English and Khmer. Published questions appear in the FAQ section of the website."
      >
        <button className="btn btn-dark btn-small" onClick={openCreate}>
          <Plus size={15} /> Add question
        </button>
      </PageHeader>

      <div className="admin-toolbar">
        <div className="nav-manager-note">
          <MessageCircleQuestion size={16} />
          <span>
            Questions are shown in this order. Use the arrows to move the most important ones up.
          </span>
        </div>
        <span className="toolbar-meta">
          {list.filter((f) => f.active !== false).length} of {list.length} published
        </span>
      </div>

      <section className="panel">
        {list.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item, index) => (
                  <tr key={item.id}>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action"
                          onClick={() => moveFaq(item.id, -1)}
                          disabled={index === 0}
                          title="Move up"
                        >
                          <ArrowUp size={15} />
                        </button>
                        <button
                          className="icon-action"
                          onClick={() => moveFaq(item.id, 1)}
                          disabled={index === list.length - 1}
                          title="Move down"
                        >
                          <ArrowDown size={15} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="nav-cell">
                        <b>{item.question}</b>
                        <small>{item.questionKh || "—"}</small>
                      </div>
                    </td>
                    <td>
                      <p className="review-cell-text">{item.answer}</p>
                    </td>
                    <td>
                      <button
                        className={`switch ${item.active !== false ? "on" : ""}`}
                        onClick={() =>
                          updateFaq(item.id, { active: item.active === false })
                        }
                        aria-pressed={item.active !== false}
                        title={
                          item.active !== false
                            ? "Visible on website"
                            : "Hidden from website"
                        }
                      >
                        <i />
                      </button>
                      <span className="switch-label">
                        {item.active !== false ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action"
                          onClick={() => openEdit(item)}
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-action danger"
                          onClick={() => setConfirming(item)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={MessageCircleQuestion}
            title="No questions yet"
            text="Add your first FAQ to help visitors plan their trip."
            action={
              <button className="btn btn-dark btn-small" onClick={openCreate}>
                <Plus size={15} /> Add question
              </button>
            }
          />
        )}
      </section>

      {editing && (
        <Modal
          title={editing.id ? "Edit FAQ" : "New FAQ"}
          subtitle="Provide English and, optionally, Khmer versions of the question and answer."
          onClose={() => setEditing(null)}
          wide
          footer={
            <>
              <button
                className="btn btn-outline btn-small"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button className="btn btn-dark btn-small" onClick={save}>
                {editing.id ? "Save changes" : "Create FAQ"}
              </button>
            </>
          }
        >
          <form className="form-grid two" onSubmit={save}>
            <Field label="Question (English)" error={errors.question}>
              <input
                className="ui-input"
                value={editing.question}
                onChange={set("question")}
                placeholder="When is the best time to visit?"
              />
            </Field>
            <Field label="Question (Khmer)" hint="optional">
              <input
                className="ui-input"
                value={editing.questionKh}
                onChange={set("questionKh")}
                placeholder="តើពេលណាជាពេលវេលាល្អបំផុតសម្រាប់ការទស្សនា?"
              />
            </Field>
            <Field label="Answer (English)" error={errors.answer}>
              <textarea
                className="ui-input"
                rows={4}
                value={editing.answer}
                onChange={set("answer")}
                placeholder="Answer shown to English readers."
              />
            </Field>
            <Field label="Answer (Khmer)" hint="optional">
              <textarea
                className="ui-input"
                rows={4}
                value={editing.answerKh}
                onChange={set("answerKh")}
                placeholder="ចម្លើយសម្រាប់អ្នកអានភាសាខ្មែរ។"
              />
            </Field>
            <label className="checkbox-row full">
              <input type="checkbox" checked={editing.active} onChange={set("active")} />
              <span>
                <b>Published</b>
                <small>Show this question on the public website.</small>
              </span>
            </label>
            <button type="submit" hidden />
          </form>
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Delete FAQ?"
        message={
          confirming
            ? `“${confirming.question}” will be removed from the website permanently.`
            : ""
        }
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
