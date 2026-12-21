const questions = [
  {
    text: '¿Cuál es el planeta más grande del sistema solar?',
    options: ['Marte', 'Júpiter', 'Saturno', 'Neptuno'],
    answer: 1,
    explanation: 'Júpiter tiene un diámetro unas 11 veces mayor que el de la Tierra.'
  },
  {
    text: '¿Qué planeta está más cerca del Sol?',
    options: ['Venus', 'Tierra', 'Mercurio', 'Marte'],
    answer: 2,
    explanation: 'Mercurio recorre la órbita más cercana al Sol. Completa una vuelta en unos 88 días terrestres.'
  },
  {
    text: '¿Qué planeta se conoce como el planeta rojo?',
    options: ['Marte', 'Venus', 'Urano', 'Júpiter'],
    answer: 0,
    explanation: 'El óxido de hierro presente en el polvo de Marte le da su característico tono rojizo.'
  }
]

const form = document.querySelector('#quiz')
const demo = document.querySelector('#demo')
const start = document.querySelector('#try')
const count = form.querySelector('#count')
const progress = form.querySelector('progress')
const promptText = form.querySelector('#prompt')
const choices = form.querySelector('#choices')
const feedback = form.querySelector('#feedback')
const submit = form.querySelector('#submit')
const hint = form.querySelector('#hint')
let round = questions
let errors = []
let index = 0
let state = 'question'

function focusWithin(element) {
  element.focus({preventScroll:true})
  const bounds = demo.getBoundingClientRect()
  if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
    element.scrollIntoView({block:'center'})
  }
}

function showQuestion() {
  state = 'question'
  const question = round[index]
  count.textContent = 'Pregunta ' + (index + 1) + ' de ' + round.length
  progress.max = round.length
  progress.value = index + 1
  promptText.textContent = question.text
  choices.replaceChildren()
  feedback.hidden = true
  submit.textContent = 'Comprobar respuesta'
  question.options.forEach((text, i) => {
    const input = document.createElement('input')
    input.type = 'radio'
    input.name = 'answer'
    input.value = i
    input.id = 'answer-' + i
    input.required = true
    input.setAttribute('aria-describedby','hint')
    input.className = 'sr'
    const label = document.createElement('label')
    label.htmlFor = input.id
    const letter = document.createElement('b')
    letter.textContent = 'ABCD'[i]
    label.append(letter, text)
    choices.append(input, label)
  })
}

function message(title, text, kind) {
  const strong = document.createElement('strong')
  strong.textContent = title
  feedback.replaceChildren(strong, text)
  feedback.className = kind
  feedback.hidden = false
}

function checkAnswer() {
  const question = round[index]
  const value = Number(form.elements.answer.value)
  const correct = value === question.answer
  if (!correct) errors.push(question)
  for (const input of choices.querySelectorAll('input')) {
    input.disabled = true
    const i = Number(input.value)
    const label = input.nextElementSibling
    if (i === question.answer || i === value) {
      const valid = i === question.answer
      label.className = valid ? 'right' : 'wrong'
      label.firstChild.textContent = valid ? '✓' : '×'
    }
  }
  state = 'checked'
  submit.textContent = index + 1 === round.length ? 'Ver resumen' : 'Siguiente pregunta'
  message(correct ? '¡Correcto!' : 'La respuesta es ' + question.options[question.answer] + '.',
    question.explanation, correct ? 'right' : 'wrong')
  focusWithin(feedback)
}

function showResult() {
  state = 'result'
  count.textContent = 'Resumen'
  choices.replaceChildren()
  promptText.textContent = 'Aciertos · ' + (round.length - errors.length) + ' de ' + round.length
  message(errors.length ? 'Un repaso más' : '¡Lo lograste!',
    errors.length ? 'Vuelve a practicar solo las preguntas que fallaste.' : 'Acertaste todas las preguntas de esta ronda.',
    errors.length ? 'review' : 'right')
  submit.textContent = errors.length ? 'Repasar errores' : 'Repetir el test'
  promptText.tabIndex = -1
  focusWithin(promptText)
}

form.addEventListener('invalid', event => {
  event.preventDefault()
  if (event.target === choices.firstElementChild) {
    hint.hidden = false
    focusWithin(event.target)
  }
}, true)
form.addEventListener('input', () => { hint.hidden = true })

form.addEventListener('submit', event => {
  event.preventDefault()
  if (state === 'question') return checkAnswer()
  if (state === 'result') {
    round = errors.length ? errors : questions
    errors = []
    index = 0
  } else if (++index === round.length) {
    return showResult()
  }
  showQuestion()
  focusWithin(choices.firstElementChild)
})

start.addEventListener('click', event => {
  event.preventDefault()
  demo.scrollIntoView({block:'center'})
  const target = choices.querySelector('input:checked:not(:disabled)') || choices.querySelector('input:not(:disabled)') || submit
  target.focus({preventScroll:true})
})

showQuestion()
form.hidden = false
start.hidden = false
