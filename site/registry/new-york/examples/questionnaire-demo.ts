import { Button } from "@/registry/new-york/ui/button"
import type { QuestionnaireQuestion } from "@/registry/new-york/ui/questionnaire"
import {
  Questionnaire,
  QuestionnaireAnswers
} from "@/registry/new-york/ui/questionnaire"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const questions: ReadonlyArray<QuestionnaireQuestion> = [
  {
    id: "trip",
    title: "What kind of trip is it?",
    description: "Choose one, or write your own.",
    type: "single",
    required: true,
    placeholder: "Something else",
    choices: [
      { value: "City break", label: "City break" },
      { value: "Hiking", label: "Hiking", description: "Boots provided." },
      { value: "Beach", label: "Beach" }
    ]
  },
  {
    id: "extras",
    title: "What should we arrange?",
    description: "Choose as many as you like, or skip this one.",
    type: "multiple",
    choices: [
      { value: "Transfers", label: "Transfers" },
      { value: "Meals", label: "Meals" },
      { value: "A local guide", label: "A local guide" }
    ]
  },
  {
    id: "name",
    title: "What name is the booking under?",
    type: "text",
    required: true,
    placeholder: "Full name"
  }
]

const QuestionnaireDemoMessage = UiSchema.TaggedEnum({
  SubmittedAnswers: { answers: QuestionnaireAnswers },
  ClickedStartAgain: {}
})

export const QuestionnaireDemo = Html.component({
  name: "QuestionnaireDemo",
  model: Schema.Struct({ answers: Schema.NullOr(QuestionnaireAnswers) }),
  message: QuestionnaireDemoMessage
}).make({
  init: () => ({ answers: null }),
  update: {
    SubmittedAnswers: ($, { answers }) => $.evolve({ answers: () => answers }),
    ClickedStartAgain: ($) => $.evolve({ answers: () => null })
  },
  view: (h, model) => {
    const { answers } = model

    return h.div.class("w-full max-w-sm").children(
      answers === null
        ? Questionnaire(h, {
          key: "questions",
          props: { questions },
          onEmit: ({ answers }) =>
            QuestionnaireDemoMessage.SubmittedAnswers({ answers })
        })
        : h.div.key("answers").class("flex flex-col items-start gap-4 text-sm")
          .children(
            h.output.class("text-base font-medium").children(
              "Thanks. We'll be in touch."
            ),
            h.dl.class("flex w-full flex-col divide-y").children(
              questions.map(({ id, title }) =>
                h.div.key(id).class("py-2").children(
                  h.dt.class("text-muted-foreground").children(title),
                  h.dd.children(
                    (answers[id] ?? []).join(", ") || "Skipped"
                  )
                )
              )
            ),
            Button(h, { variant: "outline" })
              .on("click", QuestionnaireDemoMessage.ClickedStartAgain())
              .children("Start again")
          )
    )
  }
})
