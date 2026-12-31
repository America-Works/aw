const {test} = require('node:test')
const assert = require('node:assert/strict')
require('tsx/cjs')
const config = require('../keystatic.config.tsx').default
const field = config.collections.states.schema.applyInstructions
const {attributes} = require('front-matter')(require('node:fs').readFileSync('content/states/wisconsin.md','utf8'))
const {formatApplicationSteps} = require('../utils/application-steps.ts')

test('chat shows numbered steps in sequence and handles empty instructions', () => {
  assert.equal(formatApplicationSteps(field.reader.parse('1. First\n2. Second').node), '1. First\n2. Second')
  assert.equal(formatApplicationSteps(field.reader.parse('').node), '')
})

test('How to apply reads existing instructions as rich text without changing chatbot text or links', () => {
  const {node} = field.reader.parse(attributes.applyInstructions)
  assert.ok(node, 'Expected inline Markdoc content')
  const text = formatApplicationSteps(node)
  assert.equal(text, attributes.applyInstructions.trim())
  assert.deepEqual([...node.walk()].filter(n => n.type === 'link').map(n => n.attributes.href), [
    'https://access.wisconsin.gov', 'tel:2622902299', '/wisconsin/offices', '/wisconsin/apply#request-help'
  ])
})
