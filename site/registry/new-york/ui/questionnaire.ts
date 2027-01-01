// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { inputClass } from "@/registry/new-york/ui/input"
import { Kbd } from "@/registry/new-york/ui/kbd"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

export const QuestionnaireQuestion = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  description: Schema.optionalKey(Schema.String),
  /** `single` picks one choice, `multiple` several, and `text` types an answer. */
  type: Schema.Literals(["single", "multiple", "text"]),
  choices: Schema.optionalKey(Schema.Array(Schema.Struct({
    value: Schema.String,
    label: Schema.String,
    description: Schema.optionalKey(Schema.String)
  }))),
  /** The text field's placeholder. On a question with choices, it adds a field for an answer they missed. */
  placeholder: Schema.optionalKey(Schema.String),
  /** An optional question can be skipped. */
  required: Schema.optionalKey(Schema.Boolean)
})

export type QuestionnaireQuestion = typeof QuestionnaireQuestion.Type

const Answer = Schema.Struct({
  picked: Schema.Array(Schema.String),
  text: Schema.String
})

const blank: typeof Answer.Type = { picked: [], text: "" }

/** Each question's id, with the values picked and the text typed. A skipped one has none. */
export const QuestionnaireAnswers = Schema.Record(
  Schema.String,
  Schema.Array(Schema.String)
)

const QuestionnaireMessage = UiSchema.TaggedEnum({
  PickedChoice: { value: Schema.String },
  TypedAnswer: { text: Schema.String },
  PressedLetter: { letter: Schema.String },
  ClickedPrevious: {},
  ClickedSkip: {},
  ClickedNext: {}
})

export const QuestionnaireEvents = UiSchema.TaggedEnum({
  Submitted: { answers: QuestionnaireAnswers }
})

const Question = Html.ref("Questionnaire.question", "fieldset")

const letterOf = (index: number) => String.fromCodePoint(65 + index)

const valuesOf = ({ picked, text }: typeof Answer.Type) =>
  text.trim() === "" ? picked : [...picked, text.trim()]

/**
 * Questions asked one at a time, with Previous, Skip, Next and Send answers. A
 * letter picks its choice and Enter moves on. It keeps the answers until the
 * last question, then emits `Submitted` with all of them:
 *
 * `Questionnaire(h, { props: { questions }, onEmit: ({ answers }) => Message.SubmittedAnswers({ answers }) })`
 */
export const Questionnaire = Html.component({
  name: "Questionnaire",
  props: Schema.Struct({
    questions: Schema.Array(QuestionnaireQuestion),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    step: Schema.Number,
    answers: Schema.Record(Schema.String, Answer),
    error: Schema.NullOr(Schema.String)
  }),
  message: QuestionnaireMessage,
  events: QuestionnaireEvents
}).make({
  init: () => ({ step: 0, answers: {}, error: null }),
  update: ($, message) => {
    const { questions } = $.props

    const question = questions.at($.model.step)

    if (question === undefined) {
      return $.model
    }

    const answer = $.model.answers[question.id] ?? blank

    const save = (next: typeof Answer.Type) =>
      $.evolve({
        answers: (answers) => ({ ...answers, [question.id]: next }),
        error: () => null
      })

    // Focus goes to the new question, so it's read out and its letters work.
    const show = (step: number, answers = $.model.answers) =>
      $.set({ step, answers, error: null }).run(
        HtmlCommand.focus(Question, () => Component.noop)
      )

    const advance = (answers = $.model.answers) =>
      $.model.step < questions.length - 1
        ? show($.model.step + 1, answers)
        : $.set({ step: $.model.step, answers, error: null }).emit(
          QuestionnaireEvents.Submitted({
            answers: Object.fromEntries(
              questions.map(({ id }) => [id, valuesOf(answers[id] ?? blank)])
            )
          })
        )

    const pick = (value: string) =>
      question.type === "multiple"
        ? save({
          ...answer,
          picked: answer.picked.includes(value)
            ? answer.picked.filter((other) => other !== value)
            : [...answer.picked, value]
        })
        // One answer: a choice replaces the typed one.
        : save({ picked: [value], text: "" })

    return QuestionnaireMessage.match(message, {
      PickedChoice: ({ value }) => pick(value),
      TypedAnswer: ({ text }) =>
        save({
          picked: question.type === "multiple" || text === ""
            ? answer.picked
            : [],
          text
        }),
      PressedLetter: ({ letter }) => {
        const choice = question.choices?.find((_, index) =>
          letterOf(index) === letter.toUpperCase()
        )

        return choice === undefined ? $.model : pick(choice.value)
      },
      ClickedPrevious: () =>
        $.model.step === 0 ? $.model : show($.model.step - 1),
      ClickedSkip: () => advance({ ...$.model.answers, [question.id]: blank }),
      ClickedNext: () =>
        question.required === true && valuesOf(answer).length === 0
          ? $.evolve({
            error: () =>
              question.type === "text"
                ? "Type an answer to go on."
                : "Choose an answer to go on."
          })
          : advance()
    })
  },
  view: (h, model) => {
    const { questions } = h.props

    const question = questions.at(model.step)

    if (question === undefined) {
      return h.div
    }

    const answer = model.answers[question.id] ?? blank

    const multiple = question.type === "multiple"

    const last = model.step === questions.length - 1

    const invalid = model.error === null ? undefined : "true"

    const choiceRow = (
      choice: NonNullable<QuestionnaireQuestion["choices"]>[number],
      index: number
    ) => {
      const checked = answer.picked.includes(choice.value)

      return h.label
        .key(`choice-${choice.value}`)
        .class(
          "border-input hover:bg-muted/50 has-checked:border-primary/40 has-checked:bg-muted dark:bg-input/20 has-focus-visible:border-ring has-focus-visible:ring-ring/50 relative flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors has-focus-visible:ring-3 motion-reduce:transition-none"
        )
        .children(
          h.input
            .class("absolute inset-0 size-full cursor-pointer opacity-0")
            .attrs({
              type: multiple ? "checkbox" : "radio",
              name: h.id("choice"),
              value: choice.value,
              "aria-invalid": invalid
            })
            .checked(checked)
            .on(
              "change",
              QuestionnaireMessage.PickedChoice({ value: choice.value })
            ),
          h.span
            .class(
              cn(
                "border-input mt-0.5 grid size-4 shrink-0 place-items-center border",
                multiple ? "rounded-[4px]" : "rounded-full",
                checked &&
                  "bg-primary border-primary text-primary-foreground"
              )
            )
            .attr("aria-hidden", "true")
            .children(
              checked && multiple &&
                Icon(h, CheckIcon, { class: "size-3" }),
              checked && !multiple &&
                h.span.class("size-1.5 rounded-full bg-current")
            ),
          h.span.class("flex min-w-0 flex-1 flex-col").children(
            choice.label,
            choice.description === undefined
              ? null
              : h.span.class("text-muted-foreground").children(
                choice.description
              )
          ),
          // Past Z there's no letter to press.
          index < 26
            ? Kbd(h).attr("aria-hidden", "true").children(letterOf(index))
            : null
        )
    }

    const errorLine = () =>
      model.error === null ?
        null :
        h.p.key("error").id(h.id("error"))
          .class("text-destructive min-w-0 flex-1 text-end leading-tight")
          .attr("role", "alert").children(model.error)

    const buttons = () =>
      h.div.class("flex items-center gap-2").children(
        model.step === 0
          ? null
          : Button(h, { variant: "outline" })
            .key("previous")
            .on("click", QuestionnaireMessage.ClickedPrevious())
            .children("Previous"),
        errorLine() ?? h.span.key("space").class("flex-1"),
        question.required === true
          ? null
          : Button(h, { variant: "ghost" })
            .key("skip")
            .on("click", QuestionnaireMessage.ClickedSkip())
            .children("Skip"),
        Button(h)
          .key("next")
          .on("click", QuestionnaireMessage.ClickedNext())
          .children(last ? "Send answers" : "Next")
      )

    const textField = () =>
      question.type === "text" || question.placeholder !== undefined
        ? h.input
          .key("text")
          .class(cn(inputClass, "h-10"))
          .attrs({
            type: "text",
            "aria-label": question.type === "text"
              ? question.title
              : "Another answer",
            placeholder: question.placeholder,
            "aria-invalid": invalid
          })
          .value(answer.text)
          .on(
            "input",
            ({ value: text }) => QuestionnaireMessage.TypedAnswer({ text })
          )
          .on(
            "keydown",
            ({ composing, key }) =>
              key === "Enter" && !composing
                ? QuestionnaireMessage.ClickedNext()
                : undefined,
            { preventDefault: true }
          )
        : null

    return h.div.class(
      cn("flex w-full min-w-0 flex-col gap-4 text-sm", h.props.class)
    ).children(
      h.p
        .class("text-muted-foreground text-xs font-medium tabular-nums")
        .children(`Question ${model.step + 1} of ${questions.length}`),
      h.fieldset
        .key(question.id)
        .ref(Question)
        .class("flex min-w-0 flex-col gap-2 outline-none")
        .attrs({
          tabindex: "-1",
          "aria-describedby": [
            question.description === undefined ? "" : h.id("description"),
            model.error === null ? "" : h.id("error")
          ].join(" ").trim() || undefined
        })
        .on(
          "keydown",
          ({ alt, ctrl, editable, key, meta }) => {
            if (key === "Enter") {
              return QuestionnaireMessage.ClickedNext()
            }

            return !editable && !alt && !ctrl && !meta && /^[a-z]$/i.test(key)
              ? QuestionnaireMessage.PressedLetter({ letter: key })
              : undefined
          },
          { preventDefault: true }
        )
        .children(
          h.legend.class("text-base font-medium text-pretty").children(
            question.title
          ),
          question.description === undefined
            ? null
            : h.p.key("description").id(h.id("description")).class(
              "text-muted-foreground mb-1"
            ).children(question.description),
          question.choices?.map((choice, index) => choiceRow(choice, index)),
          textField()
        ),
      buttons()
    )
  }
})
